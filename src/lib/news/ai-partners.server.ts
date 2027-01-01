/**
 * Multi-AI partners (Grok/xAI, OpenAI, Anthropic, custom) managed by LedgerlinePress.
 * Roles: editor, writer, verifier, etc. Authors see "editorial review" not AI branding.
 */
import { createServerFn } from "@tanstack/react-start";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { AI_EDITOR_SYSTEM_PROMPT, AI_WRITER_SYSTEM_PROMPT } from "./ai-editor-prompt";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}
function isAdmin(ctx: any) {
  return ["admin", "super_admin"].includes(String(ctx?.user?.role || ""));
}

function resolveApiKey(partner: any): string {
  const envKey =
    process.env[`AI_KEY_${String(partner.key || "").toUpperCase()}`] ||
    process.env.XAI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    "";
  if (partner.key === "grok" && process.env.XAI_API_KEY) return process.env.XAI_API_KEY;
  if (partner.key === "openai" && process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  if (partner.key === "anthropic" && process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  return String(partner.api_key_enc || envKey || "");
}

async function getPartnerForRole(roleKey: string) {
  const role = await q1(`select * from ai_role_config where role_key = $1`, [roleKey]);
  if (!role || !(role as any).enabled) return null;
  if ((role as any).partner_id) {
    const p = await q1(`select * from ai_partners where id = $1 and enabled = true`, [
      (role as any).partner_id,
    ]);
    if (p) return { role, partner: p };
  }
  const p = await q1(
    `select * from ai_partners where enabled = true order by priority, label limit 1`,
  );
  if (!p) return null;
  return { role, partner: p };
}

/** Call chat completion across providers */
export async function callAiPartner(
  partner: any,
  messages: { role: string; content: string }[],
  opts?: { temperature?: number; maxTokens?: number },
): Promise<string> {
  const key = resolveApiKey(partner);
  if (!key) throw new Error(`API key not configured for ${partner.label}`);
  const provider = String(partner.provider || "openai_compatible");
  const model = String(partner.model || "grok-2-latest");
  const base =
    String(partner.base_url || "").replace(/\/$/, "") ||
    (provider === "xai"
      ? "https://api.x.ai/v1"
      : provider === "anthropic"
        ? "https://api.anthropic.com/v1"
        : "https://api.openai.com/v1");

  if (provider === "anthropic") {
    const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const userMsgs = messages.filter((m) => m.role !== "system");
    const res = await fetch(`${base}/messages`, {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: opts?.maxTokens || 4000,
        system: system || undefined,
        messages: userMsgs.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
      }),
    });
    if (!res.ok) throw new Error(await res.text());
    const json = await res.json();
    return String(json.content?.[0]?.text || "");
  }

  // xAI + OpenAI compatible
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: opts?.temperature ?? 0.3,
      max_tokens: opts?.maxTokens || 4000,
      messages,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  const json = await res.json();
  return String(json.choices?.[0]?.message?.content || "");
}

function parseDecision(report: string): string {
  const m = report.match(
    /FINAL EDITORIAL DECISION[:\s*]*\**\s*(APPROVED WITH MINOR EDITS|APPROVED|REVISE AND RESUBMIT|MAJOR REVISIONS REQUIRED|REJECTED)/i,
  );
  if (!m) return "";
  return m[1].toUpperCase().replace(/\s+/g, "_");
}

function parseAuthorMessage(report: string): string {
  const idx = report.search(/\*\*F\.\s*MESSAGE TO THE AUTHOR\*\*/i);
  if (idx >= 0) return report.slice(idx).replace(/\*\*F\.\s*MESSAGE TO THE AUTHOR\*\*/i, "").trim().slice(0, 4000);
  return report.slice(0, 1500);
}

/**
 * Run silent editorial AI review after quality gates. Call from saveStory on submit.
 * Authors only see generic editorial messaging.
 */
export async function runAiEditorialReview(input: {
  articleId: string;
  title: string;
  body: string;
  category: string;
  authorName?: string;
  photos?: string[];
  sources?: string;
  wordCount?: number;
  minWords?: number;
  maxWords?: number;
}): Promise<{
  ran: boolean;
  decision?: string;
  report?: string;
  authorMessage?: string;
  applyStatus?: string;
}> {
  const cfg = await getPartnerForRole("editor");
  if (!cfg) return { ran: false };

  const wc = input.wordCount ?? input.body.trim().split(/\s+/).filter(Boolean).length;
  const minW = input.minWords ?? 150;
  const maxW = input.maxWords ?? 5000;
  if (wc < minW || wc > maxW) {
    return {
      ran: true,
      decision: "REVISE_AND_RESUBMIT",
      report: `Word count ${wc} outside LedgerlinePress range ${minW}–${maxW}.`,
      authorMessage: `Your article has ${wc} words. LedgerlinePress requires between ${minW} and ${maxW} words. Please revise and resubmit.`,
      applyStatus: "revision",
    };
  }

  const system =
    ((cfg.role as any).system_prompt || "").trim() ||
    AI_EDITOR_SYSTEM_PROMPT +
      (((cfg.role as any).extra_instructions || "")
        ? `\n\nPublication-specific guidelines:\n${(cfg.role as any).extra_instructions}`
        : "");

  const imageList = (input.photos || []).map((u, i) => `${i + 1}. ${u}`).join("\n") || "(no images)";
  const userContent = `Publication: LedgerlinePress
Category: ${input.category}
Author: ${input.authorName || "Author"}
Word count: ${wc} (required ${minW}–${maxW})

TITLE: ${input.title}

ARTICLE BODY:
${input.body.slice(0, 50000)}

ATTACHED IMAGE URLS:
${imageList}

AUTHOR SOURCES (if any):
${input.sources || "(none provided)"}

Review this submission completely.`;

  try {
    const report = await callAiPartner(cfg.partner, [
      { role: "system", content: system },
      { role: "user", content: userContent },
    ]);
    let decision = parseDecision(report);
    if (!decision) decision = "REVISE_AND_RESUBMIT";
    const authorMessage = parseAuthorMessage(report);
    await q(
      `insert into ai_editorial_reviews
       (id, article_id, partner_key, role_key, decision, overall_quality, report_md, author_message, raw_json, visible_to_author)
       values ($1,$2,$3,'editor',$4,$5,$6,$7,$8,true)`,
      [
        crypto.randomUUID(),
        input.articleId,
        (cfg.partner as any).key,
        decision,
        (report.match(/OVERALL QUALITY[:\s*]*\**\s*(Excellent|Good|Fair|Poor)/i) || [])[1] || "",
        report.slice(0, 50000),
        authorMessage,
        JSON.stringify({ partner: (cfg.partner as any).key }),
      ],
    );
    await q(
      `update articles set ai_review_status = 'completed', ai_review_decision = $2, ai_review_at = now() where id = $1`,
      [input.articleId, decision],
    ).catch(() => null);

    // Optional auto-apply only APPROVED when LedgerlinePress enables it
    let applyStatus: string | undefined;
    if ((cfg.role as any).auto_apply_decision && decision === "APPROVED") {
      applyStatus = "approved";
      await q(
        `update articles set status = 'approved', published_at = coalesce(published_at, now()) where id = $1`,
        [input.articleId],
      ).catch(() => null);
    } else if (decision === "REJECTED" && (cfg.role as any).auto_apply_decision) {
      applyStatus = "rejected";
      await q(`update articles set status = 'rejected' where id = $1`, [input.articleId]).catch(
        () => null,
      );
    } else if (
      ["REVISE_AND_RESUBMIT", "MAJOR_REVISIONS_REQUIRED"].includes(decision) &&
      (cfg.role as any).auto_apply_decision
    ) {
      applyStatus = "revision";
      await q(`update articles set status = 'revision' where id = $1`, [input.articleId]).catch(
        () => null,
      );
    }

    // Notify author with neutral wording
    try {
      const { pushNotification } = await import("./notifications");
      const art = await q1(`select author_id from articles where id = $1`, [input.articleId]);
      if (art) {
        await pushNotification({
          userId: String((art as any).author_id),
          kind: "editorial",
          title: "Editorial update on your submission",
          body: authorMessage.slice(0, 500) || "Your article has been reviewed by the editorial desk.",
          href: "/desk",
        });
      }
    } catch {
      /* */
    }

    return { ran: true, decision, report, authorMessage, applyStatus };
  } catch (e: any) {
    await q(
      `insert into ai_editorial_reviews (id, article_id, partner_key, role_key, decision, report_md, author_message)
       values ($1,$2,$3,'editor','ERROR',$4,'Your submission is with the editorial desk.')`,
      [
        crypto.randomUUID(),
        input.articleId,
        (cfg.partner as any).key,
        String(e?.message || e).slice(0, 2000),
      ],
    ).catch(() => null);
    return { ran: true, decision: "ERROR", authorMessage: "Your submission is with the editorial desk." };
  }
}

// ─── Admin API ───────────────────────────────────────────────────────────────

export const adminListAiPartnersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const rows = await q(`select id, key, label, provider, base_url, model, enabled, priority, notes,
      case when api_key_enc <> '' then true else false end as has_key
      from ai_partners order by priority`);
    return rows;
  });

export const adminSaveAiPartnerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      key: string;
      label: string;
      provider?: string;
      baseUrl?: string;
      model?: string;
      apiKey?: string;
      enabled?: boolean;
      priority?: number;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into ai_partners (id, key, label, provider, base_url, model, api_key_enc, enabled, priority, notes, updated_at)
       values ($1,$2,$3,$4,$5,$6,coalesce(nullif($7,''),''),coalesce($8,false),coalesce($9,100),$10,now())
       on conflict (key) do update set
         label = excluded.label,
         provider = excluded.provider,
         base_url = excluded.base_url,
         model = excluded.model,
         api_key_enc = case when excluded.api_key_enc <> '' then excluded.api_key_enc else ai_partners.api_key_enc end,
         enabled = excluded.enabled,
         priority = excluded.priority,
         notes = excluded.notes,
         updated_at = now()`,
      [
        id,
        data.key.slice(0, 40),
        data.label.slice(0, 80),
        data.provider || "openai_compatible",
        data.baseUrl || "",
        data.model || "",
        data.apiKey || "",
        data.enabled ?? false,
        data.priority ?? 100,
        data.notes || "",
      ],
    );
    return { ok: true, id };
  });

export const adminListAiRolesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    return q(`select * from ai_role_config order by role_key`);
  });

export const adminSaveAiRoleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      roleKey: string;
      enabled?: boolean;
      partnerId?: string;
      systemPrompt?: string;
      extraInstructions?: string;
      autoApplyDecision?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update ai_role_config set
         enabled = coalesce($2, enabled),
         partner_id = coalesce($3, partner_id),
         system_prompt = coalesce($4, system_prompt),
         extra_instructions = coalesce($5, extra_instructions),
         auto_apply_decision = coalesce($6, auto_apply_decision),
         updated_at = now()
       where role_key = $1`,
      [
        data.roleKey,
        data.enabled ?? null,
        data.partnerId ?? null,
        data.systemPrompt ?? null,
        data.extraInstructions ?? null,
        data.autoApplyDecision ?? null,
      ],
    );
    return { ok: true };
  });

export const getAuthorEditorialFeedbackFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { articleId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    const art = await q1(`select author_id from articles where id = $1`, [data.articleId]);
    if (!art) throw new Error("Not found");
    if (String((art as any).author_id) !== userId && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const row = await q1(
      `select decision, author_message, overall_quality, created_at
       from ai_editorial_reviews where article_id = $1 and visible_to_author = true
       order by created_at desc limit 1`,
      [data.articleId],
    );
    // Never expose partner/AI name to authors
    return row
      ? {
          decision: (row as any).decision,
          message: (row as any).author_message,
          quality: (row as any).overall_quality,
          at: (row as any).created_at,
          source: "Editorial desk",
        }
      : null;
  });

export const aiWriteArticleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { topic: string; category?: string; wordTarget?: number }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context) && !uid(context)) throw new Error("Sign in required");
    // Writer role must be enabled by LedgerlinePress
    const cfg = await getPartnerForRole("writer");
    if (!cfg) throw new Error("AI writer role is disabled. Enable it in LedgerlinePress AI settings.");
    const system =
      ((cfg.role as any).system_prompt || "").trim() ||
      AI_WRITER_SYSTEM_PROMPT +
        ((cfg.role as any).extra_instructions || "");
    const text = await callAiPartner(cfg.partner, [
      { role: "system", content: system },
      {
        role: "user",
        content: `Topic: ${data.topic}\nCategory: ${data.category || "general"}\nWord target: ${data.wordTarget || 800}\nWrite the full package.`,
      },
    ], { temperature: 0.5, maxTokens: 6000 });
    const jobId = crypto.randomUUID();
    await q(
      `insert into ai_write_jobs (id, user_id, topic, category, word_target, status, result_json, partner_key)
       values ($1,$2,$3,$4,$5,'done',$6,$7)`,
      [
        jobId,
        uid(context),
        data.topic,
        data.category || "",
        data.wordTarget || 800,
        JSON.stringify({ markdown: text }),
        (cfg.partner as any).key,
      ],
    );
    return { ok: true, jobId, markdown: text };
  });

export const seedDefaultEditorPromptFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update ai_role_config set system_prompt = $1, updated_at = now() where role_key = 'editor'`,
      [AI_EDITOR_SYSTEM_PROMPT],
    );
    await q(
      `update ai_role_config set system_prompt = $1, updated_at = now() where role_key = 'writer'`,
      [AI_WRITER_SYSTEM_PROMPT],
    );
    return { ok: true };
  });
