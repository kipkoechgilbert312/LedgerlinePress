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
    return { ok: false, error: "That could not be saved. Try again." };
  }
}

export const getHome = createServerFn({ method: "GET" }).handler(() => fetchHome());

export const getStory = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data, context }) => {
    const userId =
      (context as any)?.userId ||
      (context as any)?.user?.id ||
      (context as any)?.session?.userId ||
      null;
    return fetchStory(data, await originOf(), userId);
  });

export const getSection = createServerFn({ method: "GET" })
  .validator((category: string) => category)
  .handler(({ data }) => fetchSection(data));

export const getWriter = createServerFn({ method: "GET" })
  .validator((handle: string) => handle)
  .handler(({ data }) => fetchWriter(data));

export const getSearch = createServerFn({ method: "GET" })
  .validator((query: string) => query)
  .handler(({ data }) => fetchSearch(data));

export const getPage = createServerFn({ method: "GET" })
  .validator((key: string) => key)
  .handler(({ data }) => fetchPage(data));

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
  .validator((input: { referralCode: string; inviteCode: string }) => ({
    referralCode: String(input?.referralCode ?? "").slice(0, 32),
    inviteCode: String(input?.inviteCode ?? "").slice(0, 32),
  }))
  .handler(({ context, data }) => ensureProfile(context.userId, data.referralCode, data.inviteCode));

export const loadDeskFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => loadDesk(context.userId));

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
import {
  listCompetitions, createCompetition, setCompetitionVisibility,
  enterCompetition, judgeCompetition,
} from "./competitions";
import { dailyReport, indexedArticles, recordVisit, adminSiteSnapshot, adminListPosts } from "./analytics";
import { logSecurityEvent, recentSecurityEvents } from "./security";
import { submitClaim, listClaims, searchClaimByCode, resolveClaim } from "./claims";

export const competitionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    // Authors see only visible ones; admins see all
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    const isAdmin = me[0] && ["admin","editor"].includes(String(me[0].role));
    return listCompetitions(!isAdmin);
  });

export const createCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    title: string; description: string; topic: string; rewardCents: number;
    maxWinners: number; startsAt?: string; endsAt?: string; visibleToAuthors: boolean;
  }) => input)
  .handler(({ context, data }) => guard(async () => {
    const id = await createCompetition(context.userId, data);
    return `Competition created (${id}).`;
  }));

export const toggleCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; visible: boolean }) => input)
  .handler(({ context, data }) => guard(async () => {
    await setCompetitionVisibility(data.id, data.visible);
    return data.visible ? "Visible to authors." : "Hidden from authors.";
  }));

export const enterCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { competitionId: string; articleId: string }) => input)
  .handler(({ context, data }) => guard(() => enterCompetition(context.userId, data.competitionId, data.articleId)));

export const analyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => ({ days: await dailyReport(14), indexed: await indexedArticles() }));

export const securityEventsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!me[0] || !["admin", "super_admin"].includes(String(me[0].role))) {
      throw new (await import("./store.server")).DeskError("Admins only.");
    }
    return recentSecurityEvents(50);
  });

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
  .validator((input: {
    articleId: string; visitorKey: string; dwellSeconds: number;
    jsEnabled: boolean; cookiesEnabled: boolean; adblockDetected: boolean;
    country?: string; recaptchaToken?: string;
  }) => input)
  .handler(async ({ data, request }) => {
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
      return await registerPaidView({
        ...data,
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
  listJobCategories, listJobCities, saveJobCategory, saveJobCity,
} from "./jobs";

export const jobsSearchFn = createServerFn({ method: "GET" })
  .validator((input: { q?: string; category?: string; city?: string; type?: string; tenantId?: string } = {}) => input)
  .handler(async ({ data }) => {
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
  .validator((input: { name: string; slug?: string }) => input)
  .handler(({ context, data }) => guard(async () => {
    const sql = await (await import("@/lib/db")).getSql();
    const me = await sql`select role from profiles where user_id = ${context.userId}`;
    if (!["admin", "super_admin"].includes(String(me[0]?.role))) throw new (await import("./store.server")).DeskError("Admins only.");
    return saveJobCategory(data.name, data.slug);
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
} from "./float";

export { submitReportFn, listReportsFn, resolveReportFn } from "./reports";

export {
  listServicesFn,
  listAllServicesFn,
  getServiceFn,
  saveServiceFn,
  createOrderFn,
  markOrderPaidFn,
  listOrdersFn,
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


export {
  myNotificationsFn,
  markNotificationReadFn,
  markAllNotificationsReadFn,
  myTopicsFn,
  setTopicFn,
  toggleFavoriteFn,
  sendMessageFn,
  listMessagesFn,
  manualAwardFn,
  notifySettingsPublicFn,
} from "./notifications";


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
  votePollFn,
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
  listOpenReportsFn,
  blockUserFn,
  listBlockedFn,
  startChatFn,
  listConversationsFn,
  sendMessageFn as sendSocialMessageFn,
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

export { bumpPostEngagement } from "./social-feed.server";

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
  adminSaveCourseFn,
} from "./revenue-features.server";

export {
  getCourseLearningFn,
  getExamAttemptFn,
  getCourseLearningPublicFn,
  getCourseNoteFn,
  markNoteCompleteFn,
  startExamFn,
  submitExamFn,
  issueCertificateFn,
  getCertificateFn,
  markCoursePaidFn,
  adminSaveCourseNoteFn,
  adminSaveExamFn,
  adminSaveExamQuestionFn,
  adminGenerateExamFromNotesFn,
  adminUpdateCourseLearningSettingsFn,
  adminSaveCertificateBrandingFn,
} from "./course-learning.server";

export {
  listMyNotificationsFn,
  examinerMarkAttemptFn,
  listPendingExamReviewsFn,
} from "./course-learning.server";

export {
  getPublisherBrandingFn,
  adminSavePublisherBrandingFn,
  getPageAdSettingsFn,
  adminSetPageAdsFn,
  adminListPageAdsFn,
} from "./branding-ads.server";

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
} from "./house-ads-stk.server";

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
} from "./predictions-ops.server";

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
} from "./career-staff.server";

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
} from "./verification-seo.server";

export {
  getSiteAuthGatesFn,
  adminSetAuthGatesFn,
  listFixturesFn,
  listOpenMarketsFn,
  adminSaveFixtureFn,
  adminCreateMarketFn,
  placePredictionBetFn,
  settleMarketFn,
  syncFixturesFromApiFn,
  listSavingsProductsFn,
  buySharesFn,
  adminSaveSavingsProductFn,
  listMyThreadsFn,
  sendMessageFn as sendPoolMessageFn,
  logSiteErrorFn,
  adminListSiteErrorsFn,
  adminResolveSiteErrorFn,
  SITE_DEFAULT_URL,
} from "./pools-messaging-ops.server";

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
} from "./feed-livescore-editor.server";


export {
  reportSystemErrorFn,
  adminGetErrorWithCodeFn,
  locateSourceFromStack,
  withErrorReport,
  reportSqlErrorFn,
  runSqlWithErrorReport,
  adminListSqlErrorsFn,
  adminPreviewMigrationFn,
  isSqlErrorMessage,
  locateSqlMigrationFile,
} from "./system-errors.server";

export {
  searchUsersFn,
  adminGetUserDetailFn,
  adminListUsersByRoleFn,
  adminBanUserFn,
  adminResendPasswordResetFn,
  adminSendMessageFn,
  getSiteLocationFn,
  adminSaveSiteLocationFn,
  buildSenderLabel,
} from "./user-admin.server";

export {
  getPaymentGatesFn,
  adminSetGlobalPaymentGatesFn,
  adminSetUserPaymentGatesFn,
  assertPaymentAllowed,
  resolvePublishAttributionFn,
  adminSetDefaultPublishAsFn,
  listModerationRulesFn,
  adminSaveModerationRuleFn,
  adminSetUgcVerificationFn,
  adminAddBlockedTermFn,
  scanContentForModeration,
  submitForVerificationFn,
  adminListVerificationQueueFn,
  adminResolveVerificationFn,
} from "./payments-moderation-publish.server";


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
  hasPermission,
  requirePermission,
  buildShareUrls,
} from "./growth.server";


export { intentSearchServicesFn, parseServiceIntent } from "./spaces.server";
export { checkRateLimit, assertRateLimit } from "./rate-limit.server";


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
} from "./live-tiktok.server";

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
} from "./live-multiguest.server";

export {
  adminGetLiveRulesFn,
  adminSetLiveRulesFn,
  adminBanLiveHostFn,
  adminListLiveBannedFn,
  earnViewerLivePointsFn,
  redeemLivePointsFn,
  getLivePointsWalletFn,
  assertCanGoLive,
  getLiveHostRules,
} from "./live-admin-earn.server";

export {
  adminGetEarningsAdsFn,
  adminSetEarningsAdsFn,
  adminSetUserEarningsFn,
  getMyPaymentProfileFn,
  saveMyPaymentProfileFn,
  requestWithdrawFn,
  adminListWithdrawRequestsFn,
  adminProcessWithdrawFn,
  getEarningsWithdrawAdsSettings,
  adsAllowedFor,
} from "./admin-earnings-ads.server";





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
  getSiteAdsPolicy,
} from "./ads-all-pages.server";

export {
  listLiveGiftsCatalogRichFn,
  startLiveGiftCheckoutFn,
  confirmLiveGiftOrderFn,
  getLiveGiftOrderStatusFn,
} from "./live-gift-pay.server";

export {
  adminGetFeeTaxPolicyFn,
  adminSetFeeTaxPolicyFn,
  adminPlatformRevenueSummaryFn,
  getFeeTaxPolicy,
  splitGiftAmount,
  splitEarningsAmount,
  creditCreatorNet,
  creditWalletWithFee,
  recordPlatformTake,
  adminListPlatformDestinationsFn,
  adminSavePlatformDestinationFn,
  adminSetPlatformDepositSettingsFn,
  adminWithdrawPlatformRevenueFn,
  adminListPlatformWithdrawalsFn,
} from "./platform-fee-tax.server";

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
  reportHopeFn,
  pledgeHopeHelpFn,
  submitHopeVerificationFn,
  myHopeDashboardFn,
  adminSetHopeSettingsFn,
  adminReviewHopeStoryFn,
  adminReviewHopeVerificationFn,
  adminHopeBanUserFn,
  adminListHopeModerationFn,
} from "./hope-stories.server";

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
} from "./employer-branding.server";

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
} from "./tenders.server";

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
} from "./pro-monetization.server";

export {
  listPressPackagesFn,
  listPressReleasesFn,
  getPressReleaseFn,
  submitPressReleaseFn,
  confirmPressPaymentFn,
  adminReviewPressReleaseFn,
} from "./press-wire.server";

export {
  listPremiumNewsletterPlansFn,
  subscribeNewsletterTierFn,
  confirmNewsletterSubFn,
  myNewsletterSubsFn,
  listNewsletterIssuesFn,
  getNewsletterIssueFn,
  adminPublishNewsletterIssueFn,
} from "./newsletter-tiers.server";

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
} from "./market.server";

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
} from "./product-sync.server";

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
} from "./heartbridge.server";

export {
  siteActionSettingsFn,
  myVerificationStatusFn,
  submitVerificationRequestFn,
  markVerificationPaidFn,
  setMyAvatarStyleFn,
  adminReviewVerificationFn,
  adminListVerificationFn,
  adminSetSiteActionSettingsFn,
} from "./verification.server";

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
} from "./heartbridge.server";

export {
  submitSiteReportFn,
  adminListSiteReportsFn,
  adminActionSiteReportFn,
  adminResolveMonitorHitFn,
} from "./site-moderation.server";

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
} from "./community-reporters.server";

export {
  replyOpenFeedCommentFn,
  listOpenFeedCommentsFn,
  reactOpenFeedEmojiFn,
  tagFriendsOnPostFn,
  friendRequestWithNotifyFn,
} from "./open-feed-engage-function";

export {
  withdrawalPolicyFn,
  listManualPaymentMethodsFn,
  submitManualPaymentProofFn,
  adminSaveManualPaymentMethodFn,
  adminSetWithdrawalPolicyFn,
  adminReviewManualProofFn,
} from "./manual-payments.server";

export {
  getSeoIntelligenceSettingsFn,
  saveSeoIntelligenceSettingsFn,
  syncGscFn,
  runPageSpeedFn,
  runInternalSeoAuditFn,
  listSeoDashboardFn,
  generateSeoRecommendationsFn,
} from "./seo-intelligence.server";

export {
  siteControlsPublicFn,
  siteControlsAdminFn,
  saveSiteControlsFn,
  notifyMaintenanceEmailFn,
  assertRegistrationAllowedFn,
  troubleshootSiteFn,
  DASHBOARD_KEYS,
} from "./site-controls.server";

export * from "./seo-revenue-suite.server";
export * from "./content-monitor.server";

import { deleteStory as deleteStoryImpl } from "./store.server";
export const deleteStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }: any) => {
    const userId = context.userId || context.user?.id;
    await deleteStoryImpl(userId, data.id);
    return { ok: true, message: "Story deleted." };
  });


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
