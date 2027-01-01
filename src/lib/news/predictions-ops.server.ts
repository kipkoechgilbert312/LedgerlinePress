/**
 * Football predictions, cleaner, code-version indicator, payment logos.
 */
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { readFileSync, existsSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

const CODE_VERSION = "1.2.0"; // bump when shipping meaningful code updates

// ─── Predictions ────────────────────────────────────────────────────────────

export async function listPredictionsFn(data: { placement?: string; limit?: number }) {
    try {
      const feat = await q1(`select enabled from feature_registry where key = 'predictions'`);
      if (feat && feat.enabled === false) return { predictions: [], featureEnabled: false };
      const limit = Math.min(50, data.limit || 30);
      let rows = await q(
        `select id, match_label, league, kickoff_at, home_team, away_team, prediction, confidence,
                is_premium, price_cents, status, result, show_in_feed, show_on_home, show_on_football,
                author_name, analysis_md, placements, created_at
         from football_predictions
         where status = 'live' and (expires_at is null or expires_at > now())
         order by kickoff_at nulls last, created_at desc
         limit $1`,
        [limit],
      );
      if (data.placement) {
        rows = rows.filter((r: any) => {
          try {
            const p = JSON.parse(r.placements || "[]");
            return !p.length || p.includes(data.placement) || p.includes("all");
          } catch {
            return true;
          }
        });
      }
      // Hide premium tip text for locked
      const safe = rows.map((r: any) => ({
        ...r,
        prediction: r.is_premium ? "Premium — unlock to view" : r.prediction,
        analysis_md: r.is_premium ? "" : r.analysis_md,
        locked: !!r.is_premium,
      }));
      return { predictions: safe, featureEnabled: true };
    } catch {
      return { predictions: [], featureEnabled: true };
    }
  }

export const getPredictionDetailFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    const row = await q1(`select * from football_predictions where id = $1`, [data.id]);
    if (!row) return { prediction: null, unlocked: false };
    let unlocked = !row.is_premium;
    if (userId && row.is_premium) {
      const u = await q1(
        `select id from prediction_unlocks where prediction_id = $1 and user_id = $2`,
        [row.id, userId],
      );
      unlocked = !!u;
    }
    if (!unlocked) {
      return {
        prediction: {
          ...row,
          prediction: "Premium — unlock to view",
          analysis_md: "",
        },
        unlocked: false,
      };
    }
    await q(`update football_predictions set views = views + 1 where id = $1`, [row.id]);
    return { prediction: row, unlocked: true };
  });

export const unlockPredictionFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { predictionId: string; method?: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = String((context as any)?.userId || "");
    if (!userId) throw new Error("Sign in required");
    const row = await q1(`select * from football_predictions where id = $1 and status = 'live'`, [
      data.predictionId,
    ]);
    if (!row) throw new Error("Prediction not found");
    if (!row.is_premium) return { ok: true, unlocked: true };
    const paid = await q1(
      `select id from stk_payment_intents where feature_key = 'predictions' and ref_id = $1 and user_id = $2 and status = 'paid' limit 1`,
      [row.id, userId],
    );
    if (!paid) throw new Error("Payment not confirmed yet. Try again after M-Pesa confirms.");
    await q(
      `insert into prediction_unlocks (id, prediction_id, user_id, amount_cents, payment_method, payment_ref)
       values ($1,$2,$3,$4,$5,$6) on conflict (prediction_id, user_id) do nothing`,
      [
        crypto.randomUUID(),
        row.id,
        userId,
        row.price_cents,
        data.method || "manual",
        data.paymentRef || "",
      ],
    );
    await q(`update football_predictions set unlocks = unlocks + 1 where id = $1`, [row.id]);
    return { ok: true, unlocked: true };
  });

export const adminSavePredictionFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    matchLabel: string;
    league?: string;
    kickoffAt?: string;
    homeTeam?: string;
    awayTeam?: string;
    prediction: string;
    confidence?: number;
    analysisMd?: string;
    isPremium?: boolean;
    priceCents?: number;
    status?: string;
    showInFeed?: boolean;
    showOnHome?: boolean;
    showOnFootball?: boolean;
    placements?: string[];
    expiresAt?: string;
    authorName?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || "";
    const id = data.id || crypto.randomUUID();
    const placements = JSON.stringify(
      data.placements || ["football", "home", "community"],
    );
    if (data.id) {
      await q(
        `update football_predictions set
          match_label=$2, league=$3, kickoff_at=$4, home_team=$5, away_team=$6,
          prediction=$7, confidence=$8, analysis_md=$9, is_premium=$10, price_cents=$11,
          status=$12, show_in_feed=$13, show_on_home=$14, show_on_football=$15,
          placements=$16, expires_at=$17, updated_at=now()
         where id=$1`,
        [
          data.id,
          data.matchLabel,
          data.league || "",
          data.kickoffAt || null,
          data.homeTeam || "",
          data.awayTeam || "",
          data.prediction,
          data.confidence ?? 70,
          data.analysisMd || "",
          data.isPremium !== false,
          data.priceCents ?? 5000,
          data.status || "live",
          data.showInFeed !== false,
          data.showOnHome !== false,
          data.showOnFootball !== false,
          placements,
          data.expiresAt || null,
        ],
      );
    } else {
      await q(
        `insert into football_predictions
         (id, author_id, author_name, match_label, league, kickoff_at, home_team, away_team,
          prediction, confidence, analysis_md, is_premium, price_cents, status,
          show_in_feed, show_on_home, show_on_football, placements, expires_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
        [
          id,
          userId,
          data.authorName || "Ledgerline",
          data.matchLabel,
          data.league || "",
          data.kickoffAt || null,
          data.homeTeam || "",
          data.awayTeam || "",
          data.prediction,
          data.confidence ?? 70,
          data.analysisMd || "",
          data.isPremium !== false,
          data.priceCents ?? 5000,
          data.status || "live",
          data.showInFeed !== false,
          data.showOnHome !== false,
          data.showOnFootball !== false,
          placements,
          data.expiresAt || null,
        ],
      );
    }
    return { ok: true, id };
  });

// ─── Payment logos ──────────────────────────────────────────────────────────

export const getPaymentLogosFn = createLocalFn({ method: "GET" }).handler(async () => {
  const defaults = [
    { code: "mpesa", label: "M-Pesa", logo_url: "/payment-logos/mpesa.svg", brand_color: "#00A651" },
    { code: "airtel_money", label: "Airtel Money", logo_url: "/payment-logos/airtel_money.svg", brand_color: "#ED1C24" },
    { code: "mtn_momo", label: "MTN MoMo", logo_url: "/payment-logos/mtn_momo.svg", brand_color: "#FFCC00" },
    { code: "paypal", label: "PayPal", logo_url: "/payment-logos/paypal.svg", brand_color: "#003087" },
    { code: "stripe", label: "Card (Stripe)", logo_url: "/payment-logos/stripe.svg", brand_color: "#635BFF" },
    { code: "paystack", label: "Paystack", logo_url: "/payment-logos/paystack.svg", brand_color: "#00C3F7" },
    { code: "flutterwave", label: "Flutterwave", logo_url: "/payment-logos/flutterwave.svg", brand_color: "#F5A623" },
    { code: "bank", label: "Bank transfer", logo_url: "/payment-logos/bank.svg", brand_color: "#1B4F72" },
    { code: "wise", label: "Wise", logo_url: "/payment-logos/wise.svg", brand_color: "#9FE870" },
    { code: "usdt", label: "USDT", logo_url: "/payment-logos/usdt.svg", brand_color: "#26A17B" },
    { code: "crypto", label: "Crypto", logo_url: "/payment-logos/crypto.svg", brand_color: "#F7931A" },
    { code: "cashia", label: "Cashia", logo_url: "/payment-logos/cashia.svg", brand_color: "#0D9488" },
  ];
  try {
    const logos = await q(`select * from payment_method_logos order by label`);
    // Merge DB rows with defaults so every known method still has a logo_url
    if (Array.isArray(logos) && logos.length) {
      const byCode = new Map(defaults.map((d) => [d.code, { ...d }]));
      for (const row of logos as any[]) {
        const code = String(row.code || "");
        const prev = byCode.get(code) || { code, label: code, logo_url: "", brand_color: "#333" };
        byCode.set(code, {
          code,
          label: row.label || prev.label,
          logo_url: row.logo_url || prev.logo_url,
          brand_color: row.brand_color || prev.brand_color,
        });
      }
      return { logos: [...byCode.values()] };
    }
    return { logos: defaults };
  } catch {
    return { logos: defaults };
  }
});

// ─── Code version / update available ────────────────────────────────────────

export const getUpdateStatusFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const s = await q1(
      `select deployed_code_version, latest_code_version, update_available, update_notes, system_version
       from site_settings limit 1`,
    );
    const deployed = s?.deployed_code_version || "1.0.0";
    const packageVersion = CODE_VERSION;
    const available =
      s?.update_available === true ||
      (packageVersion && deployed && packageVersion !== deployed);
    return {
      deployedVersion: deployed,
      packageVersion,
      systemVersion: s?.system_version || deployed,
      updateAvailable: available,
      updateNotes: s?.update_notes || (available ? `Code package ${packageVersion} is ready. Run Update website on Desk → System.` : ""),
    };
  } catch {
    return {
      deployedVersion: "1.0.0",
      packageVersion: CODE_VERSION,
      updateAvailable: false,
      updateNotes: "",
    };
  }
});

export const markCodeDeployedFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { version?: string; notes?: string }) => d)
  .handler(async ({ data }) => {
    const v = data.version || CODE_VERSION;
    await q(
      `update site_settings set
        deployed_code_version = $1,
        latest_code_version = $1,
        update_available = false,
        update_notes = $2`,
      [v, data.notes || `Deployed ${v}`],
    );
    return { ok: true, version: v };
  });

export const setUpdateAvailableFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { available: boolean; version?: string; notes?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        update_available = $1,
        latest_code_version = coalesce($2, latest_code_version),
        update_notes = coalesce($3, update_notes)`,
      [data.available, data.version ?? null, data.notes ?? null],
    );
    return { ok: true };
  });

// ─── Cleaner (temp + expired only; never core content unless configured) ─────

export const getCleanerSettingsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const s = await q1(`select * from cleaner_settings where id = 1`);
    return { settings: s };
  });

export const saveCleanerSettingsFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) => {
    await q(
      `update cleaner_settings set
        enabled = coalesce($1, enabled),
        delete_temp_files = coalesce($2, delete_temp_files),
        delete_expired_ads = coalesce($3, delete_expired_ads),
        delete_expired_classifieds = coalesce($4, delete_expired_classifieds),
        delete_expired_predictions = coalesce($5, delete_expired_predictions),
        delete_old_notifications_days = coalesce($6, delete_old_notifications_days),
        delete_old_exam_attempts_days = coalesce($7, delete_old_exam_attempts_days),
        archive_old_stories_days = coalesce($8, archive_old_stories_days)
       where id = 1`,
      [
        data.enabled ?? null,
        data.deleteTempFiles ?? null,
        data.deleteExpiredAds ?? null,
        data.deleteExpiredClassifieds ?? null,
        data.deleteExpiredPredictions ?? null,
        data.deleteOldNotificationsDays ?? null,
        data.deleteOldExamAttemptsDays ?? null,
        data.archiveOldStoriesDays ?? null,
      ],
    );
    return { ok: true };
  });

export const runSiteCleanerFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const s = await q1(`select * from cleaner_settings where id = 1`);
    if (s && s.enabled === false) return { ok: false, report: "Cleaner disabled by LedgerlinePress." };
    const report: string[] = [];

    // Temp directories only
    if (!s || s.delete_temp_files !== false) {
      const tmpRoots = ["/tmp", join(process.cwd(), ".tmp"), join(process.cwd(), "tmp")];
      let removed = 0;
      for (const root of tmpRoots) {
        try {
          if (!existsSync(root)) continue;
          for (const name of readdirSync(root)) {
            if (!/ledgerline|vite|cache|tmp/i.test(name) && root === "/tmp") continue;
            const p = join(root, name);
            try {
              const st = statSync(p);
              if (st.isFile() && Date.now() - st.mtimeMs > 86400000) {
                unlinkSync(p);
                removed++;
              }
            } catch {
              /* skip dirs / locked */
            }
          }
        } catch {
          /* */
        }
      }
      report.push(`Temp files cleaned: ${removed}`);
    }

    if (!s || s.delete_expired_ads !== false) {
      const r = await q(
        `update house_ads set status = 'expired' where status = 'live' and end_at is not null and end_at < now()`,
      ).catch(() => null);
      report.push("Expired house ads marked expired");
    }

    if (!s || s.delete_expired_classifieds !== false) {
      await q(
        `update classified_listings set status = 'expired'
         where status = 'live' and expires_at is not null and expires_at < now()`,
      ).catch(() => null);
      report.push("Expired classifieds marked expired");
    }

    if (!s || s.delete_expired_predictions !== false) {
      await q(
        `update football_predictions set status = 'expired'
         where status = 'live' and expires_at is not null and expires_at < now()`,
      ).catch(() => null);
      report.push("Expired predictions marked expired");
    }

    const notifDays = s?.delete_old_notifications_days ?? 90;
    if (notifDays > 0) {
      await q(
        `delete from user_notifications where created_at < now() - ($1 || ' days')::interval`,
        [String(notifDays)],
      ).catch(() => null);
      report.push(`Notifications older than ${notifDays}d removed`);
    }

    const examDays = s?.delete_old_exam_attempts_days ?? 180;
    if (examDays > 0) {
      await q(
        `delete from course_exam_attempts where status != 'in_progress' and started_at < now() - ($1 || ' days')::interval`,
        [String(examDays)],
      ).catch(() => null);
      report.push(`Old exam attempts (>${examDays}d) removed`);
    }

    // Stories: only if admin set archive_old_stories_days > 0 — soft hide, not hard delete
    const storyDays = s?.archive_old_stories_days ?? 0;
    if (storyDays > 0) {
      await q(
        `update stories set status = 'archived'
         where status = 'published' and published_at < now() - ($1 || ' days')::interval`,
        [String(storyDays)],
      ).catch(() => null);
      report.push(`Stories older than ${storyDays}d archived (not deleted)`);
    }

    const text = report.join(" · ") || "Nothing to clean";
    await q(
      `update cleaner_settings set last_run_at = now(), last_run_report = $1 where id = 1`,
      [text],
    ).catch(() => null);
    return { ok: true, report: text };
  });
