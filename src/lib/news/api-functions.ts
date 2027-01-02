import { optionalAuthMiddleware } from "@/lib/auth/middleware";
import { ensureFoundingAdminProfile } from "./store.server";
import { emptyHome, emptyStory, emptySection, fallbackPage, mergeChrome } from "./safe-chrome";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { DeskError } from "./store.server";
import type { PaymentDetails, Result } from "./types";
import {
  addComment,
  addMessage,
  addSubscriber,
  anonView,
  applyAuthor,
  authedView,
  createInvite,
  decideApplication,
  ensureProfile,
  featureStory,
  fetchHome,
  fetchPage,
  fetchSearch,
  fetchSection,
  fetchSitemap,
  fetchStory,
  fetchWriter,
  hideComment,
  loadDesk,
  loadAuthorDashboardFast,
  maybeSettle,
  myLike,
  promoteByEmail,
  recordShare,
  replyComment,
  reviewStory,
  runPayroll,
  saveAds,
  saveBio,
  savePages,
  savePayment,
  saveRates,
  saveStory,
  setMember,
  setSubscriber,
  toggleLike,
} from "./store.server";

async function originOf(): Promise<string> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    return new URL(getRequest().url).origin;
  } catch {
    return "";
  }
}

async function guard(fn: () => Promise<unknown>): Promise<Result> {
  try {
    // Handlers may return a string, an object with a message, or nothing.
    const out: any = await fn();
    if (typeof out === "string") return { ok: true, message: out } as Result;
    const extra = out && typeof out === "object" && !Array.isArray(out) ? out : {};
    return { ...extra, ok: true, message: typeof extra.message === "string" ? extra.message : "Saved." } as Result;
  } catch (err) {
    if (err instanceof DeskError) return { ok: false, error: err.message };
    console.error(err);
    return { ok: false, error: err instanceof Error && err.message ? err.message : "Could not save. Please try again." };
  }
}

export const getHome = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const data = await fetchHome();
    if (!data || !(data as any).chrome) return emptyHome();
    return data;
  } catch (err) {
    console.error("[getHome]", err);
    return emptyHome();
  }
});

export const getStory = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data, context }) => {
    try {
      const userId =
        (context as any)?.userId ||
        (context as any)?.userId ||
        (context as any)?.session?.userId ||
        null;
      return await fetchStory(data, await originOf(), userId);
    } catch (err) {
      console.error("[getStory]", err);
      return emptyStory();
    }
  });

export const getSection = createServerFn({ method: "GET" })
  .validator((category: string) => category)
  .handler(async ({ data }) => {
    try {
      return (await fetchSection(data)) || emptySection(data);
    } catch (err) {
      console.error("[getSection]", err);
      return emptySection(data);
    }
  });

export const getWriter = createServerFn({ method: "GET" })
  .validator((handle: string) => handle)
  .handler(({ data }) => fetchWriter(data));

export const getSearch = createServerFn({ method: "GET" })
  .validator((query: string) => query)
  .handler(({ data }) => fetchSearch(data));

export const getPage = createServerFn({ method: "GET" })
  .validator((key: string) => key)
  .handler(async ({ data }) => {
    try {
      return (await fetchPage(data)) || fallbackPage(data);
    } catch (err) {
      console.error("[getPage]", err);
      return fallbackPage(data);
    }
  });

export const getSitemap = createServerFn({ method: "GET" }).handler(() => fetchSitemap());

export const subscribeFn = createServerFn({ method: "POST" })
  .validator((input: { email: string; name: string; trap: string }) => input)
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, message: await addSubscriber(data.email, data.name, data.trap ?? "") };
    } catch (err) {
      if (err instanceof DeskError) return { ok: false as const, error: err.message };
      console.error(err);
      return { ok: false as const, error: "Could not join the list." };
    }
  });

export const messageFn = createServerFn({ method: "POST" })
  .validator((input: { name: string; email: string; body: string; trap: string }) => input)
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, message: await addMessage(data) };
    } catch (err) {
      if (err instanceof DeskError) return { ok: false as const, error: err.message };
      console.error(err);
      return { ok: false as const, error: "Could not send that." };
    }
  });

export const anonViewFn = createServerFn({ method: "POST" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const req = getRequest();
      const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "local").split(",")[0]?.trim() || "local";
      await anonView(data, ip.slice(0, 80), (req.headers.get("user-agent") ?? "").slice(0, 180));
    } catch (err) {
      console.error(err);
    }
    return { ok: true as const };
  });

export const ensureProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { referralCode?: string; inviteCode?: string; preferredRole?: string; countryCode?: string; phone?: string }) => ({
    referralCode: String(input?.referralCode ?? "").slice(0, 32),
    inviteCode: String(input?.inviteCode ?? "").slice(0, 32),
    preferredRole: String(input?.preferredRole ?? "").slice(0, 32),
    countryCode: String(input?.countryCode ?? "").slice(0, 8).toUpperCase(),
    phone: String(input?.phone ?? "").replace(/[^\d+\s-]/g, "").slice(0, 24),
  }))
  .handler(({ context, data }) =>
    ensureProfile(
      context.userId,
      data.referralCode,
      data.inviteCode,
      data.preferredRole,
      data.countryCode,
      data.phone,
    ),
  );

export const loadDeskFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => loadDesk(context.userId));

export const loadAuthorDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => loadAuthorDashboardFast(context.userId));


export const authedViewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((slug: string) => slug)
  .handler(async ({ context, data }) => {
    await authedView(context.userId, data);
    return { ok: true as const };
  });

export const myLikeFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((slug: string) => slug)
  .handler(({ context, data }) => myLike(context.userId, data));

export const toggleLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((slug: string) => slug)
  .handler(async ({ context, data }) => {
    try {
      const liked = await toggleLike(context.userId, data);
      return { ok: true as const, liked };
    } catch (err) {
      if (err instanceof DeskError) return { ok: false as const, error: err.message, liked: false };
      console.error(err);
      return { ok: false as const, error: "Could not save that like.", liked: false };
    }
  });

export const commentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slug: string; body: string }) => input)
  .handler(({ context, data }) => guard(() => addComment(context.userId, data.slug, data.body)));

export const replyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { commentId: string; body: string }) => input)
  .handler(({ context, data }) => guard(() => replyComment(context.userId, data.commentId, data.body)));

export const shareFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((slug: string) => slug)
  .handler(({ context, data }) => guard(() => recordShare(context.userId, data).then(() => "Shared.")));

export const saveStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      id: string; title: string; dek: string; body: string; category: string; submit: boolean;
      photos?: string[]; videoUrl?: string;
      seoTitle?: string; seoDescription?: string; isPremium?: boolean; scheduledAt?: string;
    }) => input,
  )
  .handler(({ context, data }) => guard(() => saveStory(context.userId, data)));

export const applyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((pitch: string) => pitch)
  .handler(({ context, data }) => guard(() => applyAuthor(context.userId, data)));

export const paymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: PaymentDetails) => input)
  .handler(({ context, data }) => guard(() => savePayment(context.userId, data)));

export const reviewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; decision: string; note: string; monetized: boolean }) => input)
  .handler(({ context, data }) => guard(() => reviewStory(context.userId, data)));

export const featureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(({ context, data }) => guard(() => featureStory(context.userId, data)));

export const hideCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; hide: boolean }) => input)
  .handler(({ context, data }) => guard(() => hideComment(context.userId, data.id, data.hide)));

export const inviteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((role: string) => role)
  .handler(async ({ context, data }) => {
    try {
      const code = await createInvite(context.userId, data);
      return { ok: true as const, message: `Invite code ${code}`, code };
    } catch (err) {
      if (err instanceof DeskError) return { ok: false as const, error: err.message, code: "" };
      console.error(err);
      return { ok: false as const, error: "Could not create an invite.", code: "" };
    }
  });

export const promoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((email: string) => email)
  .handler(({ context, data }) => guard(() => promoteByEmail(context.userId, data)));

export const applicationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { targetId: string; approve: boolean }) => input)
  .handler(({ context, data }) =>
    guard(() => decideApplication(context.userId, data.targetId, data.approve)),
  );

export const memberFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { targetId: string; role: string; status: string }) => input)
  .handler(({ context, data }) => guard(() => setMember(context.userId, data)));

export const ratesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      currency: string;
      post: number;
      view: number;
      like: number;
      share: number;
      comment: number;
      referral: number;
      payoutDay: number;
      autoPayout: boolean;
      minPayout: number;
      authorDailyArticleLimit?: number;
    }) => input,
  )
  .handler(({ context, data }) => guard(() => saveRates(context.userId, data)));

export const bioFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((bio: string) => bio)
  .handler(({ context, data }) => guard(() => saveBio(context.userId, data)));

export const pagesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      siteName: string;
      tagline: string;
      contactEmail: string;
      contactPhone: string;
      contactAddress: string;
      about: string;
      guide: string;
      corrections: string;
      terms: string;
      privacy: string;
    }) => input,
  )
  .handler(({ context, data }) => guard(() => savePages(context.userId, data)));

export const adsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { enabled: boolean; client: string; home: string; story: string; rail: string }) => input)
  .handler(({ context, data }) => guard(() => saveAds(context.userId, data)));

export const subscriberFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: string }) => input)
  .handler(({ context, data }) => guard(() => setSubscriber(context.userId, data.id, data.status)));

export const payrollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((force: boolean) => force)
  .handler(({ context, data }) => guard(() => runPayroll(context.userId, data)));

export const settleNoteFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => maybeSettle(context.userId, false));

// ── Competitions ──
import { dailyReport, indexedArticles, recordVisit, adminSiteSnapshot, adminListPosts } from "./analytics";
import { logSecurityEvent, recentSecurityEvents } from "./security";
import { submitClaim, listClaims, searchClaimByCode, resolveClaim } from "./claims";





export const claimsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins or editors only.");
    }
    return listClaims();
  });

export const resolveClaimFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: "verified" | "rejected" | "funded"; note: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await resolveClaim(data.id, data.status, data.note);
    return "Claim updated.";
  }));

export const searchClaimFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => code)
  .handler(async ({ context, data }) => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins or editors only.");
    }
    return searchClaimByCode(data);
  });

export const recordVisitFn = createServerFn({ method: "POST" })
  .validator((input: { visitorKey: string; path: string; country?: string; region?: string; city?: string; userAgent?: string }) => input)
  .handler(async ({ data }) => {
    await recordVisit(data);
    return { ok: true };
  });

// ── System / maintenance / troubleshoot ──
import { getSystemHealth, setMaintenance, runSafeUpdate, isMaintenanceMode } from "./system";

export const systemHealthFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => getSystemHealth());

export const maintenanceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { enabled: boolean; message?: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    // Only admin
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const role = me[0] ? String(me[0].role) : "";
    if (role !== "admin" && role !== "super_admin") throw new (await import("./store.server")).DeskError("Admins only.");
    return setMaintenance(data.enabled, data.message);
  }));

export const safeUpdateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((note?: string) => note ?? "")
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const role2 = me[0] ? String(me[0].role) : "";
    if (role2 !== "admin" && role2 !== "super_admin") throw new (await import("./store.server")).DeskError("Admins only.");
    const result = await runSafeUpdate(data || undefined);
    return result.message;
  }));

export const maintenanceStatusFn = createServerFn({ method: "GET" })
  .handler(async () => isMaintenanceMode());

export const maintenanceAdminAccessFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureFoundingAdminProfile(context.userId);
    const sql = await (await import("@/lib/db")).getSql();
    const rows = await sql`select role from profiles where user_id = ${context.userId} limit 1`;
    const role = rows[0] ? String(rows[0].role || "") : "";
    return role === "admin" || role === "super_admin";
  });

// ── Reader personalization + premium ──
import { toggleBookmark, listBookmarks, toggleFollow, listNotifications, createNotification } from "./reader";
import { getPremiumSettings, savePremiumSettings, markArticlePremium, userHasPremium, activatePremiumSubscription, listPremiumSubs } from "./premium";
import { listFraudFlags } from "./fraud";

export const bookmarksFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listBookmarks(context.userId));

export const toggleBookmarkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((articleId: string) => articleId)
  .handler(({ context, data }) => toggleBookmark(context.userId, data));

export const toggleFollowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { type: "author" | "category"; key: string }) => input)
  .handler(({ context, data }) => toggleFollow(context.userId, data.type, data.key));

export const notificationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listNotifications(context.userId));

export const premiumSettingsFn = createServerFn({ method: "GET" })
  .handler(() => getPremiumSettings());

export const savePremiumSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { enabled: boolean; dayCents: number; weekCents: number; monthCents: number; currency: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) throw new (await import("./store.server")).DeskError("Admins only.");
    await savePremiumSettings(data);
    return "Premium settings saved.";
  }));

export const markPremiumFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { articleId: string; isPremium: boolean }) => input)
  .handler(({ context, data }) => guard(() => markArticlePremium(context.userId, data.articleId, data.isPremium)));

export const activatePremiumFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { plan: "day" | "week" | "month"; paymentRef?: string; paymentMethod?: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    // readers are activated by the M-Pesa callback; this manual route is for admins only
    await (await import("@/lib/auth/staff-guard.server")).requireRole(context);
    const settings = await getPremiumSettings();
    if (!settings.enabled) throw new (await import("./store.server")).DeskError("Premium is disabled.");
    const amount = data.plan === "day" ? settings.dayCents : data.plan === "week" ? settings.weekCents : settings.monthCents;
    const ref = (data.paymentRef || "").trim();
    if (!ref) {
      throw new (await import("./store.server")).DeskError("A verified payment reference is required.");
    }
    // Only activate if payment_ref matches a completed claim or paid service order for this user
    const sql = await (await import("@/lib/db")).getSql();
    let verified = false;
    try {
      const claims = await sql`
        select id from payment_claims
        where (payment_ref = ${ref} or id = ${ref})
          and status in ('verified', 'funded', 'completed', 'paid')
        limit 1
      `;
      if (claims[0]) verified = true;
    } catch { /* optional table */ }
    if (!verified) {
      try {
        const orders = await sql`
          select id from service_orders
          where (payment_ref = ${ref} or id = ${ref})
            and status = 'paid'
            and (user_id = ${context.userId} or user_id is null)
          limit 1
        `;
        if (orders[0]) verified = true;
      } catch { /* optional */ }
    }
    if (!verified) {
      throw new (await import("./store.server")).DeskError(
        "Payment reference not verified. Complete M-Pesa payment first, or wait for LedgerlinePress confirmationation.",
      );
    }
    const id = await activatePremiumSubscription({
      userId: context.userId,
      plan: data.plan,
      amountCents: amount,
      paymentRef: ref,
      paymentMethod: data.paymentMethod || "mpesa",
    });
    await createNotification(context.userId, "premium", "Premium activated", `Your ${data.plan} plan is active.`, "/desk");
    return `Premium ${data.plan} plan activated (${id}).`;
  }));

export const fraudFlagsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins or editors only.");
    }
    return listFraudFlags(50);
  });

// ── Extra settings (email, SEO, GA, logos, CPM) ──
import {
  readExtraSettings, saveExtraSettings, listCountryCpm, saveCountryCpm, type ExtraSettings,
} from "./settings-extra";

export const extraSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => ({
    settings: await readExtraSettings(),
    countryCpm: await listCountryCpm(),
  }));

export const saveExtraSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: ExtraSettings) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await saveExtraSettings(data);
    return "Settings saved.";
  }));

export const saveCountryCpmFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { code: string; name: string; cpmCents: number; tier: number }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await saveCountryCpm(data.code, data.name, data.cpmCents, data.tier);
    return "Country CPM saved.";
  }));

// ── Paid views + withdrawals + tags ──
import { registerPaidView, looksLikeProxy } from "./paid-views";
import { listWithdrawalMethods, upsertWithdrawalMethod, setPayoutStatus, setUserEarningsDisabled } from "./withdrawals";

export const paidViewFn = createServerFn({ method: "POST" })
  .middleware([optionalAuthMiddleware])
  .validator((input: {
    articleId: string; visitorKey: string; dwellSeconds: number;
    jsEnabled: boolean; cookiesEnabled: boolean; adblockDetected: boolean;
    country?: string; recaptchaToken?: string;
  }) => input)
  .handler(async ({ data, request, context }) => {
    try {
      const headers: Record<string, string | undefined> = {};
      try {
        const h = (request as any)?.headers;
        if (h && typeof h.get === "function") {
          headers["via"] = h.get("via") || undefined;
          headers["forwarded"] = h.get("forwarded") || undefined;
          headers["x-forwarded-for"] = h.get("x-forwarded-for") || undefined;
          headers["cf-connecting-ip"] = h.get("cf-connecting-ip") || undefined;
        }
      } catch { /* ignore */ }
      // Prefer Cloudflare CF-Connecting-IP; else last X-Forwarded-For hop (edge).
      const cfIp = (headers["cf-connecting-ip"] || "").trim();
      const xff = headers["x-forwarded-for"] || "";
      const hops = xff.split(",").map((s) => s.trim()).filter(Boolean);
      const ip = cfIp || (hops.length ? hops[hops.length - 1] : "0.0.0.0");
      // Cap client-reported dwell to a sane upper bound so forged long dwells do not inflate CPM
      const dwellSeconds = Math.min(Math.max(0, Number(data.dwellSeconds) || 0), 600);
      if (!context.userId) return { ok: false as const, message: "Sign in for this read to count." };
      return await registerPaidView({
        ...data,
        readerId: context.userId,
        visitorKey: context.userId,
        dwellSeconds,
        ip,
        isProxy: looksLikeProxy(headers),
      });
    } catch (e) {
      return { ok: false as const, message: e instanceof Error ? e.message : "Failed." };
    }
  });

export const withdrawalMethodsFn = createServerFn({ method: "GET" })
  .handler(async () => listWithdrawalMethods(false));

export const saveWithdrawalMethodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id?: string; name: string; code: string; minCents: number;
    instructions: string; fieldsJson: string; enabled: boolean; sortOrder: number;
  }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await upsertWithdrawalMethod(data);
    return "Withdrawal method saved.";
  }));

// ── Social media links (admin-managed: Telegram, X, Facebook, …) ──
import { listSocialLinks, saveSocialLink, deleteSocialLink, SOCIAL_ICON_OPTIONS } from "./social";

export const socialLinksFn = createServerFn({ method: "GET" })
  .handler(async () => listSocialLinks(true));

export const adminSocialLinksFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins or editors only.");
    }
    return { links: await listSocialLinks(false), icons: SOCIAL_ICON_OPTIONS };
  });

export const saveSocialLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id?: string; name: string; url: string; icon: string; sortOrder?: number; enabled?: boolean;
  }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    const link = await saveSocialLink(data);
    return { message: "Social link saved.", link };
  }));

export const deleteSocialLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await deleteSocialLink(data);
    return "Social link deleted.";
  }));

export const setPayoutStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { payoutId: string; status: string; note: string }) => input)
  .handler(({ context, data }) => guard(() => setPayoutStatus(context.userId, data.payoutId, data.status, data.note)));

export const setEarningsDisabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; disabled: boolean }) => input)
  .handler(({ context, data }) => guard(() => setUserEarningsDisabled(context.userId, data.userId, data.disabled)));

// ── Affiliates ──
import { listAffiliateLinks, saveAffiliateLink, deleteAffiliateLink } from "./affiliates";

export const affiliateLinksFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => listAffiliateLinks());

export const saveAffiliateLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id?: string; code?: string; title: string; destinationUrl: string;
    network?: string; disclosure?: string; enabled?: boolean;
  }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    const link = await saveAffiliateLink(data);
    return { message: "Affiliate link saved.", link };
  }));

export const deleteAffiliateLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    await deleteAffiliateLink(data);
    return "Affiliate link deleted.";
  }));

// ── Jobs board ──
import {
  searchJobs, getJobBySlug, saveJob, listMyJobs, listAllJobsAdmin,
  applyToJob, listApplicationsForCompany, listMyApplications,
  setApplicationStatus, scheduleInterview, listInterviews,
  updateCompanyProfile, updateSeekerProfile, searchResumes,
  listJobCategories, listJobCities, saveJobCategory, saveJobCity, deleteJobCategory, setJobCategoryActive,
} from "./jobs";

export const jobsSearchFn = createServerFn({ method: "GET" })
  .validator((input: { q?: string; category?: string; city?: string; type?: string; arrangement?: string; minSalary?: number; experience?: string; tenantId?: string } = {}) => input)
  .handler(async ({ data, context }) => {
    try {
      const { withResolvedTenant } = await import("@/lib/tenant/bootstrap.server");
      return await withResolvedTenant({ tenantId: data?.tenantId }, async (tenantId) => {
        return await searchJobs({ ...(data || {}), tenantId });
      });
    } catch (err) {
      console.error("[jobsSearchFn]", err);
      return [];
    }
  });

export const jobBySlugFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    const { withResolvedTenant } = await import("@/lib/tenant/bootstrap.server");
    return withResolvedTenant({}, async () => getJobBySlug(data));
  });

export const jobMetaFn = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      const { getJobsBoardMonetization } = await import("./jobs");
      return {
        categories: await listJobCategories().catch(() => []),
        cities: await listJobCities().catch(() => []),
        monetization: await getJobsBoardMonetization().catch(() => ({})),
      };
    } catch (err) {
      console.error("[jobMetaFn]", err);
      return { categories: [], cities: [], monetization: {} };
    }
  });

export const saveJobFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, any>) => input)
  .handler(({ context, data }) => guard(() => saveJob(context.userId, data as any)));

export const myJobsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listMyJobs(context.userId));

export const adminJobsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listAllJobsAdmin());

export const applyJobFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { jobId: string; coverLetter?: string; resumeUrl?: string; resumeText?: string }) => input)
  .handler(({ context, data }) => guard(() => applyToJob(context.userId, data)));

export const companyApplicationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listApplicationsForCompany(context.userId));

export const myApplicationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => listMyApplications(context.userId));

export const setAppStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { applicationId: string; status: string; notes?: string }) => input)
  .handler(({ context, data }) => guard(() => setApplicationStatus(context.userId, data.applicationId, data.status, data.notes)));

export const scheduleInterviewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { applicationId: string; scheduledAt: string; location?: string; meetingUrl?: string; notes?: string }) => input)
  .handler(({ context, data }) => guard(() => scheduleInterview(context.userId, data)));

export const interviewsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((as: "company" | "seeker" | "admin" = "company") => as)
  .handler(({ context, data }) => listInterviews(context.userId, data || "company"));

export const companyProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { companyName: string; companyWebsite?: string; companyLogo?: string; companyAbout?: string; city?: string; headline?: string }) => input)
  .handler(({ context, data }) => guard(() => updateCompanyProfile(context.userId, data)));

export const seekerProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { headline?: string; city?: string; skills?: string; resumeUrl?: string; resumeText?: string }) => input)
  .handler(({ context, data }) => guard(() => updateSeekerProfile(context.userId, data)));

export const resumeSearchFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((q: string) => q)
  .handler(({ context, data }) => searchResumes(context.userId, data || ""));

export const saveJobCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; slug?: string; id?: string; sortOrder?: number; active?: boolean }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const role = String(me[0]?.role || "").toLowerCase();
    if (role !== "admin" && role !== "super_admin") throw new (await import("./store.server")).DeskError("Admins only.");
    return saveJobCategory(data.name, data.slug, {
      id: data.id,
      sortOrder: data.sortOrder,
      active: data.active,
    });
  }));

export const deleteJobCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const role = String(me[0]?.role || "").toLowerCase();
    if (role !== "admin" && role !== "super_admin") throw new (await import("./store.server")).DeskError("Admins only.");
    const { deleteJobCategory } = await import("./jobs");
    return deleteJobCategory(data.id);
  }));

export const setJobCategoryActiveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; active: boolean }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const role = String(me[0]?.role || "").toLowerCase();
    if (role !== "admin" && role !== "super_admin") throw new (await import("./store.server")).DeskError("Admins only.");
    const { setJobCategoryActive } = await import("./jobs");
    return setJobCategoryActive(data.id, data.active);
  }));

export const saveJobCityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; country?: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!["admin", "super_admin"].includes(String(me[0]?.role))) throw new (await import("./store.server")).DeskError("Admins only.");
    return saveJobCity(data.name, data.country);
  }));

// Dual image support (URL + S3 upload)
export { imageUploadSettingsFn, uploadImageFn } from "./image-upload";

// Global writers & country analytics
export const countryStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { countryStats } = await import("./store.server");
    return countryStats();
  });

export const saveCountryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { countryCode: string; countryName: string }) => input)
  .handler(async ({ context, data }) => {
    const { saveCountry } = await import("./store.server");
    await saveCountry((context as any).userId, data.countryCode, data.countryName);
    return { ok: true };
  });

// Float / receiving-account balances
export {
  floatAccountsFn,
  floatLedgerFn,
  floatTopupFn,
  floatAdjustFn,
  floatAccountMetaFn,
  floatCreateAccountFn,
  floatTopupsFn,
  initiateFloatTopupFn,
} from "./float";

export { listReportsFn } from "./reports";

export {
  listServicesFn,
  listAllServicesFn,
  getServiceFn,
  saveServiceFn,
  createOrderFn,
  markOrderPaidFn,
  listOrdersFn,
  listCvBuilderOrdersFn,
  deliverCvOrderFn,
  updateOrderStatusFn,
  getOrderByTokenFn,
  previewCvHtmlFn,
  downloadCvHtmlFn,
  initiateServicePaymentFn,
  serviceOrderStatusFn,
  servicePaymentSettingsFn,
} from "./services";


export {
  servicePaymentConfigFn,
  createPaypalServiceOrderFn,
  capturePaypalServiceOrderFn,
  submitManualPaymentRefFn,
} from "./service-payments";


export {
  taxSettingsFn,
  listTaxInvoicesFn,
  submitEtimsFn,
  resendReceiptFn,
} from "./tax";

export {
  jobCvSettingsFn,
  analyzeAtsFn,
  matchCvTextFn,
  matchCvJobFn,
  submitJobApplicationFn,
  paymentMethodsForCountryFn,
  saveCoverLetterFn,
} from "./job-apply";
export { fxRatesFn } from "./fx";


export { contentCheckConfigFn, testContentScanFn } from "./content-apis";


export {
  employerSettingsFn,
  employerStatsFn,
  purchaseEmployerPremiumFn,
  expireJobsFn,
} from "./employer";


export { adNetworksConfigFn, saveAdNetworksConfigFn } from "./ad-networks";


export {
  contextualAdForArticleFn,
  relatedJobsAdFn,
  rotatingAdsFn,
} from "./ad-networks";

export {
  registrationSettingsFn,
  sendOtpFn,
  verifyOtpFn,
  profileGateFn,
  completeProfileFn,
  followAuthorFn,
  unfollowAuthorFn,
  setFingerprintFn,
  checkPasswordStrengthFn,
  adminAccountStatusFn,
  isStrongPassword,
} from "./registration";


export { myNotificationsFn, markAllNotificationsReadFn, myTopicsFn, setTopicFn, toggleFavoriteFn, manualAwardFn, notifySettingsPublicFn } from "./notifications";


export {
  topicEditorSettingsFn,
  myAuthorTopicsFn,
  setAuthorTopicsFn,
  setPreferredEditorFn,
} from "./author-topics";


export { liveScoresFn, footballConfigPublicFn, testFootballApiFn } from "./football";


export {
  savingsPublicFn,
  savingsMineFn,
  savingsOpenFn,
  savingsDepositFn,
  savingsWithdrawFn,
  savingsAdminSettingsFn,
  savingsAdminSaveSettingsFn,
  savingsAdminSaveProductFn,
  savingsAdminConfirmDepositFn,
  savingsAdminResolveWithdrawalFn,
} from "./savings";


export {
  STAFF_ROLES,
  deskTabsForRole,
  staffRolesCatalogFn,
  staffListFn,
  staffUpdateFn,
  supportTicketsFn,
  supportTicketDetailFn,
  supportCreateTicketFn,
  supportReplyFn,
  supportAssignFn,
  supportEscalateFn,
  supportResolveFn,
  mySupportTicketsFn,
} from "./staff";


export {
  listContributorsFn,
  saveContributorSettingsFn,
  myPublishRulesFn,
  myContentPerformanceFn,
} from "./specialists";

export { CONTRIBUTOR_ROLE_IDS, isContributorRole } from "./staff";

export {
  publicBreakingFn,
  adminBreakingListFn,
  adminSaveBreakingFn,
  adminDeleteBreakingFn,
  publicPollsFn,
  adminSavePollFn,

  reactionCountsFn,
  toggleReactionFn,
  REACTION_TYPES,
} from "./engagement-extra";

export { publicSeoFn, getPublicSeo, organizationJsonLd } from "./seo-public";

export {
  listQuizzesFn, getQuizFn, saveQuizFn, submitQuizFn,
  listEventsFn, getEventFn, saveEventFn,
  listGalleriesFn, getGalleryFn, saveGalleryFn,
  listWidgetsFn, saveWidgetFn, deleteWidgetFn,
  listNavFn, saveNavFn, bulkImportFn, aiDraftFn,
  listAuthorAppsFn, submitAuthorAppFn, reviewAuthorAppFn,
  listBlacklistFn, addBlacklistFn, listBadgesFn, saveBadgeFn,
  recordPurchaseFn,
} from "./varient-parity";


export {
  readerEarnSettingsPublicFn,
  readerEarnSettingsAdminFn,
  saveReaderEarnSettingsFn,
  claimReaderEarnFn,
  readerDashboardFn,
  requestReaderPayoutFn,
  startEarnDepositFn,
  pendingEarnUsersFn,
  setEarnStatusFn,
  adminConfirmEarnDepositFn,
} from "./reader-earn";


export {
  socialSettingsPublicFn,
  socialFeedFn,
  socialFeedAuthFn,
  createSocialPostFn,
  socialViewFn,
  socialLikeFn,
  socialCommentFn,
  socialCommentsFn,
  socialShareFn,
  friendRequestFn,
  friendRespondFn,
  friendRequestsFn,
  friendsListFn,
  mySocialStatsFn,
  saveSocialSettingsFn,
  socialSettingsAdminFn,
  adminPendingSocialFn,
  adminModerateSocialFn,
} from "./social-feed";


export {
  mediaPolicyFn,
  saveMediaPolicyFn,
  submitReportFn,
  listOpenReportsFn,
  resolveReportFn,
  blockUserFn,
  listBlockedFn,
  startChatFn,
  sendMessageFn,
  listConversationsFn,
  listMessagesFn,
  createPageFn,
  followPageFn,
  getPageFn,
  invitePageFn,
  createGroupFn,
  joinGroupFn,
  getGroupFn,
  socialProfileFn,
  updateSocialProfileFn,
  createRichPostFn,
  adminListUsersFn,
  adminBanUserFn as adminBanSocialUserFn,
  adminListPagesFn,
  adminListGroupsFn,
  adminBanEntityFn,
  refreshPayoutAlertsFn,
  listPayoutAlertsFn,
} from "./social-extended";

export {
  requestPageDeleteFn,
  listPageDeleteRequestsFn,
  resolvePageDeleteFn,
  requestAccountDeleteFn,
  listAccountDeleteRequestsFn,
  resolveAccountDeleteFn,
  adSurfacesFn,
  saveAdSurfacesFn,
} from "./social-extended";

export { unfriendFn, unfollowSocialFn } from "./social-feed";

export {
  listQuoteBackgroundsFn,
  followHashtagFn,
  followUserFn,
  encourageFollowFn,
  myCreatorDashboardFn,
  saveCreatorPaymentFn,
  runSocialAutoBatchFn,
} from "./social-feed";

export {
  earningsTaxSettingsFn,
  saveEarningsTaxSettingsFn,
  listEligiblePayoutsFn,
  exportEligiblePayoutsCsvFn,
  payAllEligibleFn,
} from "./batch-payouts";

export {
  paymentGatewaysAdminFn,
  savePaymentGatewayFn,
  methodsForCountryFn,
  myPaymentMethodsFn,
  setMyCountryFn,
} from "./payment-gateways";

export {
  registrationScopeFn,
  saveRegistrationScopeFn,
  createPollFn,
  getPollFn,

  getRoomFn,
  postRoomMessageFn,
  subscribeRoomFn,
  clearRoomMessagesFn,
  addRoomTopicFn,
  saveRoomSettingsFn,
  adminTrafficFn,
  runCleanupFn,
  verifyDeviceFn,
  seedLegalFn,
  getSitePageFn,
} from "./finalize";


export {
  listCmsPagesFn,
  getCmsPageFn,
  saveCmsPageFn,
  seedCmsPagesFn,
  siteExtrasFn,
  saveSiteExtrasFn,
} from "./cms-pages";

export {
  getFeatureRegistryFn,
  getNavLinksFn,
  getFeatureTermsFn,
  getAllFeatureTermsFn,
  getFeaturePaymentMethodsFn,
  getHomepageWidgetsFn,
  getArticleRecommendationsFn,
  listClassifiedsFn,
  getClassifiedFn,
  createClassifiedFn,
  listCoursesFn,
  getCourseFn,
  listDirectoryFn,
  submitDirectoryFn,
  listNewsletterPlansFn,
  listLeadFormsFn,
  submitLeadFn,
  submitSpaceRequestFn,
  getAuthorVerifyBoostSettingsFn,
  requestAuthorVerifyBoostFn,
  tagUsersInPostFn,
  adminListFeaturesFn,
  adminSaveFeatureFn,
  adminSaveNavLinkFn,
  adminSaveFeatureTermsFn,
  adminSetFeaturePaymentFn,
  adminListSpaceRequestsFn,
  adminUpdateSpaceRequestFn,
  adminModerateClassifiedFn,
  adminSaveCourseFn
} from "./revenue-features-function";

export { getCourseLearningFn, getExamAttemptFn, getCourseLearningPublicFn, getCourseNoteFn, markNoteCompleteFn, startExamFn, submitExamFn, issueCertificateFn, getCertificateFn, markCoursePaidFn, adminSaveCourseNoteFn, adminSaveExamFn, adminSaveExamQuestionFn, adminGenerateExamFromNotesFn, adminUpdateCourseLearningSettingsFn, adminSaveCertificateBrandingFn, examinerMarkAttemptFn, listPendingExamReviewsFn } from "./course-learning-function";

export {
  getPublisherBrandingFn,
  adminSavePublisherBrandingFn,
  getPageAdSettingsFn,
  adminSetPageAdsFn,
  adminListPageAdsFn,
} from "./branding-ads-function";

export {
  getHouseAdsForPlacementFn,
  recordHouseAdClickFn,
  recordHouseAdImpressionFn,
  adminSaveHouseAdFn,
  adminListHouseAdsFn,
  listAdPackagesFn,
  submitHouseAdFn,
  getStkEnabledFeaturesFn,
  adminSetStkFeatureFn,
  promptMpesaStkFn,
  confirmStkPaidFn,
} from "./house-ads-stk-function";

export {
  listPredictionsFn,
  getPredictionDetailFn,
  unlockPredictionFn,
  adminSavePredictionFn,
  getPaymentLogosFn,
  getUpdateStatusFn,
  markCodeDeployedFn,
  setUpdateAvailableFn,
  getCleanerSettingsFn,
  saveCleanerSettingsFn,
  runSiteCleanerFn,
} from "./predictions-ops-function";

export {
  listCareerPositionsFn,
  getCareerPositionFn,
  submitCareerApplicationFn,
  adminSaveCareerPositionFn,
  adminListCareerApplicationsFn,
  adminHireApplicantFn,
  adminGrantCapabilityFn,
  getMyCapabilitiesFn,
  getStaffDashboardFn,
  submitPaymentVerificationFn,
  adminListPaymentVerificationsFn,
  adminResolvePaymentVerificationFn,
  getFeatureAutoPaymentFn,
} from "./career-staff-function";

export {
  getServiceVerificationRuleFn,
  getMyVerificationStatusFn,
  requestEmailVerificationFn,
  confirmEmailVerificationFn,
  adminSetUserVerifiedFn,
  canAccessServiceFn,
  listOnboardingIntentsFn,
  saveOnboardingIntentFn,
  getSupportStatusFn,
  submitContactMessageFn,
  adminListContactMessagesFn,
  adminReplyContactFn,
  adminSetSupportOnlineFn,
  getSeoHubFn,
  adminSaveSeoSettingsFn,
  adminSaveSeoPageOverrideFn,
  pingSitemapFn,
  adminLogCrawlIssueFn,
  adminSaveBacklinkNoteFn,
  adminSetVerificationRuleFn,
} from "./verification-seo-function";

export { getSiteAuthGatesFn, adminSetAuthGatesFn, listFixturesFn, listOpenMarketsFn, adminSaveFixtureFn, adminCreateMarketFn, placePredictionBetFn, settleMarketFn, syncFixturesFromApiFn, listSavingsProductsFn, buySharesFn, adminSaveSavingsProductFn, listMyThreadsFn, logSiteErrorFn, adminListSiteErrorsFn, adminResolveSiteErrorFn, SITE_DEFAULT_URL } from "./pools-messaging-ops-function";

export {
  socialCommentReplyFn,
  listSocialCommentsTreeFn,
  reactRoomMessageFn,
  replyRoomMessageFn,
  pollLivescoresAndSettleFn,
  adminListEditableFilesFn,
  adminReadCodeFileFn,
  adminSaveCodeFileFn,
  adminSaveCodeDraftFn,
  adminListCodeDraftsFn,
  adminLoadCodeDraftFn,
  adminApplyCodeDraftFn,
  adminDiscardCodeDraftFn,
  adminListCodeBackupsFn,
  adminPreviewCodeBackupFn,
  adminRestoreCodeBackupFn,
} from "./feed-livescore-editor-function";


export {
  reportSystemErrorFn,
  adminGetErrorWithCodeFn,
  reportSqlErrorFn,
  adminListSqlErrorsFn,
  adminPreviewMigrationFn,
} from "./system-errors-function";

export { isSqlErrorMessage, locateSqlMigrationFile } from "./system-errors-utils";

export {
  searchUsersFn,
  adminGetUserDetailFn,
  adminListUsersByRoleFn,
  adminBanUserFn,
  adminResendPasswordResetFn,
  adminSendMessageFn,
  getSiteLocationFn,
  adminSaveSiteLocationFn,
} from "./user-admin-function";

export {
  getPaymentGatesFn,
  adminSetGlobalPaymentGatesFn,
  adminSetUserPaymentGatesFn,
  resolvePublishAttributionFn,
  adminSetDefaultPublishAsFn,
  listModerationRulesFn,
  adminSaveModerationRuleFn,
  adminSetUgcVerificationFn,
  adminAddBlockedTermFn,
  submitForVerificationFn,
  adminListVerificationQueueFn,
  adminResolveVerificationFn,
} from "./payments-moderation-publish-function";


export {
  listRolePermissionsFn,
  setRolePermissionFn,
  setUserPermissionOverrideFn,
  assignStaffRoleFn,
  listDashboardFeaturesFn,
  setDashboardFeatureFn,
  recordShareEventFn,
  myReferralDashboardFn,
  trackReferralVisitFn,
  attributeReferralFn,
  listSeoLandingsFn,
  getSeoLandingFn,
  adminUpsertSeoLandingFn,
  growthAnalyticsFn,
  buildShareUrls,
} from "./growth-function";


export { intentSearchServicesFn } from "./spaces-function";



export {
  openFeedFn,
  peopleYouMayKnowFn,
  importContactsFn,
  createOpenPostFn,
  endLiveFn,
  liveNowFn,
  friendRequestOpenFn,
  listActivitiesFn,
  setContactsOptInFn,
} from "./open-feed-function";


export {
  startLiveSessionFn,
  endLiveSessionFn,
  joinLiveAsViewerFn,
  listLiveViewersFn,
  postLiveSignalFn,
  pollLiveSignalsFn,
  getLiveSessionFn,
  iceServersFn,
} from "./webrtc-live-function";

export {
  setLiveCommentsEnabledFn,
  muteLiveViewerFn,
  unmuteLiveViewerFn,
  blockLiveViewerFn,
  unblockLiveViewerFn,
  hideLiveCommentFn,
  listLiveModerationFn,
  getMyLivePointsFn,
  listLiveGiftsCatalogFn,
  sendLiveGiftFn,
  recentLiveGiftsFn,
  startLiveMatchFn,
  joinLiveMatchFn,
  endLiveMatchFn,
  getLiveMatchFn,
} from "./live-tiktok-function";

export {
  setMultiguestSettingsFn,
  requestMultiguestFn,
  acceptMultiguestFn,
  inviteMultiguestFn,
  acceptInviteMultiguestFn,
  declineMultiguestFn,
  kickMultiguestFn,
  leaveMultiguestFn,
  listMultiguestFn,
} from "./live-multiguest-function";

export {
  adminGetLiveRulesFn,
  adminSetLiveRulesFn,
  adminBanLiveHostFn,
  adminListLiveBannedFn,
  earnViewerLivePointsFn,
  redeemLivePointsFn,
  getLivePointsWalletFn,
} from "./live-admin-earn-function";

export {
  adminGetEarningsAdsFn,
  adminSetEarningsAdsFn,
  adminSetUserEarningsFn,
  getMyPaymentProfileFn,
  saveMyPaymentProfileFn,
  requestWithdrawFn,
  adminListWithdrawRequestsFn,
  adminProcessWithdrawFn,
} from "./admin-earnings-ads-function";





export {
  listAdPartnersFn,
  setAdsMasterEnabledFn,
  setAdPartnerEnabledFn,
  saveAdPartnerFn,
  assignAdPlacementPartnerFn,
  enableAdsWithPartnersFn,
} from "./ad-networks";

export {
  adminGetSiteAdsPolicyFn,
  adminSetSiteAdsPolicyFn,
  adminSetPageAdSelectionFn,
  adminAddAdPartnerFn,
  resolvePageAdFn,
} from "./ads-all-pages-function";

export {
  listLiveGiftsCatalogRichFn,
  startLiveGiftCheckoutFn,
  confirmLiveGiftOrderFn,
  getLiveGiftOrderStatusFn,
} from "./live-gift-pay-function";

export {
  adminGetFeeTaxPolicyFn,
  adminSetFeeTaxPolicyFn,
  adminPlatformRevenueSummaryFn,
  adminListPlatformDestinationsFn,
  adminSavePlatformDestinationFn,
  adminSetPlatformDepositSettingsFn,
  adminWithdrawPlatformRevenueFn,
  adminListPlatformWithdrawalsFn,
} from "./platform-fee-tax-function";

export {
  hopeSettingsFn,
  hopeTermsFn,
  hopePolicyFn,
  listHopeStoriesFn,
  getHopeStoryFn,
  createHopeStoryFn,
  toggleHopeLikeFn,
  addHopeCommentFn,
  shareHopeStoryFn,
  recordHopeViewFn,
  reportHopeFn,
  pledgeHopeHelpFn,
  submitHopeVerificationFn,
  myHopeDashboardFn,
  adminSetHopeSettingsFn,
  adminReviewHopeStoryFn,
  adminReviewHopeVerificationFn,
  adminHopeBanUserFn,
  adminListHopeModerationFn,
  adminListHopeCommentsFn,
  adminModerateHopeCommentFn,
  reportHopeCommentFn,
  recordHopeReaderEventFn,
  hopeRetentionSummaryFn,
  myHopeRetentionFn,
} from "./hope-stories-function";

export {
  listFeaturedEmployersFn,
  listBrandingPacksFn,
  myEmployerBrandingFn,
  updateCompanyBrandingFn,
  purchaseBrandingPackFn,
  confirmBrandingPaymentFn,
  adminMarkBrandingPaidFn,
  adminSetBrandingEnabledFn,
  adminUpsertBrandingPackFn,
} from "./employer-branding-function";

export {
  tenderSettingsFn,
  listTenderPlansFn,
  listTendersFn,
  getTenderFn,
  createTenderFn,
  subscribeTenderPlanFn,
  confirmTenderSubscriptionFn,
  submitTenderBidFn,
  myTenderAccountFn,
  adminSetTenderSettingsFn,
} from "./tenders-function";

export {
  listInvoicePlansFn,
  subscribeInvoicePlanFn,
  createFreelancerInvoiceFn,
  myInvoicesFn,
  sendArticleTipFn,
  confirmArticleTipFn,
  setPaidDmSettingsFn,
  unlockPaidDmFn,
  canMessageUserFn,
  listVirtualGoodsFn,
  buyVirtualGoodFn,
  myInventoryFn,
  equipVirtualGoodFn,
  setGroupPricingFn,
  joinPaidGroupFn,
  adminSetMarketplaceFeeFn,
} from "./pro-monetization-function";

export {
  listPressPackagesFn,
  listPressReleasesFn,
  getPressReleaseFn,
  submitPressReleaseFn,
  confirmPressPaymentFn,
  adminReviewPressReleaseFn,
} from "./press-wire-function";

export {
  listPremiumNewsletterPlansFn,
  subscribeNewsletterTierFn,
  confirmNewsletterSubFn,
  myNewsletterSubsFn,
  listNewsletterIssuesFn,
  getNewsletterIssueFn,
  adminPublishNewsletterIssueFn,
} from "./newsletter-tiers-function";

export {
  marketSettingsFn,
  listMarketCategoriesFn,
  listMarketListingsFn,
  getMarketListingFn,
  submitMarketVerificationFn,
  updateSellerProfileFn,
  listSellerPlansFn,
  subscribeSellerPlanFn,
  createMarketListingFn,
  buyMarketListingFn,
  myMarketDashboardFn,
  listDealPackagesFn,
  listMarketDealsFn,
  createMarketDealFn,
  redeemMarketDealFn,
  adminReviewMarketVerificationFn,
  adminSetMarketSettingsFn,
} from "./market-function";

export {
  listProductSourcesFn,
  connectProductSourceFn,
  disconnectProductSourceFn,
  createManualProductFn,
  importCsvProductsFn,
  syncXmlFeedFn,
  syncStoreSourceFn,
  listProductsFn,
  recommendProductsForArticleFn,
  setArticleProductLinkFn,
  listArticleProductLinksFn,
  removeArticleProductLinkFn,
  applyAutoProductRecommendationsFn,
  trackProductClickFn,
  trackProductImpressionFn,
  productAnalyticsFn,
  listSyncRunsFn,
  listProductSyncPlansFn,
  myProductSyncBillingFn,
  subscribeProductSyncPlanFn,
  buyProductPlacementFn,
  adminSetProductSyncSettingsFn,
} from "./product-sync-function";

export {
  heartBridgeSettingsFn,
  listHeartBridgeFn,
  getHeartBridgeRequestFn,
  createHeartBridgeRequestFn,
  toggleHeartBridgeLikeFn,
  reactHeartBridgeFn,
  addHeartBridgeCommentFn,
  shareHeartBridgeFn,
  reportHeartBridgeFn,
  recordHeartBridgeUnlockFn,
  adminListHeartBridgeModerationFn,
  adminReviewHeartBridgeFn,
  adminSetHeartBridgeSettingsFn,
} from "./heartbridge-function";

export {
  siteActionSettingsFn,
  myVerificationStatusFn,
  submitVerificationRequestFn,
  markVerificationPaidFn,
  setMyAvatarStyleFn,
  adminReviewVerificationFn,
  adminListVerificationFn,
  adminSetSiteActionSettingsFn,
} from "./verification-function";

export {
  reactHeartBridgeCommentFn,
  listHeartBridgeProfilesFn,
  getHeartBridgeProfileFn,
  saveMyHeartBridgeProfileFn,
  likeHeartBridgeProfileFn,
  recordContactUnlockFn,
  myHeartBridgeDashboardFn,
  adminFeatureHeartBridgeStoryFn,
  adminApproveHeartBridgeProfileFn,
} from "./heartbridge-function";

export {
  submitSiteReportFn,
  adminListSiteReportsFn,
  adminActionSiteReportFn,
  adminResolveMonitorHitFn,
} from "./site-moderation-function";

export {
  serviceAccessSettingsFn,
  listCommunityReporterPostsFn,
  submitCommunityReportFn,
  myReporterDashboardFn,
  applyCommunityReporterFn,
  adminReviewReporterSubmissionFn,
  adminAssignPageManagerFn,
  adminListPageManagersFn,
  adminSetServiceAccessFn,
} from "./community-reporters-function";

export { replyOpenFeedCommentFn, listOpenFeedCommentsFn, reactOpenFeedEmojiFn, tagFriendsOnPostFn, friendRequestWithNotifyFn } from "./open-feed-engage-function";

export {
  withdrawalPolicyFn,
  listManualPaymentMethodsFn,
  submitManualPaymentProofFn,
  adminSaveManualPaymentMethodFn,
  adminSetWithdrawalPolicyFn,
  adminReviewManualProofFn,
} from "./manual-payments-function";

export {
  getSeoIntelligenceSettingsFn,
  saveSeoIntelligenceSettingsFn,
  syncGscFn,
  runPageSpeedFn,
  runInternalSeoAuditFn,
  listSeoDashboardFn,
  generateSeoRecommendationsFn,
} from "./seo-intelligence-function";

export {
  siteControlsPublicFn,
  siteControlsAdminFn,
  saveSiteControlsFn,
  notifyMaintenanceEmailFn,
  assertRegistrationAllowedFn,
  troubleshootSiteFn,
  DASHBOARD_KEYS,
} from "./site-controls-function";

export {
  saveBingSeoSettingsFn,
  syncBingWebmasterFn,
  recordGscDailyHistoryFn,
  listGscDailyHistoryFn,
  runScheduledSeoCrawlFn,
  listSeoFixQueueFn,
  updateSeoFixItemFn,
  saveCrawlScheduleFn,
  saveProgrammaticTemplateFn,
  generateProgrammaticPagesFn,
  getProgrammaticPageFn,
  listAffiliateOffersFn,
  saveAffiliateOfferFn,
  trackAffiliateClickFn,
  subscribeSeoEmailFn,
  sendSeoDigestFn,
  saveDigestSettingsFn,
  trendingSearchQueriesFn,
  listPaaForArticleFn,
  savePaaBlockFn,
  listLocalSeoPacksFn,
  orderLocalSeoPackFn,
  listSeoServicePackagesFn,
  orderSeoServicePackageFn,
  listPrPackagesFn,
  orderPrPackageFn,
  recordCwvSampleFn,
  listCwvHistoryFn,
  listLocalesFn,
  saveHreflangFn,
  hreflangForPathFn,
  generateInternalLinkSuggestionsFn,
  listInternalLinkSuggestionsFn,
  listDiscoverDeskFn,
  recordDiscoverStatFn,
  seoRevenueSuiteOverviewFn,
} from "./seo-revenue-suite-function";
// Content monitor functions are exposed through content-monitor-function.ts.

export {
  getMyAuthorProfileFn,
  updateMyAuthorProfileFn,
} from "./author-profile-function";
export { deleteStoryFn } from "./api-function";


export const adminSiteSnapshotFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const role = String((context as any).role || "");
    // loadDesk path already auth; allow admin/editor
    return adminSiteSnapshot();
  });

export const adminListPostsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; q?: string; limit?: number }) => d)
  .handler(async ({ data }) => adminListPosts(data || {}));

export { listVerifiedCompaniesFn, getVerifiedCompanyFn } from "./companies-public-function";

export {
  listCareerResourcesFn,
  adminSaveCareerResourceFn,
  adminDeleteCareerResourceFn,
} from "./career-resources-function";


export {
  entertainmentSettingsFn,
  listEntertainmentPostsFn,
  getEntertainmentPostFn,
  createEntertainmentPostFn,
  toggleEntertainmentLikeFn,
  addEntertainmentCommentFn,
  shareEntertainmentPostFn,
  saveEntertainmentPostFn,
  followEntertainmentCreatorFn,
  reportEntertainmentFn,
  myEntertainmentDashboardFn,
  listEntertainmentCompetitionsFn,
  adminCreateEntertainmentCompetitionFn,
  adminModerateEntertainmentPostFn,
  adminListEntertainmentPostsFn,
  adminListEntertainmentCreatorsFn,
  adminListEntertainmentEarningsFn,
  adminSetEntertainmentCreatorStatusFn,
  adminCreditEntertainmentEarningsFn,
  adminSaveEntertainmentSettingsFn,
} from "./entertainment-function";


export {
  getDistributionSettingsFn,
  adminSaveDistributionSettingsFn,
  resolvePlacementFeedFn,
  trackDistributionEventFn,
  adminUpsertDistributionAdFn,
  adminListDistributionAdsFn,
  listDistributionPlacementsFn,
  registerDistributionItemFn,
} from "./distribution-function";

export {
  getCrossRecommendationsFn,
  getDiscoverFeedFn,
  trackDiscoveryEventFn,
  getDiscoverySettingsFn,
  adminSaveDiscoverySettingsFn,
  getDiscoveryAnalyticsFn,
} from "./discovery-function";


export {
  listPublicCategoriesPageFn,
  getCategoryPageFn,
  getTagPageFn,
} from "./public-browse-function";

export {
  scanRevivalOpportunitiesFn,
  listRevivalActionsFn,
  transitionRevivalActionFn,
  intelligenceOverviewFn,
  getActiveRediscoveryItemsFn,
  trackRediscoveryEventFn,
  auditArticleMediaFn,
  listMediaAuditFn,
  generateSocialCaptionsFn,
} from "./content-intelligence-function";

export {
  getSocialCredentialsAdminFn,
  saveSocialCredentialsFn,
  getSocialCredentialsPublicFn,
  publishToSocialNetworkFn,
  listSocialPublishLogFn,
} from "./social-credentials-function";

export {
  seedEditorialSectionsFn,
  listEditorialSectionsFn,
  saveEditorialSectionFn,
  reorderEditorialSectionsFn,
  addEditorialSectionItemFn,
  removeEditorialSectionItemFn,
  listEditorialSectionItemsFn,
  getHomepageEditorialSectionsFn,
  getRelatedByEditorialLabelsFn,
  setArticleEditorialFlagsFn,
} from "./editorial-sections-function";


export {
  listMeDirectoryFn,
  getMePageDetailFn,
  adminListMeDirectoryFn,
  adminSaveMeLinkFn,
  seedMeDirectoryFn,
} from "./me-directory-function";


export {
  listHubCategoriesFn,
  adminSaveHubCategoryFn,
  adminDeleteHubCategoryFn,
  seedHubCategoriesFn,
} from "./hub-categories-function";


export {
  listPublicEventsFn,
  getPublicEventFn,
  myEventsHubFn,
  organizerSaveEventFn,
  adminModerateEventFn,
  adminListPendingEventsFn,
  registerForEventFn,
  getEventHubSettingsFn,
  adminSaveEventHubSettingsFn,
  getOrganizerProfileFn,
  confirmOrganizerActivationFn,
  saveOrganizerPayoutFn,
  saveTicketTypesFn,
  listTicketTypesFn,
  listOrganizerTicketsFn,
  listOrganizerLedgerFn,
  requestEventWithdrawalFn,
  listOrganizerWithdrawalsFn,
  
} from "./eventshub-function";
export { myDirectoryListingsFn } from "./directory-owner-function";


export {
  listRankingMethodsFn,
  getRankingWeightsFn,
  getRankingSettingsFn,
  saveRankingWeightsFn,
  saveRankingSettingsFn,
  rankContentFn,
  getRankingAnalyticsFn,
} from "./ranking-engine-function";


// ── Author Competitions (full module) ──
export {
  competitionsFn,
  publicCompetitionsFn,
  getCompetitionFn,
  createCompetitionFn,
  updateCompetitionFn,
  toggleCompetitionFn,
  setCompetitionStatusFn,
  startCompetitionEntryFn,
  enterCompetitionFn,
  competitionLeaderboardFn,
  judgeCompetitionFn,
  fileCompetitionDisputeFn,
  disqualifyCompetitionEntryFn,
} from "./competitions";


export const listPublishedSampleCvsFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./sample-cvs.server");
    const list = await mod.listPublishedSampleCvs(data?.category);
    const cats = await mod.listSampleCvCategories(true);
    return {
      categories: cats.length ? cats : mod.SAMPLE_CV_CATEGORIES,
      samples: list.map((sample) => ({
        ...sample,
        previewHtml: mod.renderSampleCvHtml(sample, true),
      })),
    };
  });

export const listManageSampleCvsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./sample-cvs.server");
    const uid = (context as any).userId;
    const samples = await mod.listAllSampleCvs(uid);
    const ctx = await mod.actorContext(uid);
    const cats = await mod.listSampleCvCategories(ctx.isAdmin ? false : true);
    return {
      categories: cats.length ? cats : mod.SAMPLE_CV_CATEGORIES,
      samples,
    };
  });

export const saveSampleCvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./sample-cvs.server");
    const sample = await mod.saveSampleCv((context as any).userId, data);
    return { ok: true as const, sample, message: "Sample CV saved." };
  });

export const deleteSampleCvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./sample-cvs.server");
    await mod.deleteSampleCv((context as any).userId, data.id);
    return { ok: true as const, message: "Deleted." };
  });

export const listSampleCvCategoriesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./sample-cvs.server");
    return mod.listSampleCvCategories(true);
  });

export const saveSampleCvCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; key: string; label: string; sortOrder?: number; active?: boolean }) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./sample-cvs.server");
    const categories = await mod.saveSampleCvCategory((context as any).userId, data);
    return { ok: true as const, categories };
  });

export const deleteSampleCvCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./sample-cvs.server");
    const categories = await mod.deleteSampleCvCategory((context as any).userId, data.id);
    return { ok: true as const, categories };
  });

// Re-exports used by desk and notification UI (server handlers live in their own modules).
export { analyticsFn, securityEventsFn } from "./desk-stats-functions";
export { markNotificationReadFn } from "./course-learning-function";
export { updateMyProfileFn } from "./profile-name-function";
export { addRewardPoolFundingFn } from "./reward-pool-function";
export { rewardPoolLedgerFn } from "./reward-pool-function";
export { rewardPolicyReportFn, allocateAdRevenueFn, clearRewardFlagFn } from "./reward-policy-function";
export { finPositionFn, finDepositFn, finRevenueFn, finAllocateFn, finTransferFn, finSaveSettingsFn } from "./fin-ledger-function";
export { finComplianceFn, finConfirmComplianceFn, finRevokeComplianceFn } from "./fin-ledger-function";
