/**
 * Admin-configured plagiarism / uniqueness / AI content APIs.
 * Providers: none | copyscape | originality | copyleaks | gptzero | custom
 * Credentials and thresholds live in site_settings — never hardcoded.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type ContentCheckConfig = {
  enabled: boolean;
  autoApprove: boolean;
  requireImages: boolean;
  minImages: number;
  maxPlagiarismPct: number;
  maxAiPct: number;
  minUniquenessPct: number;
  spellMaxIssues: number;
  provider: string;
  apiKey: string;
  apiSecret: string;
  apiUsername: string;
  apiBaseUrl: string;
  apiExtraJson: string;
  checkOnSubmit: boolean;
};

export type ExternalScanResult = {
  provider: string;
  ok: boolean;
  plagiarismPct: number | null;
  uniquenessPct: number | null;
  aiPct: number | null;
  detail: string;
  raw?: unknown;
};

export async function getContentCheckConfig(): Promise<ContentCheckConfig> {
  const sql = await getSql();
  const rows = await sql`
    select
      content_check_enabled, content_auto_approve, content_require_images, content_min_images,
      content_max_plagiarism_pct, content_max_ai_pct, content_min_uniqueness_pct, content_spell_max_issues,
      content_provider, content_api_key, content_api_secret, content_api_username,
      content_api_base_url, content_api_extra_json, content_check_on_submit
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  return {
    enabled: r.content_check_enabled === undefined || r.content_check_enabled === null ? true : flag(r.content_check_enabled),
    autoApprove: flag(r.content_auto_approve),
    requireImages: r.content_require_images === undefined || r.content_require_images === null ? true : flag(r.content_require_images),
    minImages: Math.max(0, num(r.content_min_images) || 1),
    maxPlagiarismPct: num(r.content_max_plagiarism_pct) || 15,
    maxAiPct: num(r.content_max_ai_pct) || 40,
    minUniquenessPct: num(r.content_min_uniqueness_pct) || 85,
    spellMaxIssues: num(r.content_spell_max_issues) || 5,
    provider: text(r.content_provider) || "none",
    apiKey: text(r.content_api_key),
    apiSecret: text(r.content_api_secret),
    apiUsername: text(r.content_api_username),
    apiBaseUrl: text(r.content_api_base_url),
    apiExtraJson: text(r.content_api_extra_json) || "{}",
    checkOnSubmit: r.content_check_on_submit === undefined || r.content_check_on_submit === null ? true : flag(r.content_check_on_submit),
  };
}

function countImages(body: string, photos: string[]): number {
  const md = (body.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
  const html = (body.match(/<img\b/gi) || []).length;
  return photos.filter(Boolean).length + md + html;
}

async function scanCopyscape(cfg: ContentCheckConfig, textBody: string): Promise<ExternalScanResult> {
  const u = cfg.apiUsername;
  const k = cfg.apiKey;
  if (!u || !k) return { provider: "copyscape", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "Copyscape username/key missing" };
  const base = cfg.apiBaseUrl || "https://www.copyscape.com/api/";
  const url = new URL(base);
  url.searchParams.set("u", u);
  url.searchParams.set("k", k);
  url.searchParams.set("o", "csearch");
  url.searchParams.set("e", "UTF-8");
  url.searchParams.set("t", textBody.slice(0, 200000));
  const res = await fetch(url.toString(), { method: "GET" });
  const xml = await res.text();
  // Crude parse of result count / percent if present
  const pctMatch = xml.match(/percentmatched[^0-9]*([0-9.]+)/i) || xml.match(/<percentmatched>([0-9.]+)/i);
  const plag = pctMatch ? Number(pctMatch[1]) : xml.includes("<result>") ? 25 : 0;
  const uniqueness = Math.max(0, 100 - plag);
  return {
    provider: "copyscape",
    ok: res.ok,
    plagiarismPct: plag,
    uniquenessPct: uniqueness,
    aiPct: null,
    detail: res.ok ? `Copyscape scan complete` : `HTTP ${res.status}`,
    raw: xml.slice(0, 2000),
  };
}

async function scanOriginality(cfg: ContentCheckConfig, textBody: string): Promise<ExternalScanResult> {
  if (!cfg.apiKey) return { provider: "originality", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "API key missing" };
  const base = (cfg.apiBaseUrl || "https://api.originality.ai/api/v3/scan").replace(/\/$/, "");
  const res = await fetch(base, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-OAI-API-KEY": cfg.apiKey,
    },
    body: JSON.stringify({
      content: textBody.slice(0, 50000),
      check_plagiarism: true,
      check_ai: true,
    }),
  });
  const data = await res.json().catch(() => ({}));
  const plag = num((data as any).plagiarism?.score ?? (data as any).plagiarism_score ?? (data as any).score?.plagiarism);
  const ai = num((data as any).ai?.score ?? (data as any).ai_score ?? (data as any).score?.ai);
  const uniqueness = plag ? Math.max(0, 100 - plag) : null;
  return {
    provider: "originality",
    ok: res.ok,
    plagiarismPct: plag || null,
    uniquenessPct: uniqueness,
    aiPct: ai || null,
    detail: res.ok ? "Originality.ai scan complete" : `HTTP ${res.status}`,
    raw: data,
  };
}

async function scanCopyleaks(cfg: ContentCheckConfig, textBody: string): Promise<ExternalScanResult> {
  if (!cfg.apiKey || !cfg.apiSecret) {
    return { provider: "copyleaks", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "email/key or id/secret missing" };
  }
  const base = (cfg.apiBaseUrl || "https://api.copyleaks.com").replace(/\/$/, "");
  // Login
  const loginRes = await fetch(`${base}/v3/account/login/api`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: cfg.apiUsername || cfg.apiKey, key: cfg.apiSecret }),
  });
  const login = await loginRes.json().catch(() => ({}));
  const token = text((login as any).access_token);
  if (!token) {
    return { provider: "copyleaks", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "Copyleaks login failed", raw: login };
  }
  const scanId = crypto.randomUUID();
  const submitRes = await fetch(`${base}/v3/scans/submit/file/${scanId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      base64: Buffer.from(textBody.slice(0, 100000)).toString("base64"),
      filename: "article.txt",
      properties: { sandbox: true },
    }),
  });
  // Copyleaks is async; return pending-style result
  return {
    provider: "copyleaks",
    ok: submitRes.ok || submitRes.status === 201,
    plagiarismPct: null,
    uniquenessPct: null,
    aiPct: null,
    detail: submitRes.ok || submitRes.status === 201
      ? `Submitted scan ${scanId} (check Copyleaks dashboard / webhook for final %)`
      : `Submit failed ${submitRes.status}`,
    raw: { scanId, status: submitRes.status },
  };
}

async function scanGptZero(cfg: ContentCheckConfig, textBody: string): Promise<ExternalScanResult> {
  if (!cfg.apiKey) return { provider: "gptzero", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "API key missing" };
  const base = (cfg.apiBaseUrl || "https://api.gptzero.me/v2/predict/text").replace(/\/$/, "");
  const res = await fetch(base, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": cfg.apiKey,
    },
    body: JSON.stringify({ document: textBody.slice(0, 50000) }),
  });
  const data = await res.json().catch(() => ({}));
  const ai = num((data as any).documents?.[0]?.completely_generated_prob) * 100 ||
    num((data as any).completely_generated_prob) * 100 ||
    num((data as any).class_probabilities?.ai) * 100;
  const similarity = num((data as any).similarity_score ?? (data as any).documents?.[0]?.similarity);
  return {
    provider: "gptzero",
    ok: res.ok,
    plagiarismPct: similarity || null,
    uniquenessPct: similarity ? Math.max(0, 100 - similarity) : null,
    aiPct: ai || null,
    detail: res.ok ? "GPTZero scan complete" : `HTTP ${res.status}`,
    raw: data,
  };
}

async function scanCustom(cfg: ContentCheckConfig, textBody: string): Promise<ExternalScanResult> {
  if (!cfg.apiBaseUrl) {
    return { provider: "custom", ok: false, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "Custom base URL missing" };
  }
  let extra: Record<string, any> = {};
  try {
    extra = JSON.parse(cfg.apiExtraJson || "{}");
  } catch { extra = {}; }
  const res = await fetch(cfg.apiBaseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}`, "X-API-Key": cfg.apiKey } : {}),
    },
    body: JSON.stringify({ text: textBody.slice(0, 100000), ...extra }),
  });
  const data = await res.json().catch(() => ({}));
  return {
    provider: "custom",
    ok: res.ok,
    plagiarismPct: num((data as any).plagiarism_pct ?? (data as any).plagiarism) || null,
    uniquenessPct: num((data as any).uniqueness_pct ?? (data as any).uniqueness) || null,
    aiPct: num((data as any).ai_pct ?? (data as any).ai) || null,
    detail: res.ok ? "Custom API scan complete" : `HTTP ${res.status}`,
    raw: data,
  };
}

export async function runExternalContentScan(textBody: string): Promise<ExternalScanResult> {
  const cfg = await getContentCheckConfig();
  if (!cfg.enabled || cfg.provider === "none") {
    return { provider: "none", ok: true, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "External check disabled" };
  }
  try {
    switch (cfg.provider) {
      case "copyscape":
        return await scanCopyscape(cfg, textBody);
      case "originality":
        return await scanOriginality(cfg, textBody);
      case "copyleaks":
        return await scanCopyleaks(cfg, textBody);
      case "gptzero":
        return await scanGptZero(cfg, textBody);
      case "custom":
        return await scanCustom(cfg, textBody);
      default:
        return { provider: cfg.provider, ok: true, plagiarismPct: null, uniquenessPct: null, aiPct: null, detail: "Unknown provider — skipped" };
    }
  } catch (e) {
    return {
      provider: cfg.provider,
      ok: false,
      plagiarismPct: null,
      uniquenessPct: null,
      aiPct: null,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

export type FullContentGate = {
  passed: boolean;
  autoApproveEligible: boolean;
  imageCount: number;
  imageOk: boolean;
  spellIssues: number;
  spellOk: boolean;
  external: ExternalScanResult;
  plagiarismOk: boolean;
  uniquenessOk: boolean;
  aiOk: boolean;
  messages: string[];
};

/** Full gate: images + local spell from quality report + external API */
export async function evaluateContentGates(input: {
  body: string;
  photos: string[];
  spellIssueCount: number;
}): Promise<FullContentGate> {
  const cfg = await getContentCheckConfig();
  const messages: string[] = [];
  const imageCount = countImages(input.body, input.photos);
  const imageOk = !cfg.requireImages || imageCount >= cfg.minImages;
  if (!imageOk) messages.push(`Images required: need at least ${cfg.minImages}, found ${imageCount}.`);

  const spellOk = input.spellIssueCount <= cfg.spellMaxIssues;
  if (!spellOk) messages.push(`Too many spelling issues (${input.spellIssueCount} > ${cfg.spellMaxIssues}).`);

  let external: ExternalScanResult = {
    provider: "none",
    ok: true,
    plagiarismPct: null,
    uniquenessPct: null,
    aiPct: null,
    detail: "skipped",
  };
  if (cfg.enabled && cfg.checkOnSubmit && cfg.provider !== "none") {
    external = await runExternalContentScan(input.body);
    if (!external.ok) messages.push(`Content API (${external.provider}): ${external.detail}`);
  }

  const plagiarismOk =
    external.plagiarismPct == null || external.plagiarismPct <= cfg.maxPlagiarismPct;
  if (!plagiarismOk) messages.push(`Plagiarism ${external.plagiarismPct}% exceeds max ${cfg.maxPlagiarismPct}%.`);

  const uniquenessOk =
    external.uniquenessPct == null || external.uniquenessPct >= cfg.minUniquenessPct;
  if (!uniquenessOk) messages.push(`Uniqueness ${external.uniquenessPct}% below min ${cfg.minUniquenessPct}%.`);

  const aiOk = external.aiPct == null || external.aiPct <= cfg.maxAiPct;
  if (!aiOk) messages.push(`AI content ${external.aiPct}% exceeds max ${cfg.maxAiPct}%.`);

  const passed = imageOk && spellOk && plagiarismOk && uniquenessOk && aiOk && (external.provider === "none" || external.ok);
  const autoApproveEligible = passed && cfg.autoApprove;

  return {
    passed,
    autoApproveEligible,
    imageCount,
    imageOk,
    spellIssues: input.spellIssueCount,
    spellOk,
    external,
    plagiarismOk,
    uniquenessOk,
    aiOk,
    messages,
  };
}

export const contentCheckConfigFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    const c = await getContentCheckConfig();
    return { ...c, apiKey: c.apiKey ? "••••••••" : "", apiSecret: c.apiSecret ? "••••••••" : "" };
  });

export const testContentScanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { sample: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    return runExternalContentScan(data.sample || "Sample article text for API connectivity test.");
  });
