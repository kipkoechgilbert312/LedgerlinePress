/**
 * Nested feed replies, room reactions, livescore auto-settle, admin code editor (restricted).
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, normalize, relative, resolve } from "node:path";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

// ─── Nested social replies ──────────────────────────────────────────────────

export const socialCommentReplyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in to reply.");
    const body = (data.body || "").trim().slice(0, 2000);
    if (!body) throw new Error("Empty reply.");
    const id = crypto.randomUUID();
    // Try with parent_id column
    try {
      await q(
        `insert into social_comments (id, post_id, user_id, body, parent_id)
         values ($1,$2,$3,$4,$5)`,
        [id, data.postId, userId, body, data.parentId || ""],
      );
    } catch {
      await q(
        `insert into social_comments (id, post_id, user_id, body) values ($1,$2,$3,$4)`,
        [id, data.postId, userId, body],
      );
    }
    const profile = await q1(
      `select display_name, handle from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    return {
      comment: {
        id,
        postId: data.postId,
        parentId: data.parentId || "",
        body,
        authorName: profile?.display_name || "Member",
        handle: profile?.handle || "",
        createdAt: new Date().toISOString(),
      },
    };
  });

export const listSocialCommentsTreeFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    let rows: any[] = [];
    try {
      rows = await q(
        `select c.*, p.display_name, p.handle
         from social_comments c
         left join profiles p on p.user_id = c.user_id or p.id = c.user_id
         where c.post_id = $1
         order by c.created_at asc
         limit 200`,
        [data.postId],
      );
    } catch {
      return { comments: [] };
    }
    const mapped = rows.map((r) => ({
      id: r.id,
      postId: r.post_id,
      parentId: r.parent_id || "",
      body: r.body,
      authorName: r.display_name || "Member",
      handle: r.handle || "",
      createdAt: r.created_at,
    }));
    return { comments: mapped };
  });

// ─── Room reactions & replies ───────────────────────────────────────────────

export const reactRoomMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { messageId: string; reaction?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in to react.");
    const reaction = (data.reaction || "like").slice(0, 20);
    try {
      await q(
        `insert into room_message_reactions (message_id, user_id, reaction)
         values ($1,$2,$3)
         on conflict (message_id, user_id, reaction) do nothing`,
        [data.messageId, userId, reaction],
      );
      if (reaction === "like") {
        await q(
          `update room_messages set likes = coalesce(likes,0) + 1 where id = $1`,
          [data.messageId],
        ).catch(() => null);
      }
    } catch (e: any) {
      throw new Error(String(e?.message || e));
    }
    const count = await q1(
      `select count(*)::int as c from room_message_reactions where message_id = $1`,
      [data.messageId],
    );
    return { ok: true, reactions: count?.c || 0 };
  });

export const replyRoomMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { roomKind: string; body: string; parentId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in to reply.");
    const room = await q1(`select id from rooms where kind = $1 limit 1`, [data.roomKind]);
    if (!room) throw new Error("Room not found");
    const id = crypto.randomUUID();
    try {
      await q(
        `insert into room_messages (id, room_id, user_id, body, parent_id)
         values ($1,$2,$3,$4,$5)`,
        [id, room.id, userId, data.body.trim().slice(0, 2000), data.parentId],
      );
    } catch {
      // fallback without parent
      await q(
        `insert into room_messages (id, room_id, user_id, body) values ($1,$2,$3,$4)`,
        [id, room.id, userId, data.body.trim().slice(0, 2000)],
      );
    }
    return { ok: true, id };
  });

// ─── Livescore poll + auto settle ───────────────────────────────────────────

export const pollLivescoresAndSettleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const settings = await q1(
      `select livescore_auto_settle from site_settings limit 1`,
    ).catch(() => ({ livescore_auto_settle: true }));
    if (settings && settings.livescore_auto_settle === false) {
      return { ok: false, message: "Auto-settle disabled." };
    }

    const key = process.env.FOOTBALL_DATA_API_KEY || "";
    let updated = 0;
    let settled = 0;

    // Update finished fixtures from API when key present
    if (key) {
      try {
        const res = await fetch(
          "https://api.football-data.org/v4/matches?status=FINISHED&limit=20",
          { headers: { "X-Auth-Token": key } },
        );
        if (res.ok) {
          const json: any = await res.json();
          for (const m of json.matches || []) {
            const ext = String(m.id || "");
            const hs = m.score?.fullTime?.home;
            const as = m.score?.fullTime?.away;
            if (hs == null || as == null) continue;
            const r = await q(
              `update match_fixtures set status = 'finished', home_score = $2, away_score = $3, updated_at = now()
               where external_id = $1 and status <> 'finished'`,
              [ext, hs, as],
            ).catch(() => null);
            updated++;
          }
        }
      } catch {
        /* */
      }
    }

    // Settle winner markets for finished fixtures
    const openMarkets = await q(
      `select m.*, f.home_team, f.away_team, f.home_score, f.away_score, f.status as fstatus
       from prediction_markets m
       join match_fixtures f on f.id = m.fixture_id
       where m.status = 'open' and f.status = 'finished'
         and f.home_score is not null and f.away_score is not null`,
    ).catch(() => []);

    for (const m of openMarkets) {
      let winning = "";
      if (m.market_type === "winner") {
        if (m.home_score > m.away_score) winning = "home";
        else if (m.away_score > m.home_score) winning = "away";
        else winning = "draw";
      }
      if (!winning) continue;
      await q(
        `update prediction_bets set status = 'won', settled_at = now()
         where market_id = $1 and option_key = $2 and payment_status = 'paid'`,
        [m.id, winning],
      );
      await q(
        `update prediction_bets set status = 'lost', settled_at = now()
         where market_id = $1 and option_key <> $2 and payment_status = 'paid'`,
        [m.id, winning],
      );
      await q(
        `update prediction_markets set status = 'settled', auto_settled = true where id = $1`,
        [m.id],
      );
      settled++;
      // Payouts: record intent — actual M-Pesa B2C would use existing mpesa.b2cPayout when configured
    }

    return {
      ok: true,
      fixturesUpdated: updated,
      marketsSettled: settled,
      note: key
        ? "Used football-data.org where possible."
        : "No FOOTBALL_DATA_API_KEY — settle uses manually finished fixtures. Set scores in Desk or add API key.",
    };
  });

// ─── Admin code editor (restricted to project src + migrations only) ────────

const PROJECT_ROOT = process.cwd();
const ALLOWED_ROOTS = ["src", "migrations", "public"];

function safePath(rel: string): string | null {
  const cleaned = normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
  const abs = resolve(PROJECT_ROOT, cleaned);
  const relToRoot = relative(PROJECT_ROOT, abs);
  if (relToRoot.startsWith("..") || relToRoot.includes("node_modules") || relToRoot.includes(".git")) {
    return null;
  }
  const top = relToRoot.split(/[/\\]/)[0];
  if (!ALLOWED_ROOTS.includes(top) && relToRoot !== "") return null;
  return abs;
}

export const adminListEditableFilesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { dir?: string } = {}) => d)
  .handler(async ({ data }) => {
    const dir = data?.dir || "src";
    const abs = safePath(dir);
    if (!abs || !existsSync(abs)) return { files: [], dir };
    const files: { name: string; path: string; isDir: boolean }[] = [];
    try {
      for (const name of readdirSync(abs).slice(0, 200)) {
        if (name.startsWith(".")) continue;
        const p = join(abs, name);
        const st = statSync(p);
        const rel = relative(PROJECT_ROOT, p).replace(/\\/g, "/");
        files.push({ name, path: rel, isDir: st.isDirectory() });
      }
    } catch {
      /* */
    }
    return { files, dir };
  });

export const adminReadCodeFileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    const abs = safePath(data.path);
    if (!abs || !existsSync(abs)) throw new Error("File not allowed or missing.");
    const st = statSync(abs);
    if (st.isDirectory()) throw new Error("Path is a directory.");
    if (st.size > 500_000) throw new Error("File too large to edit in browser.");
    const content = readFileSync(abs, "utf8");
    return { path: data.path, content };
  });


async function backupFileBeforeWrite(
  relPath: string,
  abs: string,
  adminId: string,
  reason: string,
  source = "save",
): Promise<string | null> {
  try {
    if (!existsSync(abs)) return null;
    const prev = readFileSync(abs, "utf8");
    const bid = crypto.randomUUID();
    await q(
      `insert into admin_code_backups (id, file_path, content, reason, admin_id, source)
       values ($1,$2,$3,$4,$5,$6)`,
      [bid, relPath, prev, reason.slice(0, 500), adminId, source],
    ).catch(() => null);
    // Keep last 20 backups per file
    await q(
      `delete from admin_code_backups where id in (
         select id from admin_code_backups where file_path = $1
         order by created_at desc offset 20
       )`,
      [relPath],
    ).catch(() => null);
    return bid;
  } catch {
    return null;
  }
}

export const adminSaveCodeFileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string; content: string; reason?: string; errorLogId?: string }) => d)
  .handler(async ({ data, context }) => {
    const abs = safePath(data.path);
    if (!abs) throw new Error("Path not allowed. Only src/, migrations/, public/.");
    // Only text-like extensions
    if (!/\.(tsx?|jsx?|css|sql|md|json|svg|txt|html)$/i.test(data.path)) {
      throw new Error("Extension not editable.");
    }
    const adminId = String((context as any)?.userId || (context as any)?.user?.id || "");
    const backupId = await backupFileBeforeWrite(
      data.path,
      abs,
      adminId,
      data.reason || "Pre-save backup",
      "save",
    );
    writeFileSync(abs, data.content, "utf8");
    await q(
      `insert into admin_code_edits (id, admin_id, file_path, reason, error_log_id, bytes_written, backup_id)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        crypto.randomUUID(),
        adminId,
        data.path,
        data.reason || "",
        data.errorLogId || "",
        Buffer.byteLength(data.content, "utf8"),
        backupId || "",
      ],
    ).catch(() => null);
    if (data.errorLogId) {
      await q(`update site_error_logs set resolved = true where id = $1`, [data.errorLogId]).catch(
        () => null,
      );
    }
    return {
      ok: true,
      message: "Saved to disk. Restart or rebuild the app for server/runtime changes to take effect.",
    };
  });

/** Save a draft that does NOT write to live website files until Apply is used */
export const adminSaveCodeDraftFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string; content: string; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    const abs = safePath(data.path);
    if (!abs) throw new Error("Path not allowed. Only src/, migrations/, public/.");
    if (!/\.(tsx?|jsx?|css|sql|md|json|svg|txt|html)$/i.test(data.path)) {
      throw new Error("Extension not editable.");
    }
    const adminId = String((context as { userId?: string }).userId || "");
    await q(
      `insert into admin_code_drafts (admin_id, file_path, content, reason, status)
       values ($1,$2,$3,$4,'draft')
       on conflict (file_path) where status = 'draft' do update set
         content = excluded.content, reason = excluded.reason, admin_id = excluded.admin_id, created_at = now()`,
      [adminId, data.path, data.content, data.reason || ""],
    ).catch(async () => {
      // fallback without partial unique
      await q(`delete from admin_code_drafts where file_path = $1 and status = 'draft'`, [data.path]);
      await q(
        `insert into admin_code_drafts (admin_id, file_path, content, reason, status) values ($1,$2,$3,$4,'draft')`,
        [adminId, data.path, data.content, data.reason || ""],
      );
    });
    return {
      ok: true,
      message: "Draft saved in database only — live website files were NOT changed. Click Apply draft to write to disk.",
    };
  });

export const adminListCodeDraftsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    try {
      return await q(
        `select id, file_path, reason, status, created_at, length(content) as bytes
         from admin_code_drafts where status = 'draft' order by created_at desc limit 50`,
      );
    } catch {
      return [];
    }
  });

export const adminLoadCodeDraftFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select * from admin_code_drafts where file_path = $1 and status = 'draft' limit 1`,
      [data.path],
    );
    if (!rows[0]) throw new Error("No draft for this path.");
    return { path: data.path, content: String(rows[0].content), reason: String(rows[0].reason || "") };
  });

export const adminApplyCodeDraftFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string }) => d)
  .handler(async ({ data, context }) => {
    const abs = safePath(data.path);
    if (!abs) throw new Error("Path not allowed.");
    const rows = await q(
      `select * from admin_code_drafts where file_path = $1 and status = 'draft' limit 1`,
      [data.path],
    );
    if (!rows[0]) throw new Error("No draft to apply.");
    const adminIdApply = String((context as { userId?: string }).userId || "");
    await backupFileBeforeWrite(
      data.path,
      abs,
      adminIdApply,
      "Pre-apply-draft backup",
      "apply_draft",
    );
    writeFileSync(abs, String(rows[0].content), "utf8");
    await q(
      `update admin_code_drafts set status = 'applied', applied_at = now() where file_path = $1 and status = 'draft'`,
      [data.path],
    );
    const adminId = String((context as { userId?: string }).userId || "");
    await q(
      `insert into admin_code_edits (id, admin_id, file_path, reason, bytes_written)
       values ($1,$2,$3,$4,$5)`,
      [
        crypto.randomUUID(),
        adminId,
        data.path,
        "Applied draft: " + String(rows[0].reason || ""),
        Buffer.byteLength(String(rows[0].content), "utf8"),
      ],
    ).catch(() => null);
    return {
      ok: true,
      message: "Draft applied to disk. Restart/rebuild if this is application code. For .sql migrations, run migrations next.",
    };
  });

export const adminDiscardCodeDraftFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update admin_code_drafts set status = 'discarded' where file_path = $1 and status = 'draft'`,
      [data.path],
    );
    return { ok: true };
  });


export const adminListCodeBackupsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { path?: string; limit?: number }) => d)
  .handler(async ({ data }) => {
    const limit = Math.min(Math.max(Number(data.limit) || 20, 1), 50);
    try {
      if (data.path) {
        return await q(
          `select id, file_path, reason, admin_id, source, created_at, length(content) as bytes
           from admin_code_backups where file_path = $1
           order by created_at desc limit $2`,
          [data.path, limit],
        );
      }
      return await q(
        `select id, file_path, reason, admin_id, source, created_at, length(content) as bytes
         from admin_code_backups order by created_at desc limit $1`,
        [limit],
      );
    } catch {
      return [];
    }
  });

export const adminPreviewCodeBackupFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(`select * from admin_code_backups where id = $1 limit 1`, [data.id]);
    if (!rows[0]) throw new Error("Backup not found.");
    return {
      id: String(rows[0].id),
      path: String(rows[0].file_path),
      content: String(rows[0].content),
      reason: String(rows[0].reason || ""),
      createdAt: String(rows[0].created_at),
    };
  });

/** Restore a previous version of a file from backup. Takes a new backup of current file first. */
export const adminRestoreCodeBackupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    const rows = await q(`select * from admin_code_backups where id = $1 limit 1`, [data.id]);
    if (!rows[0]) throw new Error("Backup not found.");
    const relPath = String(rows[0].file_path);
    const abs = safePath(relPath);
    if (!abs) throw new Error("Path not allowed.");
    const adminId = String((context as any)?.userId || (context as any)?.user?.id || "");
    await backupFileBeforeWrite(
      relPath,
      abs,
      adminId,
      data.reason || "Safety backup before restore",
      "restore",
    );
    const content = String(rows[0].content);
    writeFileSync(abs, content, "utf8");
    await q(
      `insert into admin_code_edits (id, admin_id, file_path, reason, bytes_written, backup_id)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        crypto.randomUUID(),
        adminId,
        relPath,
        data.reason || `Restored backup ${data.id}`,
        Buffer.byteLength(content, "utf8"),
        data.id,
      ],
    ).catch(() => null);
    return {
      ok: true,
      path: relPath,
      message:
        "File restored from backup. A safety copy of the previous content was saved first. Restart or rebuild if this is application code.",
    };
  });
