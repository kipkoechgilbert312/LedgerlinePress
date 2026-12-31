import { FranchiseRates } from "@/components/franchise-rates";
import { FranchiseDeskPanel } from "@/components/franchise-desk-panel";
import { WebsiteSettingsPanel } from "@/components/website-settings-panel";
import { AdCampaignApprovalsPanel } from "@/components/ad-campaign-approvals-panel";
import { useFranchisePolicy } from "@/components/franchise-policy";
import { adminRead } from "@/lib/news/admin-read";
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { ContentIntelligencePanel } from "@/components/content-intelligence-panel"
import { SecurityLimitsPanel } from "@/components/security-limits-panel";
import { AdminProfilePanel } from "@/components/admin-profile-panel";
import { SocialCredentialsAdminPanel } from "@/components/social-credentials-admin-panel";
import { EditorialSectionsAdminPanel } from "@/components/editorial-sections-admin-panel";
import { RecipeKitchenAdminPanel } from "@/components/recipe-kitchen-admin-panel";
import { RankingEngineAdminPanel } from "@/components/ranking-engine-admin-panel";
import { AuthorCompetitionsAdminPanel } from "@/components/author-competitions-admin-panel";
import { SampleCvsAdminPanel } from "@/components/sample-cvs-admin-panel";
import { AdminActivityPanel } from "@/components/admin-activity-panel";
import { FinancePanel } from "@/components/finance-admin";
import {
  EventsHubAuditPanel,
  EventsHubEventsPanel,
  EventsHubPayoutsPanel,
  EventsHubPicksPanel,
  EventsHubReconciliationPanel,
} from "@/components/eventshub-desk-panels";
import { RewardPolicyPanel } from "@/components/reward-policy-admin";
import { useEffect, useState, type ReactNode } from "react";
import { AdminNavLayoutPanel } from "@/components/admin-nav-layout-panel";
import { AdminAccountPathwaysPanel } from "@/components/admin-account-pathways-panel";
import { AdminServiceEditor, AdminRevampSubmissions } from "@/components/admin-services-editor";
import { readDashCache, writeDashCache, dashCacheKey } from "@/lib/client/dashboard-cache";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { navigateToResolvedDashboard } from "@/lib/auth/resolve-dashboard";
import {
  applicationFn,
  applyFn,
  bioFn,
  ensureProfileFn,
  hideCommentFn,
  inviteFn,
  loadDeskFn,
  memberFn,
  pagesFn,
  paymentFn,
  payrollFn,
  promoteFn,
  ratesFn,
  replyFn,
  reviewFn,
  saveStoryFn,
  subscriberFn,
  adsFn,
} from "@/lib/news/api-functions";
import { categoryLabel, kindLabel, money, statusLabel } from "@/lib/news/format";
import { CATEGORIES, type DeskData, type DeskStory, type PersonRow, type Result } from "@/lib/news/types";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";
import { deskTabsForRole, STAFF_ROLES, CONTRIBUTOR_ROLE_IDS, isContributorRole } from "@/lib/news/staff";
import {
  listContributorsFn,
  saveContributorSettingsFn,
  myPublishRulesFn,
  myContentPerformanceFn,
} from "@/lib/news/specialists";
import {
  adminBreakingListFn,
  adminSaveBreakingFn,
  adminDeleteBreakingFn,
  adminPublishBreakingStoryFn,
  adminSavePollFn,
  publicPollsFn,
} from "@/lib/news/engagement-extra";
import { EMPTY_RECIPE, type RecipeData } from "@/lib/news/recipes";
import { isRecipeRole } from "@/lib/news/recipes";
import { DeskVarientPanel } from "@/components/desk-varient-panel";
import { AdminShell, AdminCard, AdminStatCards, groupsFromTabs } from "@/components/admin-shell";
import { areaClass, btnClass, btnLine, Field, inputClass, Notice } from "@/components/ui";
import { ImageUploadField } from "@/components/image-upload-field";
import { UpdateAvailableBanner } from "@/components/update-available-banner";
import { AdminErrorsAndCodePanel } from "@/components/admin-code-editor";
import { AdminUsersPanel } from "@/components/admin-users-panel";
import { SuperAdminPanel } from "@/components/super-admin-panel";
import { AdminPaymentsModerationPanel } from "@/components/admin-payments-moderation-panel";
import { DistributionAdminPanel } from "@/components/distribution-admin-panel";
import { EntertainmentAdminPanel } from "@/components/entertainment-admin-panel";
import { DiscoveryAdminPanel } from "@/components/discovery-admin-panel";
import { MarkdownEditor } from "@/components/markdown-editor";
import { ArticleEditor, SourcesEditor } from "@/components/article-editor";
import { PostFormatPicker, type PostFormatId } from "@/components/post-format-picker";
import { PostComposeSidebar, type ComposeSidebarValue } from "@/components/post-compose-sidebar";

const WRITER = ["Overview", "Stories", "Earnings", "Comments", "Payouts", "Referrals", "Notifications", "Messages", "Subscriptions", "My topics"];
const EDITOR_EXTRA = ["Graphics"];

/** Country-aware payout methods (admin gateways + user country). */
function PayoutMethodSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [methods, setMethods] = useState<{ code: string; name: string }[]>([]);
  const [country, setCountry] = useState("KE");
  const [busyCc, setBusyCc] = useState(false);

  async function loadFor(cc?: string) {
    try {
      const m = await import("@/lib/news/api-functions");
      if (cc) {
        try {
          await m.setMyCountryFn({ data: { country: cc } });
        } catch { /* */ }
      }
      const mine = await m.myPaymentMethodsFn();
      setCountry(String(mine.country || cc || "KE").toUpperCase().slice(0, 2) || "KE");
      if (mine.methods?.length) {
        setMethods(mine.methods.map((x: any) => ({ code: x.code, name: x.name })));
        return;
      }
    } catch { /* */ }
    try {
      const { withdrawalMethodsFn } = await import("@/lib/news/api-functions");
      const rows = await withdrawalMethodsFn();
      const enabled = (rows || [])
        .filter((m: { enabled?: boolean }) => m.enabled !== false)
        .map((m: { code: string; name: string }) => ({ code: m.code, name: m.name }));
      setMethods(
        enabled.length
          ? enabled
          : [
              { code: "mpesa", name: "M-Pesa" },
              { code: "bank", name: "Bank" },
              { code: "paypal", name: "PayPal" },
              { code: "usdt", name: "USDT" },
            ],
      );
    } catch {
      setMethods([
        { code: "mpesa", name: "M-Pesa" },
        { code: "bank", name: "Bank" },
        { code: "paypal", name: "PayPal" },
      ]);
    }
  }

  useEffect(() => {
    void loadFor();
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[9rem] flex-1 text-xs">
          <span className="mb-1 block font-semibold text-mute">Your country</span>
          <select
            className={inputClass}
            value={country}
            disabled={busyCc}
            onChange={(e) => {
              const cc = e.target.value;
              setBusyCc(true);
              void loadFor(cc).finally(() => setBusyCc(false));
            }}
          >
            {["KE", "TZ", "UG", "RW", "NG", "GH", "ZA", "US", "GB", "CA", "DE", "FR", "IN", "AE", "OTHER"].map((c) => (
              <option key={c} value={c}>
                {c === "OTHER" ? "Other / rest of world" : c}
              </option>
            ))}
          </select>
        </label>
        <p className="pb-2 text-xs text-mute">Methods available for your country.</p>
      </div>
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        {methods.map((m) => (
          <option key={m.code} value={m.code}>
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );
}


/** Instant desk shell so login never waits on network before the UI paints. */

/** Ensure every desk list field is an array so UI never crashes on partial/cache data. */
function normalizeDesk(raw: any): DeskData {
  const d = raw && typeof raw === "object" ? raw : {};
  const arr = (v: any) => (Array.isArray(v) ? v : []);
  return {
    ...d,
    blocked: Boolean(d.blocked),
    profile: d.profile || { role: "subscriber", displayName: "", handle: "", status: "active" },
    chrome: d.chrome || {},
    balance: Number(d.balance) || 0,
    earned: Number(d.earned) || 0,
    paid: Number(d.paid) || 0,
    breakdown: arr(d.breakdown),
    stories: arr(d.stories),
    ledger: arr(d.ledger),
    payouts: arr(d.payouts),
    threads: arr(d.threads),
    referrals: arr(d.referrals),
    referralEarned: Number(d.referralEarned) || 0,
    queue: arr(d.queue),
    people: arr(d.people),
    invites: arr(d.invites),
    moderation: arr(d.moderation),
    subscribers: arr(d.subscribers),
    payroll: arr(d.payroll),
    payables: arr(d.payables),
    messages: arr(d.messages),
    audit: arr(d.audit),
    pages: d.pages || {},
  } as DeskData;
}

function buildInstantDeskShell(user: { id: string; name?: string; displayName?: string; email?: string }): DeskData {
  const name =
    (user as any)?.name ||
    (user as any)?.displayName ||
    (user as any)?.email?.split?.("@")?.[0] ||
    "Editor";
  return {
    blocked: false,
    profile: {
      userId: user.id,
      displayName: name,
      handle: "",
      role: "author",
      status: "active",
      bio: "",
      payment: null,
      applicationStatus: "",
      applicationNote: "",
      categoryAllowlist: [],
      allowedEditors: ["markdown"],
      reviewMode: "queue",
    } as any,
    chrome: {
      siteName: "LedgerlinePress",
      tagline: "",
      categories: [
        { slug: "news", label: "News" },
        { slug: "business", label: "Business" },
        { slug: "sports", label: "Sports" },
      ],
      rates: { currency: "KES", post: 0, view: 0, like: 0, share: 0, comment: 0, referral: 0, payoutDay: 28, autoPayout: false, minPayout: 0 },
    } as any,
    balance: 0,
    earned: 0,
    paid: 0,
    breakdown: [],
    stories: [],
    ledger: [],
    payouts: [],
    threads: [],
    referrals: [],
    referralEarned: 0,
    queue: [],
    people: [],
    invites: [],
    moderation: [],
    subscribers: [],
    payroll: [],
    payables: [],
    messages: [],
    audit: [],
    pages: {
      siteName: "LedgerlinePress",
      tagline: "",
      contactEmail: "",
      contactPhone: "",
      contactAddress: "",
      about: "",
      guide: "",
      corrections: "",
      terms: "",
      privacy: "",
      logoUrl: "",
      showLogo: true,
      showSiteName: true,
      showTagline: true,
    },
  };
}

export function DeskApp() {
  const { user, isPending } = useCurrentUserState();
  const search = useRouterState({ select: (s) => s.location.searchStr });
  const [data, setData] = useState<DeskData | null>(null);
  const [deskRefreshing, setDeskRefreshing] = useState(false);
  const [tab, setTab] = useState("Overview");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("ll-desk-tab");
      if (saved) setTab(saved);
    } catch {
      /* */
    }
  }, []);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [founding, setFounding] = useState(false);
  const [failed, setFailed] = useState("");
  const franchisePolicy = useFranchisePolicy();

  // Switch tab when Edit from review queue (or other panels) requests it
  useEffect(() => {
    function onDeskTab(ev: Event) {
      const t = (ev as CustomEvent).detail?.tab;
      if (t && typeof t === "string") {
        setTab(t);
        try {
          sessionStorage.setItem("ll-desk-tab", t);
        } catch {
          /* */
        }
      }
    }
    window.addEventListener("ll-desk-tab", onDeskTab);
    return () => window.removeEventListener("ll-desk-tab", onDeskTab);
  }, []);

  // Once the signed-in user is known, paint the desk immediately with a local shell.
  // Never block the whole page on loadDeskFn.
  useEffect(() => {
    if (!user?.id) return;
    let cancel = false;
    const ref = sessionStorage.getItem("ll-ref") ?? "";
    const invite = sessionStorage.getItem("ll-invite") ?? "";

    // Synchronous shell so the first paint after login is already the desk UI
    const cachedForUser = readDashCache<DeskData>(dashCacheKey("desk", user.id));
    setData((prev) =>
      normalizeDesk(prev ?? (cachedForUser && (cachedForUser as any).profile ? cachedForUser : buildInstantDeskShell(user as any))),
    );

    void ensureProfileFn({ data: { referralCode: ref, inviteCode: invite } })
      .then((session) => {
        if (session?.founding || sessionStorage.getItem("ll-founding") === "1") {
          sessionStorage.setItem("ll-founding", "1");
          if (!cancel) setFounding(true);
        }
      })
      .catch(() => {});
    setDeskRefreshing(true);
    void loadDeskFn()
      .then((desk) => {
        if (cancel) return;
        const safe = normalizeDesk(desk);
        setData(safe);
        writeDashCache(dashCacheKey("desk", user.id), safe);
        setFailed("");
      })
      .catch((err: unknown) => {
        if (cancel) return;
        const msg = err instanceof Error ? err.message : "Could not open the desk.";
        if (/staff only|unauthori[sz]ed|forbidden|not staff|admins only/i.test(msg)) {
          void navigateToResolvedDashboard({ fallbackPath: "/my-dashboard", stayIfThere: true });
          return;
        }
        setFailed(msg);
      })
      .finally(() => {
        if (!cancel) setDeskRefreshing(false);
      });
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function act(promise: Promise<Result>) {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const result = await promise;
      if (!result) throw new Error("The server did not answer. Sign out, sign in and try again.");
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNote(result.message ?? "Saved.");
      {
        const desk = await loadDeskFn();
        const safe = normalizeDesk(desk);
                   setData(safe);
                   if (user?.id) writeDashCache(dashCacheKey("desk", user.id), safe);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  // Only redirect once session is known signed-out. Never block on network.
  if (!isPending && !user) return <RedirectToSignIn />;

  // Auth still resolving — brief minimal chrome only (no long "Opening workspace")
  if (isPending && !data) {
    return (
      <main className="min-h-screen bg-[#f7f5f2]">
        <header className="border-b border-line bg-white/80 px-4 py-4 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div>
              <p className="font-serif text-2xl font-semibold tracking-tight text-ink">
                LedgerlinePress
              </p>
              <p className="text-sm text-mute">Newsroom desk</p>
            </div>
          </div>
        </header>
      </main>
    );
  }

  // User known — always have a desk object (instant shell if network still loading)
  const desk: DeskData = normalizeDesk(data ?? (user ? buildInstantDeskShell(user as any) : {}));
  if (!desk) {
    if (failed) {
      return (
        <main className="min-h-screen bg-paper px-4 py-16">
          <h1 className="font-serif text-4xl">The desk did not open</h1>
          <p className="mt-3 max-w-lg text-mute">{failed}</p>
        </main>
      );
    }
    return null;
  }

  if (desk.blocked) {
    return (
      <main className="min-h-screen bg-paper px-4 py-16">
        <h1 className="font-serif text-4xl">This account is blocked</h1>
        <p className="mt-3 max-w-lg">You can still read the site. You cannot file, comment, or be paid.</p>
        <div className="mt-6">
          <UserButton showSignOut={false} />
        </div>
      </main>
    );
  }

  const authorsCanPostJobs = Boolean(
    (desk as any)?.settings?.authorsCanPostJobs ||
    (desk as any)?.chrome?.authorsCanPostJobs ||
    (desk as any)?.authorsCanPostJobs,
  );
  const tabs = deskTabsForRole(desk.profile.role, { authorsCanPostJobs });

  const navGroups = groupsFromTabs(tabs);
  // Staff always see franchises; authors see them only while the admin allows franchise stories.
  const isFranchiseStaff = ["admin", "super_admin", "editor"].includes(String(desk.profile.role || ""));
  if (isFranchiseStaff || (franchisePolicy.loaded && franchisePolicy.canCreate)) {
    navGroups.unshift({
      heading: "Editorial franchises",
      items: [{ id: "franchise-desk", label: isFranchiseStaff ? "Franchises and review" : "Write a franchise story", icon: "📚" }],
    });
  }
  if (["admin", "super_admin"].includes(String(desk.profile.role || ""))) {
    navGroups.unshift({ heading: "Website", items: [{ id: "site-copy", label: "Website settings", icon: "✏️" }] });
    navGroups.unshift({ heading: "Homepage", items: [{ id: "homepage-rules", label: "Section rules", icon: "🧭" }, { id: "homepage-preview", label: "Homepage persona preview", icon: "🏠" }] });
    navGroups.unshift({ heading: "EventsHub finance", items: [{ id: "eh-payouts", label: "Payouts and refunds", icon: "💸" }, { id: "eh-reconciliation", label: "Reconciliation", icon: "🧾" }, { id: "eh-audit", label: "Audit and notes", icon: "🗒️" }, { id: "eh-events", label: "Events management", icon: "🗂️" }, { id: "eh-picks", label: "Editor's picks", icon: "⭐" }] });
  }

  return (
    <AdminShell
      brand={desk.chrome?.siteName || "Ledgerline"}
      brandHref="/desk"
      userLabel={desk.profile.displayName || desk.profile.handle}
      userRole={desk.profile.role}
      groups={navGroups}
      activeId={tab}
      onNavigate={(id) => {
        if (id === "homepage-preview") {
          window.location.assign("/desk/homepage-preview");
          return;
        }
        if (id === "homepage-rules") {
          window.location.assign("/desk/homepage-rules");
          return;
        }
        setTab(id);
        try { sessionStorage.setItem("ll-desk-tab", id); } catch { /* */ }
        setError("");
        setNote("");
      }}
      topRight={
        <>
          <a
            href="/"
            className="hidden rounded-lg bg-[#f5f8fa] px-3 py-2 text-xs font-semibold text-[#7f1733] hover:bg-[#7f1733]/10 sm:inline-block"
          >
            View website
          </a>
          <UserButton showSignOut={false} />
        </>
      }
    >
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#181c32]">The desk</h1>
            <p className="text-sm text-[#7e8299]">
              {desk.profile.displayName} · @{desk.profile.handle}
              {deskRefreshing ? <span className="ml-2 text-xs text-mute">Updating…</span> : null}
            </p>
          </div>
        </div>
        {founding ? (
          <div className="flex flex-wrap items-start justify-between gap-3 border border-ink bg-card p-4">
            <p className="max-w-2xl text-sm">
              Welcome to <strong>{desk.chrome?.siteName || "LedgerlinePress"}</strong>. Configure rates, legal pages,
              and ads in Settings. Change the public site name anytime under <strong>Pages</strong> (Logo & name).
            </p>
            <button
              type="button"
              className={btnLine}
              onClick={() => {
                sessionStorage.removeItem("ll-founding");
                setFounding(false);
              }}
            >
              Dismiss
            </button>
          </div>
        ) : null}
        <p className="sr-only">{search}</p>
        {error || note ? (
          <div className="fixed inset-x-3 bottom-24 z-[60] mx-auto max-w-xl rounded-xl bg-white p-2 text-neutral-900 shadow-2xl" role="alert">
            <Notice error={error} note={note} />
          </div>
        ) : null}
        <UpdateAvailableBanner />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-mute">
          Signed in as{" "}
          <strong className="text-ink">
            {desk.profile.role === "super_admin"
              ? "LedgerlinePress super admin"
              : desk.profile.role === "admin"
                ? "LedgerlinePress admin"
                : desk.profile.role.replace(/_/g, " ")}
          </strong>
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          {["admin", "super_admin"].includes(desk.profile.role) ? (
            <a href="/author/dashboard" className="font-semibold text-claret hover:underline">
              Preview author dashboard
            </a>
          ) : null}
          <a href="/" className="font-semibold text-claret hover:underline">
            View website
          </a>
        </div>
      </div>
        {tab === "Overview" ? <><div className="mb-6 space-y-4">{["admin","super_admin","editor"].includes(String(desk.profile.role||"")) ? <AdminOverviewStats /> : null}{!["admin","super_admin","editor"].includes(String(desk.profile.role||"")) ? <ContentMonitorPanel title="Your content engagement" /> : null}</div><Overview data={desk} busy={busy} act={act} /></> : null}
        {tab === "Stories" ? <Stories data={desk} busy={busy} act={act} /> : null}
        {tab === "Jobs" ? <JobsDesk /> : null}
        {tab === "Earnings" ? <Earnings data={desk} /> : null}
        {tab === "Comments" ? <Comments data={desk} busy={busy} act={act} /> : null}
        {tab === "Payouts" ? <Payouts data={desk} busy={busy} act={act} /> : null}
        {tab === "Referrals" ? <Referrals data={desk} /> : null}
        {tab === "Notifications" ? <NotificationsTab /> : null}
        {tab === "Graphics" ? <GraphicsTab data={desk} /> : null}
        {tab === "Messages" ? <MessagesTab /> : null}
        {tab === "Subscriptions" ? <SubscriptionsTab /> : null}
        {tab === "My topics" ? <MyTopicsTab /> : null}
        {tab === "Queue" ? <Queue data={desk} busy={busy} act={act} /> : null}
        {tab === "People" ? <People data={desk} busy={busy} act={act} /> : null}
        {tab === "Employers" ? <EmployersAdmin data={desk} busy={busy} act={act} /> : null}
        {tab === "Contributors" ? <ContributorsAdmin /> : null}
        {tab === "Breaking" ? <BreakingAdmin /> : null}
        {tab === "Polls" ? <PollsAdmin /> : null}
        {tab === "Magazine" ? <DeskVarientPanel /> : null}
        {tab === "Performance" ? <PerformanceTab /> : null}
        {tab === "Staff" ? <><StaffAdminTab /><div className="mt-10"><AdminUsersPanel /></div></> : null}
        {tab === "Support" ? <SupportDeskTab role={desk.profile.role} /> : null}
        {tab === "Rates" ? (
          <>
            <Rates data={desk} busy={busy} act={act} />
            <FranchiseRates />
          </>
        ) : null}
        {tab === "Pages" ? <Pages data={desk} busy={busy} act={act} /> : null}
        {tab === "Advertising" ? <Advertising data={desk} busy={busy} act={act} /> : null}
        {tab === "Campaign approvals" ? <AdCampaignApprovalsPanel /> : null}
        {tab === "Payroll" ? <Payroll data={desk} busy={busy} act={act} /> : null}
        {tab === "Competitions" ? <CompetitionsTab data={desk} busy={busy} act={act} /> : null}
        {tab === "CMS" ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#eff2f5] bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold text-[#181c32]">CMS &amp; Me pages</h2>
              <p className="mt-1 text-sm text-[#7e8299]">
                Edit public website pages and the Me directory sections (Community, Products, Hubs, Join, Company, Legal).
              </p>
            </div>
            <CmsPagesPanel />
            <MeDirectoryCmsPanel />
            <HubCategoriesCmsPanel />
            <EventsModerationPanel />
            <EventHubSettingsPanel />
          </div>
        ) : null}
        {tab === "Entertainment" ? <EntertainmentAdminPanel /> : null}
        {tab === "Discovery" ? <DiscoveryAdminPanel /> : null}
        {tab === "Intelligence" ? <ContentIntelligencePanel /> : null}
        {tab === "Editorial" ? <EditorialSectionsAdminPanel /> : null}
        {tab === "Recipes kitchen" ? <RecipeKitchenAdminPanel /> : null}
        {tab === "Ranking" ? <RankingEngineAdminPanel /> : null}
        {tab === "Social networks" ? <SocialCredentialsAdminPanel /> : null}
        {tab === "Analytics" ? <AnalyticsTab /> : null}
        {tab === "Float" ? <FloatTab /> : null}
        {tab === "Sample CVs" ? <SampleCvsAdminPanel /> : null}
        {tab === "Activity" ? <AdminActivityPanel /> : null}
        {tab === "Finance" ? <FinancePanel /> : null}
        {tab === "Services" ? <ServicesAdminTab /> : null}
        {tab === "Claims" ? <ClaimsTab busy={busy} act={act} /> : null}
        {tab === "Profile" ? <AdminProfilePanel displayName={desk.profile.displayName} handle={desk.profile.handle} /> : null}
        {tab === "Security" ? <Security data={desk} /> : null}
        {tab === "Super admin" && desk.profile.role === "super_admin" ? <SuperAdminPanel /> : null}
        {tab === "Affiliates" ? <AffiliatesTab /> : null}
        {tab === "Social" ? <SocialLinksTab /> : null}
        {tab === "Wealth / Savings" || tab === "Savings" || tab === "Wealth" ? <SavingsAdminTab /> : null}
        {tab === "Setup" ? <OneClickSetupTab /> : null}
        {tab === "Typography" ? <TypographyTab /> : null}
        {tab === "Settings" ? <SiteSettingsTab /> : null}
        {tab === "Reader earn" ? (["admin","super_admin"].includes(desk.profile.role) ? <ReaderEarnAdminTab /> : <ReaderEarnUserPanel />) : null}
        {tab === "Community" ? <CommunityAdminTab /> : null}
        {tab === "System" ? <SystemTab /> : null}
        {tab === "franchise-desk" ? <FranchiseDeskPanel /> : null}
        {tab === "site-copy" ? <WebsiteSettingsPanel /> : null}
        {tab === "eh-payouts" ? <EventsHubPayoutsPanel /> : null}
        {tab === "eh-reconciliation" ? <EventsHubReconciliationPanel /> : null}
        {tab === "eh-audit" ? <EventsHubAuditPanel /> : null}
        {tab === "eh-events" ? <EventsHubEventsPanel /> : null}
        {tab === "eh-picks" ? <EventsHubPicksPanel /> : null}
      </div>
    </AdminShell>
  );
}


function AdminOverviewStats() {
  const [snap, setSnap] = useState<any>(null);
  useEffect(() => {
    void import("@/lib/news/api-functions")
      .then(({ adminSiteSnapshotFn }) => adminSiteSnapshotFn())
      .then(setSnap)
      .catch(() => {});
  }, []);
  if (!snap) {
    return (
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="h-20 rounded-xl border border-line bg-card" />
        <div className="h-20 rounded-xl border border-line bg-card" />
        <div className="h-20 rounded-xl border border-line bg-card" />
        <div className="h-20 rounded-xl border border-line bg-card" />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Users", snap.usersTotal],
          ["Published", snap.postsPublished],
          ["Pending", snap.postsPending],
          ["Visits 7d", snap.visits7d],
        ].map(([l, v]) => (
          <div key={String(l)} className="rounded-xl border border-line bg-card p-4">
            <p className="text-xs uppercase text-mute">{l}</p>
            <p className="font-serif text-2xl">{Number(v || 0).toLocaleString()}</p>
          </div>
        ))}
      </div>
      {snap.topCountries?.length ? (
        <p className="text-xs text-mute">
          Top locations:{" "}
          {snap.topCountries
            .slice(0, 5)
            .map((c: any) => `${c.country} (${c.count})`)
            .join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

function Overview({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [pitch, setPitch] = useState(data.profile.applicationNote);
  const [bio, setBio] = useState(data.profile.bio);
  const currency = (data.chrome?.rates?.currency || "KES");
  if (data.profile.role === "subscriber") {
    return (
      <section className="max-w-2xl space-y-4">
        <h2 className="font-serif text-3xl">Apply to write</h2>
        <p className="text-sm text-mute">
          Tell the desk what you report on and where. An editor or admin approves the account before you can file.
        </p>
        {data.profile.applicationStatus === "pending" ? (
          <p className="font-semibold">Your application is with the desk.</p>
        ) : null}
        {data.profile.applicationStatus === "declined" ? (
          <p className="text-sm">The last application was declined. You can send another.</p>
        ) : null}
        <Field label="Pitch">
          <textarea className={areaClass} value={pitch} onChange={(e) => setPitch(e.target.value)} />
        </Field>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void act(applyFn({ data: pitch }))}>
          Send application
        </button>
      </section>
    );
  }
  const chart = data.stories
    .filter((story) => story.status === "approved")
    .slice(0, 6)
    .map((story) => ({
      name: (story.title || 'Untitled').length > 18 ? `${(story.title || 'Untitled').slice(0, 18)}…` : (story.title || 'Untitled'),
      views: story.views,
    }));
  return (
    <section className="space-y-6">
      <AdminStatCards
        items={[
          { label: "Balance due", value: money(data.balance, currency), icon: "💰", tone: "primary" },
          { label: "Earned", value: money(data.earned, currency), icon: "📈", tone: "success" },
          { label: "Paid out", value: money(data.paid, currency), icon: "↗", tone: "info" },
          {
            label: "Approved stories",
            value: String((data.stories || []).filter((s) => s.status === "approved").length),
            icon: "✎",
            tone: "warning",
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-card p-4">
          <h2 className="font-serif text-2xl">Reads on your stories</h2>
          {chart.length === 0 ? (
            <p className="mt-4 text-sm text-mute">Approved stories will show their reads here.</p>
          ) : (
            <ChartBars rows={chart} />
          )}
        </div>
        <div className="space-y-3">
          <h2 className="font-serif text-2xl">Correspondent bio</h2>
          <p className="text-sm text-mute">This is the public line on your writer page. Plain text only.</p>
          <textarea className={areaClass} value={bio} onChange={(e) => setBio(e.target.value)} />
          <button type="button" className={btnClass} disabled={busy} onClick={() => void act(bioFn({ data: bio }))}>
            Save bio
          </button>
        </div>
      </div>
    </section>
  );
}

function ChartBars({ rows }: { rows: { name: string; views: number }[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="mt-4 h-56 bg-paper" />;
  return (
    <div className="mt-4 h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
          <XAxis dataKey="name" tick={{ fill: "var(--color-mute)", fontSize: 11 }} interval={0} angle={-20} height={50} />
          <YAxis tick={{ fill: "var(--color-mute)", fontSize: 11 }} width={32} />
          <Tooltip cursor={{ fill: "var(--color-line)" }} />
          <Bar dataKey="views" fill="var(--color-claret)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}


function AdminPostsPanel() {
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(true);

  async function load() {
    setBusy(true);
    setMsg("");
    try {
      const { adminListPostsFn } = await import("@/lib/news/api-functions");
      const list = await adminListPostsFn({ data: { status, q, limit: 25 } });
      setRows(list || []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load posts");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (open) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, open]);

  const statusTone = (s: string) => {
    const v = String(s || "").toLowerCase();
    if (v === "published" || v === "approved" || v === "live") return "bg-emerald-50 text-emerald-800 border-emerald-100";
    if (v === "pending") return "bg-amber-50 text-amber-900 border-amber-100";
    if (v === "revision") return "bg-sky-50 text-sky-900 border-sky-100";
    if (v === "draft") return "bg-slate-50 text-slate-700 border-slate-100";
    if (v === "rejected") return "bg-red-50 text-red-800 border-red-100";
    return "bg-paper text-mute border-line";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-paper/90 to-card px-5 py-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-claret">Story library</p>
          <h3 className="font-serif text-xl tracking-tight text-ink">Manage stories</h3>
          <p className="mt-0.5 text-xs text-mute">
            Filter by status, search authors or titles, open any piece for editing.
          </p>
        </div>
        <button type="button" className={btnLine + " text-sm"} onClick={() => setOpen((v) => !v)}>
          {open ? "Collapse" : "Expand library"}
        </button>
      </div>
      {open ? (
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-1.5">
            {[
              ["pending", "Pending"],
              ["revision", "Revision"],
              ["published", "Published"],
              ["draft", "Drafts"],
              ["rejected", "Rejected"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={
                  (status === id
                    ? "border-claret bg-claret text-white"
                    : "border-line bg-card text-ink hover:bg-paper") +
                  " rounded-full border px-3 py-1.5 text-xs font-semibold transition"
                }
                onClick={() => setStatus(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              className={inputClass + " max-w-lg flex-1"}
              placeholder="Search by title or author…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void load();
              }}
            />
            <button type="button" className={btnClass + " text-sm"} disabled={busy} onClick={() => void load()}>
              {busy ? "Searching…" : "Search"}
            </button>
          </div>
          {msg ? <p className="text-sm text-amber-800">{msg}</p> : null}
          <div className="overflow-hidden rounded-xl border border-line">
            <div className="hidden grid-cols-[1fr_100px_120px_140px] gap-2 border-b border-line bg-paper/80 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-mute sm:grid">
              <span>Story</span>
              <span>Status</span>
              <span>Category</span>
              <span className="text-right">Actions</span>
            </div>
            <ul className="max-h-80 divide-y divide-line overflow-y-auto text-sm">
              {rows.length === 0 ? (
                <li className="px-4 py-8 text-center text-mute">{busy ? "Loading stories…" : "No posts match this filter."}</li>
              ) : (
                rows.map((r) => (
                  <li
                    key={r.id}
                    className="grid grid-cols-1 items-center gap-2 px-3 py-3 transition hover:bg-paper/50 sm:grid-cols-[1fr_100px_120px_140px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{r.title || "Untitled"}</p>
                      <p className="truncate text-xs text-mute">{r.authorName || r.authorHandle || "—"}</p>
                    </div>
                    <div>
                      <span className={"inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide " + statusTone(r.status)}>
                        {r.status || "—"}
                      </span>
                    </div>
                    <p className="text-xs text-mute">{r.category || "—"}</p>
                    <div className="flex flex-wrap justify-start gap-1 sm:justify-end">
                      {r.slug ? (
                        <a className={btnLine + " text-xs"} href={`/story/${r.slug}`} target="_blank" rel="noreferrer">
                          View
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className={btnClass + " text-xs"}
                        onClick={(ev) => {
                          ev.preventDefault();
                          ev.stopPropagation();
                          try {
                            sessionStorage.setItem("ll-edit-story-id", String(r.id));
                            sessionStorage.setItem("ll-desk-tab", "Stories");
                          } catch { /* */ }
                          window.dispatchEvent(new CustomEvent("ll-edit-story", { detail: { id: r.id } }));
                          window.dispatchEvent(new CustomEvent("ll-desk-tab", { detail: { tab: "Stories" } }));
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}


function defaultStoryCategory(data: DeskData): string {
  const cats = ((data?.chrome?.categories?.length ? data.chrome.categories : DEFAULT_CATEGORIES) || [])
    .filter((c) => String(c.slug || "").toLowerCase() !== "jobs");
  const allow = (data.profile?.categoryAllowlist || []).map((s) => String(s).toLowerCase());
  const pool = allow.length ? cats.filter((c) => allow.includes(String(c.slug).toLowerCase())) : cats;
  return (pool[0] || cats[0] || { slug: "politics" }).slug;
}

function emptyStoryDraft(data: DeskData) {
  return {
    id: "",
    title: "",
    dek: "",
    body: "",
    category: isRecipeRole(data.profile.role) ? "food" : defaultStoryCategory(data),
    photos: [] as string[],
    videoUrl: "",
    seoTitle: "",
    seoDescription: "",
    isPremium: false,
    scheduledAt: "",
    tags: "",
    sources: [] as { label: string; url: string }[],
    editorType: "markdown",
    avatarUrl: "",
    postFormat: isRecipeRole(data.profile.role) ? "recipe" : "article",
    recipe: { ...EMPTY_RECIPE } as RecipeData,
  };
}

function Stories({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const maxPhotos = (data as any).chrome?.maxPhotos ?? (['admin','super_admin','editor'].includes(String(data.profile.role||'')) ? 24 : 12);
  const allowVideos = Boolean((data as any).chrome?.allowVideos ?? true);
  const [imgOpts, setImgOpts] = useState({ allowImageUrls: true, allowImageUploads: true, maxUploadMb: 4, s3Configured: false });
  useEffect(() => {
    void (async () => {
      try {
        const { imageUploadSettingsFn } = await import("@/lib/news/api-functions");
        const s = await imageUploadSettingsFn();
        setImgOpts({
          allowImageUrls: s.allowImageUrls !== false,
          allowImageUploads: s.allowImageUploads !== false,
          maxUploadMb: s.maxUploadMb || 4,
          s3Configured: Boolean((s as any).s3Configured),
        });
      } catch { /* defaults */ }
    })();
  }, []);
  const isChef = isRecipeRole(data.profile.role) || data.profile.role === "admin";
  const [recipesOn, setRecipesOn] = useState(true);
  useEffect(() => {
    void import("@/lib/news/seo-public")
      .then(({ publicSeoFn }) => publicSeoFn())
      .then((s) => setRecipesOn(s.recipesEnabled !== false))
      .catch(() => setRecipesOn(true));
  }, []);
  const [draft, setDraft] = useState({
    id: "",
    title: "",
    dek: "",
    body: "",
    category: isRecipeRole(data.profile.role) ? "food" : defaultStoryCategory(data),
    photos: [] as string[],
    videoUrl: "",
    seoTitle: "",
    seoDescription: "",
    isPremium: false,
    scheduledAt: "",
    tags: "", sources: [] as { label: string; url: string }[], editorType: "markdown",
    avatarUrl: "",
    postFormat: isRecipeRole(data.profile.role) ? "recipe" : "article",
    recipe: { ...EMPTY_RECIPE } as RecipeData,
  });
  const deskCanRevise = ["admin", "super_admin", "editor"].includes(String(data.profile.role || ""));
  // Authors: submitted (pending) or published cannot be revised here — only drafts / revision requests.
  // Admin & editors may revise any story from this panel.
  const locked =
    Boolean(draft.id) &&
    !deskCanRevise &&
    data.stories.some(
      (s) => s.id === draft.id && (s.status === "pending" || s.status === "approved"),
    );
  const [showPreview, setShowPreview] = useState(false);
  const [autoNote, setAutoNote] = useState("");
  const autosaveKey =
    "ll_story_autosave_" + String((data.profile as any)?.userId || data.profile?.handle || "me");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(autosaveKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && (parsed.title || parsed.body || (parsed.photos || []).length)) {
        setDraft((d) => ({ ...d, ...parsed, id: "" }));
        setAutoNote("Restored unsaved work from this device.");
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (locked) return;
    if (!draft.title.trim() && !draft.body.trim() && !(draft.photos || []).length) return;
    const tmr = window.setTimeout(() => {
      try {
        const { id: _omit, ...rest } = draft as any;
        localStorage.setItem(autosaveKey, JSON.stringify({ ...rest, savedAt: Date.now() }));
        setAutoNote("Autosaved on this device");
      } catch {
        /* ignore */
      }
    }, 1500);
    return () => window.clearTimeout(tmr);
  }, [
    draft.title,
    draft.dek,
    draft.body,
    draft.category,
    draft.photos,
    draft.postFormat,
    locked,
    autosaveKey,
  ]);

  // Wire Edit buttons (from Stories list + Admin review queue) so they open the composer.
  useEffect(() => {
    function applyStoryToDraft(story: any) {
      if (!story) return;
      setDraft({
        id: String(story.id || ""),
        title: story.title || "",
        dek: story.dek || story.summary || "",
        body: story.body || story.content || "",
        category: story.category || defaultStoryCategory(data),
        photos: Array.isArray(story.photos)
          ? story.photos
          : story.imageUrl
            ? [story.imageUrl]
            : story.heroUrl
              ? [story.heroUrl]
              : [],
        videoUrl: story.videoUrl || "",
        seoTitle: story.seoTitle || "",
        seoDescription: story.seoDescription || "",
        isPremium: Boolean(story.isPremium || story.premium),
        scheduledAt: story.scheduledAt || "",
        tags: Array.isArray(story.tags) ? story.tags.join(", ") : story.tags || "",
        sources: Array.isArray(story.sources) ? story.sources : [],
        editorType: story.editorType || "markdown",
        avatarUrl: story.avatarUrl || story.authorAvatar || "",
        postFormat: story.postFormat || (story.recipe ? "recipe" : "article"),
        recipe: story.recipe ? { ...EMPTY_RECIPE, ...story.recipe } : { ...EMPTY_RECIPE },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function loadAndEdit(id: string) {
      if (!id) return;
      const local = (data.stories || []).find((s: any) => String(s.id) === String(id));
      if (local && (local.body || local.title)) {
        applyStoryToDraft(local);
        return;
      }
      try {
        const mod = await import("@/lib/news/api-functions");
        const fn =
          (mod as any).getStoryForEditFn ||
          (mod as any).adminGetPostFn ||
          (mod as any).getStoryFn ||
          (mod as any).storyForEditFn;
        if (typeof fn === "function") {
          const full = await fn({ data: { id } });
          if (full) {
            applyStoryToDraft(full);
            return;
          }
        }
      } catch {
        /* ignore missing fn */
      }
      setDraft((d) => ({ ...d, id: String(id) }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function onEditStory(ev: Event) {
      const detail = (ev as CustomEvent).detail || {};
      const id = String(detail.id || sessionStorage.getItem("ll-edit-story-id") || "");
      if (id) void loadAndEdit(id);
    }

    window.addEventListener("ll-edit-story", onEditStory);

    try {
      const pending = sessionStorage.getItem("ll-edit-story-id");
      if (pending) {
        sessionStorage.removeItem("ll-edit-story-id");
        void loadAndEdit(pending);
      }
    } catch {
      /* */
    }

    return () => {
      window.removeEventListener("ll-edit-story", onEditStory);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.stories]);

  const isStaff = ["admin", "super_admin", "editor"].includes(String(data.profile.role || ""));
  return (
    <section className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Content desk</p>
        <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Stories</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Write and schedule stories, manage the library, and jump into any post for revision. Staff can open the full review library below.
        </p>
      </div>
      {isStaff ? <AdminPostsPanel /> : null}
      <form
        className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (locked) return;
          const submit = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "review";
          const payload = {
            id: draft.id || "",
            title: draft.title,
            dek: draft.dek,
            body: draft.body,
            category: draft.category || defaultStoryCategory(data),
            submit,
            photos: draft.photos,
            videoUrl: draft.videoUrl,
            seoTitle: deskCanRevise ? draft.seoTitle : "",
            seoDescription: deskCanRevise ? draft.seoDescription : "",
            sources: draft.sources,
            editorType: draft.editorType,
            tags: deskCanRevise ? draft.tags : "",
            isPremium: deskCanRevise ? draft.isPremium : false,
            postFormat: draft.postFormat || "article",
            recipe: draft.recipe,
            scheduledAt: deskCanRevise ? draft.scheduledAt : "",
          };
          void (async () => {
            try {
              const result = await saveStoryFn({ data: payload as any });
              if (!result || (result as any).ok === false) {
                const err = (result as any)?.error || "Could not save. Please try again.";
                await act(Promise.resolve({ ok: false as const, error: err }));
                return;
              }
              await act(Promise.resolve({ ok: true as const, message: (result as any).message || (submit ? "Sent to the editor." : "Draft saved.") }));
              try {
                localStorage.removeItem(autosaveKey);
              } catch { /* */ }
              setDraft(emptyStoryDraft(data));
              setShowPreview(false);
              setAutoNote("");
            } catch (e) {
              await act(Promise.resolve({ ok: false as const, error: e instanceof Error ? e.message : "Could not save. Please try again." }));
            }
          })();
        }}
      >
        <h2 className="font-serif text-3xl tracking-tight">
          {draft.id ? (locked ? "View story" : "Edit story") : "New story"}
        </h2>
        <p className="mt-1 text-sm text-mute">
          Add a headline, short summary, section, and story body. Attach images from your phone or computer. Save a draft anytime, or send to the editor when ready.
        </p>
        {locked ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            This filing is under review or already published. Authors cannot revise it here. An editor can send it back for revision if changes are needed.
          </div>
        ) : null}
        {deskCanRevise ? (
          <p className="text-xs text-mute">Desk role: you may revise and re-submit stories from this form, including items in the review queue.</p>
        ) : null}
        <Field label="Headline">
          <input
            className={inputClass}
            value={draft.title}
            disabled={locked || busy}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </Field>
        <Field label="Dek (short summary)">
          <textarea
            className={areaClass}
            value={draft.dek}
            disabled={locked || busy}
            onChange={(e) => setDraft({ ...draft, dek: e.target.value })}
          />
        </Field>
        <Field label="Section">
          <select
            className={inputClass}
            value={draft.category}
            disabled={locked || busy}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          >
            {((data?.chrome?.categories || [])?.length ? (data.chrome?.categories || []) : DEFAULT_CATEGORIES)
              .filter((section) => String(section.slug || "").toLowerCase() !== "jobs")
              .filter((section) => {
                const allow = data.profile.categoryAllowlist || [];
                if (!allow.length) return true;
                return allow.map((s) => s.toLowerCase()).includes(section.slug.toLowerCase());
              })
              .map((section) => (
              <option key={section.slug} value={section.slug}>
                {section.label}
              </option>
            ))}
          </select>
        </Field>
        {(() => {
          const role = String(data.profile?.role || "").toLowerCase();
          const isStaff = role === "admin" || role === "super_admin" || role === "editor";
          return (
          <Field label="Post format">
            <select
              className={inputClass}
              value={draft.postFormat === "recipe" && recipesOn ? "recipe" : "article"}
              disabled={locked || busy}
              onChange={(e) => setDraft({ ...draft, postFormat: e.target.value })}
            >
              <option value="article">Article</option>
              {recipesOn ? <option value="recipe">Recipe (ingredients + steps)</option> : null}
              {isStaff ? (
                <>
                  <option value="gallery">Gallery</option>
                  <option value="video">Video</option>
                  <option value="audio">Audio</option>
                  <option value="event">Event</option>
                </>
              ) : null}
            </select>
          </Field>
          );
        })()}
        {draft.postFormat === "recipe" ? (
          <div className="space-y-3 rounded-lg border border-line bg-card p-4">
            <p className="font-semibold text-claret">Recipe details (Google Recipe format)</p>
            <div className="grid gap-2 sm:grid-cols-3">
              <Field label="Prep (min)">
                <input className={inputClass} type="number" value={draft.recipe.prepTimeMin}
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, prepTimeMin: Number(e.target.value) } })} />
              </Field>
              <Field label="Cook (min)">
                <input className={inputClass} type="number" value={draft.recipe.cookTimeMin}
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, cookTimeMin: Number(e.target.value) } })} />
              </Field>
              <Field label="Servings">
                <input className={inputClass} type="number" value={draft.recipe.servings}
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, servings: Number(e.target.value) } })} />
              </Field>
              <Field label="Difficulty">
                <select className={inputClass} value={draft.recipe.difficulty}
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, difficulty: e.target.value as any } })}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </Field>
              <Field label="Cuisine">
                <input className={inputClass} value={draft.recipe.cuisine} placeholder="Kenyan, Italian…"
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, cuisine: e.target.value } })} />
              </Field>
              <Field label="Course">
                <input className={inputClass} value={draft.recipe.course} placeholder="Dinner, Dessert…"
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, course: e.target.value } })} />
              </Field>
              <Field label="Calories (optional)">
                <input className={inputClass} type="number" value={draft.recipe.calories || ""}
                  onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, calories: Number(e.target.value) || 0 } })} />
              </Field>
            </div>
            <Field label="Ingredients (one per line)">
              <textarea className={areaClass} rows={6}
                value={draft.recipe.ingredients.join("\n")}
                onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, ingredients: e.target.value.split("\n") } })}
                placeholder={"2 cups flour\n1 tsp salt"} />
            </Field>
            <Field label="Steps (one per line)">
              <textarea className={areaClass} rows={6}
                value={draft.recipe.steps.join("\n")}
                onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, steps: e.target.value.split("\n") } })}
                placeholder={"Mix dry ingredients\nBake 25 minutes"} />
            </Field>
            <Field label="Tips">
              <textarea className={areaClass} rows={2} value={draft.recipe.tips}
                onChange={(e) => setDraft({ ...draft, recipe: { ...draft.recipe, tips: e.target.value } })} />
            </Field>
            <p className="text-xs text-mute">Use the story body below for intro / story around the recipe. Title and dek become the recipe name and summary for Google.</p>
          </div>
        ) : null}
        {(() => {
          const role = String(data.profile?.role || "").toLowerCase();
          const isStaff = role === "admin" || role === "super_admin" || role === "editor";
          if (!isStaff) return null;
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="SEO title (optional)">
                  <input className={inputClass} value={draft.seoTitle} disabled={locked || busy}
                    onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} placeholder="Defaults to headline" />
                </Field>
                <Field label="Schedule publish (optional)">
                  <input className={inputClass} type="datetime-local" value={draft.scheduledAt} disabled={locked || busy}
                    onChange={(e) => setDraft({ ...draft, scheduledAt: e.target.value })} />
                </Field>
              </div>
              <Field label="Tags (comma-separated)">
                <input className={inputClass} value={draft.tags} disabled={locked || busy}
                  onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder="politics, kenya, counties" />
                <SourcesEditor
                  sources={draft.sources || []}
                  disabled={locked || busy}
                  onChange={(sources) => setDraft({ ...draft, sources })}
                />
              </Field>
              <Field label="SEO description (optional)">
                <textarea className={areaClass} rows={2} value={draft.seoDescription} disabled={locked || busy}
                  onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={draft.isPremium} disabled={locked || busy}
                  onChange={(e) => setDraft({ ...draft, isPremium: e.target.checked })} />
                Mark as premium (subscribers only for full story)
              </label>
            </>
          );
        })()}
        <div>
          <p className="mb-1.5 text-sm font-semibold">Story (Markdown)</p>
          <ArticleEditor enabledEditors={(data.profile.allowedEditors?.length ? data.profile.allowedEditors : ['markdown','richtext','block','tinymce','quill']) as string[]} preferred={draft.editorType || 'markdown'} onEditorTypeChange={(t) => setDraft({ ...draft, editorType: t })}
            value={draft.body}
            onChange={(body) => setDraft({ ...draft, body })}
            photos={draft.photos}
            onPhotosChange={(photos) => setDraft({ ...draft, photos })}
            maxPhotos={maxPhotos}
            allowVideos={allowVideos}
            videoUrl={draft.videoUrl}
            onVideoChange={(videoUrl) => setDraft({ ...draft, videoUrl })}
            disabled={locked || busy}
            allowImageUrls={imgOpts.allowImageUrls}
            allowImageUploads={imgOpts.allowImageUploads}
            maxUploadMb={imgOpts.maxUploadMb}
          />
        </div>
        <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="submit" value="draft" className={btnLine + " h-11 rounded-lg px-5"} disabled={busy || locked}>
            Save draft
          </button>
          <button
            type="button"
            className={btnLine + " h-11 rounded-lg px-5"}
            disabled={busy || locked || !draft.title.trim() || !draft.body.trim()}
            onClick={() => setShowPreview(true)}
          >
            Review before submit
          </button>
          <button type="submit" value="review" className={btnClass + " h-11 rounded-lg px-5"} disabled={busy || locked}>
            {deskCanRevise ? "Submit / update for publish" : "Send to editor"}
          </button>
          {draft.id ? (
            <button
              type="button"
              className="h-11 text-sm font-medium text-mute hover:text-ink"
              onClick={() =>
                setDraft({
                  id: "",
                  title: "",
                  dek: "",
                  body: "",
                  category: defaultStoryCategory(data),
                  photos: [],
                  videoUrl: "",
                  seoTitle: "",
                  seoDescription: "",
                  isPremium: false,
                  scheduledAt: "",
                  tags: "",
                  sources: [],
                  editorType: "markdown",
                  avatarUrl: "",
                  postFormat: "article",
                  recipe: { ...EMPTY_RECIPE },
                })
              }
            >
              New story
            </button>
          ) : null}
        </div>
        <p className="text-xs text-mute">
          {autoNote ? autoNote + " · " : ""}
          {deskCanRevise
            ? "Desk may publish directly. Authors send work to the review queue."
            : "Save a draft or send to the editor when ready."}
        </p>
      </form>

      {showPreview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-paper p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-mute">Pre-submit review</p>
                <h3 className="mt-1 font-serif text-2xl text-ink">{draft.title || "Untitled"}</h3>
              </div>
              <button type="button" className="text-sm text-mute hover:text-ink" onClick={() => setShowPreview(false)}>
                Close
              </button>
            </div>
            {draft.dek ? <p className="mt-2 text-sm text-mute">{draft.dek}</p> : null}
            {draft.photos[0] ? (
              <img src={draft.photos[0]} alt="" className="mt-4 max-h-56 w-full rounded-lg object-cover" />
            ) : null}
            <div className="story-body mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink">{draft.body}</div>
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
              <button type="button" className={btnLine + " h-10 rounded-lg"} onClick={() => setShowPreview(false)}>
                Keep editing
              </button>
              <button
                type="button"
                className={btnClass + " h-10 rounded-lg"}
                disabled={busy || locked}
                onClick={() => {
                  setShowPreview(false);
                  void act(
                    saveStoryFn({
                      data: {
                        id: draft.id,
                        title: draft.title,
                        dek: draft.dek,
                        body: draft.body,
                        category: draft.category,
                        submit: true,
                        photos: draft.photos,
                        videoUrl: draft.videoUrl,
                        seoTitle: draft.seoTitle,
                        seoDescription: draft.seoDescription,
                        sources: draft.sources,
                        editorType: draft.editorType,
                        tags: draft.tags,
                        isPremium: draft.isPremium,
                        postFormat: draft.postFormat,
                        recipe: draft.recipe,
                        scheduledAt: draft.scheduledAt,
                      } as any,
                    }),
                  );
                }}
              >
                Confirm send to editor
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {(data.stories || []).length === 0 ? <li className="py-4 text-sm text-mute">No stories yet.</li> : null}
        {(data.stories || []).map((story) => (
          <li key={story.id} className="py-3">
            <button
              type="button"
              className="text-left"
              onClick={() =>
                setDraft({
                  id: story.id,
                  title: story.title,
                  dek: story.dek,
                  body: story.body,
                  category: story.category,
                  photos: (story as any).photos ?? [],
                  videoUrl: (story as any).videoUrl ?? "",
                  seoTitle: (story as any).seoTitle ?? "",
                  seoDescription: (story as any).seoDescription ?? "",
                  isPremium: Boolean((story as any).isPremium),
                  scheduledAt: "",
                  tags: "",
                  sources: [],
                  editorType: "markdown",
                  avatarUrl: "",
                  postFormat: "article",
                  recipe: { ...EMPTY_RECIPE },
                })
              }
            >
              <p className="font-serif text-xl">{story.title || "Untitled"}</p>
            </button>
            <p className="text-sm text-mute">
              {statusLabel(story.status)} · {categoryLabel(story.category)} · {money(story.earned, (data.chrome?.rates?.currency || "KES"))}
              {(story as any).authorName || (story as any).authorHandle
                ? ` · ${(story as any).authorName || (story as any).authorHandle}`
                : ""}
            </p>
            {story.editorNote ? <p className="mt-1 text-sm">Editor: {story.editorNote}</p> : null}
            {deskCanRevise ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={btnClass + " text-xs"}
                  disabled={busy}
                  onClick={(ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    setDraft({
                      id: story.id,
                      title: story.title,
                      dek: story.dek,
                      body: story.body,
                      category: story.category,
                      photos: (story as any).photos ?? [],
                      videoUrl: (story as any).videoUrl ?? "",
                      seoTitle: (story as any).seoTitle ?? "",
                      seoDescription: (story as any).seoDescription ?? "",
                      isPremium: Boolean((story as any).isPremium),
                      scheduledAt: "",
                      tags: "",
                      sources: [],
                      editorType: "markdown",
                      avatarUrl: "",
                      postFormat: "article",
                      recipe: { ...EMPTY_RECIPE },
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={btnLine + " text-xs text-claret"}
                  disabled={busy}
                  onClick={() => {
                    if (!confirm("Delete this post permanently?")) return;
                    void act(
                      (async () => {
                        const { deleteStoryFn } = await import("@/lib/news/api-functions");
                        await deleteStoryFn({ data: { id: story.id } });
                        return { ok: true, message: "Story deleted." } as any;
                      })(),
                    );
                  }}
                >
                  Delete
                </button>
                {(story as any).authorId || (story as any).author_id ? (
                  <>
                    <a
                      className={btnLine + " text-xs"}
                      href={`/writer/${encodeURIComponent((story as any).authorHandle || "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Author profile
                    </a>
                    <button
                      type="button"
                      className={btnLine + " text-xs"}
                      disabled={busy}
                      onClick={() => {
                        const uid = (story as any).authorId || (story as any).author_id;
                        if (!uid || !confirm("Ban this author from the site?")) return;
                        void act(
                          (async () => {
                            const { adminBanUserFn } = await import("@/lib/news/api-functions");
                            await adminBanUserFn({ data: { userId: uid, ban: true, reason: "Banned by desk from story list" } });
                            return { ok: true, message: "Author banned." } as any;
                          })(),
                        );
                      }}
                    >
                      Ban author
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Earnings({ data }: { data: DeskData }) {
  // Elegant author hub also available at /author/dashboard

  const currency = (data.chrome?.rates?.currency || "KES");
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-3xl">Ledger</h2>
      <p className="max-w-2xl text-sm text-mute">
        Your own likes, comments, shares, and reads do not create a credit. Reads pay once per signed-in reader per
        day. Changing the rates later does not rewrite these lines.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {(data.breakdown || []).map((row) => (
          <Stat key={row.kind} label={`${kindLabel(row.kind)} · ${row.count}`} value={money(row.amount, currency)} />
        ))}
      </div>
      <Table>
        <thead>
          <tr>
            <Th>When</Th>
            <Th>Kind</Th>
            <Th>Story</Th>
            <Th>Amount</Th>
          </tr>
        </thead>
        <tbody>
          {(data.ledger || []).map((row) => (
            <tr key={row.id} className="border-t border-line">
              <Td>{row.createdOn}</Td>
              <Td>{kindLabel(row.kind)}</Td>
              <Td>{row.storyTitle}</Td>
              <Td>{money(row.amount, currency)}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {(data.ledger || []).length === 0 ? <p className="text-sm text-mute">No credits yet.</p> : null}
    </section>
  );
}

function Comments({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [reply, setReply] = useState<Record<string, string>>({});
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-3xl">Comments on your stories</h2>
      {(data.threads || []).length === 0 ? <p className="text-sm text-mute">Nothing to reply to yet.</p> : null}
      <ul className="space-y-4">
        {(data.threads || []).map((thread) => (
          <li key={thread.id} className="border border-line bg-card p-4">
            <p className="text-xs font-semibold tracking-widest text-claret uppercase">{thread.storyTitle}</p>
            <p className="mt-2">
              <span className="font-semibold">{thread.authorName}</span> · {thread.createdOn}
            </p>
            <p className="mt-1 whitespace-pre-wrap">{thread.body}</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                className={inputClass}
                value={reply[thread.id] ?? ""}
                placeholder="Reply"
                onChange={(e) => setReply({ ...reply, [thread.id]: e.target.value })}
              />
              <button
                type="button"
                className={btnClass}
                disabled={busy}
                onClick={() =>
                  void act(replyFn({ data: { commentId: thread.id, body: reply[thread.id] ?? "" } })).then(() =>
                    setReply({ ...reply, [thread.id]: "" }),
                  )
                }
              >
                Reply
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Payouts({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const payment = data.profile.payment;
  const [method, setMethod] = useState(payment?.method ?? "mpesa");
  const [accountName, setAccountName] = useState(payment?.accountName ?? data.profile.displayName);
  const [bankName, setBankName] = useState(payment?.bankName ?? "");
  const [accountNumber, setAccountNumber] = useState(payment?.accountNumber ?? "");
  const [branch, setBranch] = useState(payment?.branch ?? "");
  const [phone, setPhone] = useState(payment?.phone ?? "");
  const [paypalEmail, setPaypalEmail] = useState(payment?.paypalEmail ?? "");
  const currency = (data.chrome?.rates?.currency || "KES");
  return (
    <section className="grid gap-8 lg:grid-cols-2">
      <form className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void act(
            paymentFn({
              data: { method, accountName, bankName, accountNumber, branch, phone, paypalEmail },
            }),
          );
        }}
      >
        <h2 className="font-serif text-3xl">Where to pay you</h2>
        <p className="text-sm text-mute">
          Only you and an admin can see this. The desk records the destination. It does not move the money itself.
        </p>
        <Field label="Method">
          <PayoutMethodSelect value={method} onChange={setMethod} />
        </Field>
        <Field label="Name on the account">
          <input className={inputClass} value={accountName} onChange={(e) => setAccountName(e.target.value)} />
        </Field>
        {method === "mpesa" ? (
          <Field label="M-Pesa number">
            <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="2547XXXXXXXX" />
          </Field>
        ) : null}
        {method === "bank" ? (
          <BankPayoutFields
            bankName={bankName}
            setBankName={setBankName}
            accountNumber={accountNumber}
            setAccountNumber={setAccountNumber}
            branch={branch}
            setBranch={setBranch}
            countryCode={(data.profile as any)?.countryCode || (data.profile as any)?.country || "KE"}
          />
        ) : null}
        {method === "paypal" ? (
          <Field label="PayPal email">
            <input className={inputClass} value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} />
          </Field>
        ) : null}
        {method !== "mpesa" && method !== "bank" && method !== "paypal" ? (
          <Field label="Account / wallet details">
            <input
              className={inputClass}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Wallet address, account id, or instructions"
            />
          </Field>
        ) : null}
        <button type="submit" className={btnClass} disabled={busy}>
          Save payment details
        </button>
      </form>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-3xl">Payouts</h2>
          <a href="/author/dashboard" className="text-xs font-semibold text-claret underline">
            Open elegant author dashboard
          </a>
        </div>
        <p className="mt-2 text-sm text-mute">
          Balance {money(data.balance, currency)}. Minimum {money((data.chrome?.rates?.minPayout || 0), currency)}. Payout day{" "}
          {(data.chrome?.rates?.payoutDay || 25)} (Nairobi).{" "}
          {(data.chrome?.rates?.autoPayout || false) ? "Automatic approval is on." : "An admin approves each batch."}
        </p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {(data.payouts || []).length === 0 ? <li className="py-3 text-sm text-mute">No payout yet.</li> : null}
          {(data.payouts || []).map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>
                {row.createdOn} · {row.method} · {row.status}
              </span>
              <span className="tabular-nums">{money(row.amount, currency)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Referrals({ data }: { data: DeskData }) {
  const [copied, setCopied] = useState(false);
  const path = `/join?ref=${data.profile.referralCode}`;
  return (
    <section className="max-w-2xl space-y-4">
      <h2 className="font-serif text-3xl">Refer a writer</h2>
      <p className="text-sm text-mute">
        You earn {money((data.chrome?.rates?.referral || 0), (data.chrome?.rates?.currency || "KES"))} once, when someone who joined with
        your code has their first story approved. You cannot refer yourself.
      </p>
      <p className="border border-line bg-card px-3 py-3 text-sm">{path}</p>
      <button
        type="button"
        className={btnClass}
        onClick={() => {
          void navigator.clipboard.writeText(`${window.location.origin}${path}`).then(() => setCopied(true));
        }}
      >
        {copied ? "Copied" : "Copy referral link"}
      </button>
      <p className="text-sm">Referral credits so far: {money(data.referralEarned, (data.chrome?.rates?.currency || "KES"))}</p>
      <ul className="divide-y divide-line border-y border-line">
        {(data.referrals || []).length === 0 ? <li className="py-3 text-sm text-mute">No one has used your code yet.</li> : null}
        {(data.referrals || []).map((person) => (
          <li key={person.handle} className="py-3 text-sm">
            {person.name} · @{person.handle} · {person.joinedOn}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Queue({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const queue = data.queue || [];
  const moderation = data.moderation || [];
  const pendingComments = moderation.filter((m) => m.status !== "hidden").length;

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Editorial operations</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Review queue</h2>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Approve, request revision, or decline submissions. Edit in place when needed before publishing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="rounded-xl border border-line bg-card px-4 py-2 text-center shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wide text-mute">Awaiting review</p>
            <p className="font-serif text-2xl text-ink">{queue.length}</p>
          </div>
          <div className="rounded-xl border border-line bg-card px-4 py-2 text-center shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wide text-mute">Comments</p>
            <p className="font-serif text-2xl text-ink">{moderation.length}</p>
          </div>
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-card/40 px-6 py-14 text-center">
          <p className="font-serif text-xl text-ink">Queue is clear</p>
          <p className="mt-2 text-sm text-mute">Nothing is waiting for editorial review right now.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {queue.map((story) => (
            <QueueItem key={story.id} story={story} busy={busy} act={act} />
          ))}
        </div>
      )}

      <div className="border-t border-line pt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl tracking-tight text-ink">Comment moderation</h3>
            <p className="text-sm text-mute">Hide or restore reader comments across published stories.</p>
          </div>
          <span className="rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-mute">
            {pendingComments} visible · {moderation.length} total
          </span>
        </div>
        {moderation.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute">
            No comments to moderate.
          </p>
        ) : (
          <ul className="space-y-3">
            {moderation.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-card p-4 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{row.authorName}</span>
                    <span className="text-xs text-mute">on</span>
                    <span className="text-sm font-medium text-ink">{row.storyTitle}</span>
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide " +
                        (row.status === "hidden"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-emerald-50 text-emerald-800")
                      }
                    >
                      {row.status}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/90">{row.body}</p>
                </div>
                <button
                  type="button"
                  className={btnLine + " shrink-0 text-sm"}
                  disabled={busy}
                  onClick={() => void act(hideCommentFn({ data: { id: row.id, hide: row.status !== "hidden" } }))}
                >
                  {row.status === "hidden" ? "Restore" : "Hide"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}


function QueueItem({
  story,
  busy,
  act,
}: {
  story: DeskStory;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [note, setNote] = useState(story.editorNote);
  const [monetized, setMonetized] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(story.title);
  const [dek, setDek] = useState(story.dek);
  const [body, setBody] = useState(story.body);
  const [photoDraft, setPhotoDraft] = useState("");
  const [photos, setPhotos] = useState<string[]>(
    Array.isArray((story as any).photos) ? (story as any).photos : [],
  );
  async function saveEdits() {
    await act(
      saveStoryFn({
        data: {
          id: story.id,
          title,
          dek,
          body,
          category: story.category,
          submit: false,
          photos,
        } as any,
      }),
    );
    setEditing(false);
  }
  const submitted =
    (story as any).submittedAt ||
    (story as any).updatedAt ||
    (story as any).createdAt ||
    "";

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/80 bg-gradient-to-r from-paper/80 to-card px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
              Pending review
            </span>
            <span className="rounded-full border border-line px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mute">
              {categoryLabel(story.category)}
            </span>
          </div>
          <h3 className="mt-2 font-serif text-2xl tracking-tight text-ink">{title || "Untitled submission"}</h3>
          <p className="mt-1 text-sm text-mute">
            By <span className="font-medium text-ink">{story.authorName || "Unknown author"}</span>
            {submitted ? <span> · {String(submitted).slice(0, 16)}</span> : null}
          </p>
        </div>
        {photos[0] ? (
          <img
            src={photos[0]}
            alt=""
            className="h-20 w-28 shrink-0 rounded-lg border border-line object-cover"
          />
        ) : (
          <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-lg border border-dashed border-line bg-paper/60 text-[10px] font-semibold uppercase tracking-wide text-mute">
            No image
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        {!editing ? (
          <>
            {dek ? <p className="text-sm leading-relaxed text-mute">{dek}</p> : null}
            <div className="story-body max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-paper/40 p-4 text-sm leading-relaxed text-ink/90">
              {body || <span className="text-mute">No body text.</span>}
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-claret hover:underline"
              onClick={() => setEditing(true)}
            >
              Edit content before decision
            </button>
          </>
        ) : (
          <div className="space-y-3 rounded-xl border border-line bg-paper/30 p-4">
            <Field label="Headline">
              <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Summary">
              <textarea className={areaClass} rows={2} value={dek} onChange={(e) => setDek(e.target.value)} />
            </Field>
            <Field label="Article body">
              <textarea className={areaClass} rows={12} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
            <ImageUploadField
              label="Add or replace image (URL or upload)"
              value={photoDraft}
              onChange={(url) => {
                setPhotoDraft(url);
                if (url) setPhotos((prev) => [url, ...prev.filter((p) => p !== url)].slice(0, 6));
              }}
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnClass + " rounded-lg"} disabled={busy} onClick={() => void saveEdits()}>
                Save edits
              </button>
              <button type="button" className={btnLine + " rounded-lg"} onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <Field label="Note to the writer">
          <textarea
            className={areaClass}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional guidance if you send it back or decline"
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={monetized} onChange={(e) => setMonetized(e.target.checked)} />
          Allow advertising on this story once it is approved
        </label>

        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button
            type="button"
            className={btnClass + " bg-emerald-700 text-white hover:bg-emerald-800"}
            disabled={busy}
            onClick={() =>
              void (async () => {
                if (editing) await saveEdits();
                await act(reviewFn({ data: { id: story.id, decision: "approved", note, monetized } }));
              })()
            }
          >
            Approve & publish
          </button>
          <button
            type="button"
            className={btnLine}
            disabled={busy}
            onClick={() => void act(reviewFn({ data: { id: story.id, decision: "revision", note, monetized: false } }))}
          >
            Request revision
          </button>
          <button
            type="button"
            className={btnLine + " border-red-200 text-red-800 hover:bg-red-50"}
            disabled={busy}
            onClick={() => void act(reviewFn({ data: { id: story.id, decision: "rejected", note, monetized: false } }))}
          >
            Decline
          </button>
        </div>
      </div>
    </article>
  );
}


function People({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("author");
  const pending = data.people.filter((person) => person.applicationStatus === "pending");
  const isDeskStaff = ["admin", "super_admin", "editor"].includes(String(data.profile.role || ""));
  // Role grants / multi-role invites are desk staff only — never authors
  if (!isDeskStaff) {
    return (
      <section className="space-y-4">
        <h2 className="font-serif text-2xl">People</h2>
        <p className="text-sm text-mute">
          Inviting staff or changing roles is limited to LedgerlinePress admins and editors.
          Authors invite other writers from the author dashboard (author invite codes only).
        </p>
      </section>
    );
  }
  return (
    <section className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          className="space-y-3 border border-line bg-card p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void act(promoteFn({ data: email }));
          }}
        >
          <h2 className="font-serif text-2xl">Add an author</h2>
          <p className="text-sm text-mute">They need an account already. If they do not, send an invite code.</p>
          <Field label="Email">
            <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <button type="submit" className={btnClass} disabled={busy}>
            Make them an author
          </button>
        </form>
        <form
          className="space-y-3 border border-line bg-card p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void act(inviteFn({ data: inviteRole })).then(() => undefined);
          }}
        >
          <h2 className="font-serif text-2xl">Invite by role</h2>
          <p className="text-sm text-mute">Staff tools — assign a role when the invite is used.</p>
          <Field label="Role">
            <select className={inputClass} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              <option value="author">Author</option>
              {(data.profile.role === "admin" || data.profile.role === "super_admin") ? (
                <>
                  <option value="employer">Employer</option>
                  <option value="career_adviser">Career adviser</option>
                  <option value="football_analyst">Football analyst</option>
                  <option value="columnist">Columnist</option>
                  <option value="specialist">Specialist</option>
                  <option value="recipe_chef">Recipe chef</option>
                  <option value="community_reporter">Community reporter</option>
                  <option value="editor">Editor</option>
                  <option value="support">Customer care</option>
                  <option value="accountant">Accountant</option>
                  <option value="marketer">Marketer</option>
                  <option value="technical">Technical</option>
                </>
              ) : (
                <>
                  <option value="columnist">Columnist</option>
                  <option value="specialist">Specialist</option>
                  <option value="recipe_chef">Recipe chef</option>
                  <option value="community_reporter">Community reporter</option>
                </>
              )}
            </select>
          </Field>
          <button type="submit" className={btnLine} disabled={busy}>
            Create invite code
          </button>
          <ul className="space-y-1 text-sm">
            {(data.invites || []).map((invite) => (
              <li key={invite.code}>
                {invite.code} · {invite.role} · {invite.used ? "used" : "open"} · share /join?invite={invite.code}
              </li>
            ))}
          </ul>
        </form>
      </div>
      {pending.length ? (
        <div>
          <h2 className="font-serif text-2xl">Applications</h2>
          <p className="mt-1 text-sm text-mute">
            Pending author, employer, and contributor applications. Approving unlocks their dashboard.
          </p>
          <ul className="mt-3 space-y-3">
            {pending.map((person) => (
              <li key={person.userId} className="rounded-xl border border-line bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {person.displayName}{" "}
                      <span className="text-mute font-normal">· {person.email}</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-claret">
                      {person.role === "employer"
                        ? "Employer application"
                        : person.role === "author"
                          ? "Author application"
                          : `${String(person.role || "member").replace(/_/g, " ")} application`}
                    </p>
                    {person.applicationNote ? (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">{person.applicationNote}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className={btnClass}
                      disabled={busy}
                      onClick={() => void act(applicationFn({ data: { targetId: person.userId, approve: true } }))}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className={btnLine}
                      disabled={busy}
                      onClick={() => void act(applicationFn({ data: { targetId: person.userId, approve: false } }))}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr>
              <Th>Member</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {(data.people || []).map((person) => (
              <MemberRow key={person.userId} person={person} actorRole={data.profile.role} busy={busy} act={act} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MemberRow({
  person,
  actorRole,
  busy,
  act,
}: {
  person: PersonRow;
  actorRole: string;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [role, setRole] = useState(person.role);
  const [status, setStatus] = useState(person.status);
  const locked = actorRole === "editor" && ["admin", "super_admin", "editor", "accountant", "support", "technical", "marketer"].includes(person.role);
  return (
    <tr className="border-t border-line">
      <Td>
        <span className="font-semibold">{person.displayName}</span>
        <span className="block text-mute">{person.email || person.handle}</span>
      </Td>
      <Td>
        <select className={inputClass} value={role} disabled={locked} onChange={(e) => setRole(e.target.value)}>
          <option value="subscriber">Reader</option>
          <option value="author">Author</option>
          <option value="employer">Employer</option>
          <option value="community_reporter">Community reporter</option>
          <option value="hope_contributor">Hope contributor</option>
          <option value="heartbridge">Heartbridge</option>
          {actorRole === "admin" || actorRole === "super_admin" ? (
            <>
              <option value="editor">Editor</option>
              <option value="support">Customer care</option>
              <option value="accountant">Accountant</option>
              <option value="technical">Technical</option>
              <option value="marketer">Marketer</option>
              <option value="career_adviser">Career adviser</option>
              <option value="football_analyst">Football analyst</option>
              <option value="columnist">Columnist</option>
              <option value="specialist">Specialist</option>
              <option value="recipe_chef">Recipe chef</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super admin</option>
            </>
          ) : null}
        </select>
      </Td>
      <Td>
        <select className={inputClass} value={status} disabled={locked} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </Td>
      <Td>
        <button
          type="button"
          className={btnLine}
          disabled={busy || locked}
          onClick={() => void act(memberFn({ data: { targetId: person.userId, role, status } }))}
        >
          Save
        </button>
      </Td>
    </tr>
  );
}

function Rates({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  // Sample starter rates (cents) — admin can load these then edit monthly
  const SAMPLE_RATES = {
    currency: "KES",
    post: 15000,
    view: 5,
    like: 20,
    share: 50,
    comment: 30,
    referral: 50000,
    payoutDay: 25,
    autoPayout: false,
    minPayout: 50000,
    authorDailyArticleLimit: 5,
    showAuthorRatesTable: true,
  };
  const rates = data.chrome?.rates || SAMPLE_RATES;
  const [form, setForm] = useState({
    ...SAMPLE_RATES,
    ...rates,
    showAuthorRatesTable: (rates as any).showAuthorRatesTable !== false,
  });
  const set = (key: keyof typeof form, value: string | boolean) => {
    setForm({ ...form, [key]: typeof (form as any)[key] === "number" ? Number(value) : value });
  };
  return (
    <form
      className="max-w-2xl space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        void act(ratesFn({ data: form }));
      }}
    >
      <h2 className="font-serif text-3xl">Earning rules</h2>
      <p className="text-sm text-mute">
        Enter amounts in <strong>cents</strong> of the currency below. Example: 15000 with currency KES is{" "}
        {money(15000, "KES")}. New events use the new rate; the ledger is not rewritten. You can revise these
        each month or leave them as-is.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnClass + " text-sm"}
          onClick={() => setForm({ ...SAMPLE_RATES })}
        >
          Load sample rates
        </button>
        <span className="self-center text-xs text-mute">
          Sample: approved story 150 KES · referral 500 KES · daily limit 5 · min payout 500 KES
        </span>
      </div>
      <Field label="Currency code">
        <input className={inputClass} value={form.currency} onChange={(e) => set("currency", e.target.value)} />
      </Field>
      {(
        [
          ["post", "Approved story"],
          ["view", "Unique read"],
          ["like", "Like"],
          ["share", "Share"],
          ["comment", "Comment"],
          ["referral", "Referral (first approved story from invitee)"],
          ["minPayout", "Minimum payout"],
        ] as const
      ).map(([key, label]) => (
        <Field key={key} label={`${label} · ${money(Number((form as any)[key]), form.currency)}`}>
          <input
            className={inputClass}
            inputMode="numeric"
            value={(form as any)[key]}
            onChange={(e) => set(key, e.target.value)}
          />
        </Field>
      ))}
      <Field label="Author daily article limit (0 = unlimited)">
        <input
          className={inputClass}
          inputMode="numeric"
          value={(form as any).authorDailyArticleLimit ?? 0}
          onChange={(e) =>
            setForm({
              ...form,
              authorDailyArticleLimit: Math.max(0, Math.floor(Number(e.target.value) || 0)),
            } as any)
          }
        />
        <p className="mt-1 text-xs text-mute">
          Maximum new articles an author can submit per day (e.g. 3 or 5). Admins and editors are not limited.
          Topic caps (e.g. 3–5 topics per month) are set under site / topic settings: Max topics per author.
        </p>
      </Field>
      <label className="flex items-start gap-2 rounded-xl border border-line bg-paper px-3 py-3 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={(form as any).showAuthorRatesTable !== false}
          onChange={(e) => setForm({ ...form, showAuthorRatesTable: e.target.checked } as any)}
        />
        <span>
          <strong>Show earnings rates table on author dashboard</strong>
          <span className="mt-0.5 block text-xs text-mute">
            When enabled, authors see a clear table of how they earn (post, views, likes, shares, comments,
            referral, minimum payout). When disabled, that table is hidden from authors.
          </span>
        </span>
      </label>
      <Field label="Payout day (1–28, Nairobi)">
        <input
          className={inputClass}
          inputMode="numeric"
          value={form.payoutDay}
          onChange={(e) => set("payoutDay", e.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.autoPayout}
          onChange={(e) => setForm({ ...form, autoPayout: e.target.checked })}
        />
        Approve payouts automatically on that day
      </label>
      <button type="submit" className={btnClass} disabled={busy}>
        Save rates
      </button>
    </form>
  );
}

function Pages({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    ...(data as any).pages,
    logoUrl: (data as any).pages?.logoUrl ?? data.chrome?.logoUrl ?? "/logo.svg",
    showLogo: (data as any).pages?.showLogo ?? data.chrome?.showLogo !== false,
    showSiteName: (data as any).pages?.showSiteName ?? data.chrome?.showSiteName !== false,
    showTagline: (data as any).pages?.showTagline ?? data.chrome?.showTagline !== false,
  });
  const set = (key: string, value: string | boolean) => setForm({ ...form, [key]: value });
  return (
    <form
      className="max-w-3xl space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        void act(pagesFn({ data: form as any }));
      }}
    >
      <h2 className="font-serif text-3xl">Newsroom pages</h2>
      <p className="text-sm text-mute">
        Google wants a real about page, contact details, a privacy policy that mentions ads, and terms. Edit them
        here before you apply.
      </p>
      <Field label="Public site name (shown instead of any admin username)">
        <input
          className={inputClass}
          value={form.siteName}
          onChange={(e) => set("siteName", e.target.value)}
          placeholder="LedgerlinePress"
        />
        <p className="mt-1 text-xs text-mute">
          Default brand is LedgerlinePress. Change it here anytime — header, footers, and emails use this name.
        </p>
      </Field>
      <Field label="Tagline">
        <input className={inputClass} value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
      </Field>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">Website logo</p>
        <p className="text-xs text-mute">
          Upload a JPG, PNG, WebP, or GIF from your phone or computer. Preview appears below. You can still paste a URL.
        </p>
        {form.logoUrl ? (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={String(form.logoUrl)}
              alt="Logo preview"
              className="h-14 max-w-[12rem] object-contain"
            />
            <span className="text-xs text-mute break-all">{String(form.logoUrl).startsWith("data:") ? "Uploaded image (save to apply)" : String(form.logoUrl)}</span>
          </div>
        ) : null}
        <ImageUploadField
          label="Upload logo from phone / computer"
          value={String(form.logoUrl ?? "")}
          onChange={(url) => set("logoUrl", url)}
        />
      </div>
      <div className="flex flex-col gap-2 rounded border border-line bg-card p-3 text-sm">
        <p className="font-semibold">Header display</p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showLogo !== false}
            onChange={(e) => set("showLogo", e.target.checked)}
          />
          Show logo (top left)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showSiteName !== false}
            onChange={(e) => set("showSiteName", e.target.checked)}
          />
          Show website name (below logo)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showTagline !== false}
            onChange={(e) => set("showTagline", e.target.checked)}
          />
          Show tagline under the name
        </label>
        <p className="text-xs text-mute">
          You can use logo only, name only, or both. Tagline is optional.
        </p>
      </div>
      <Field label="Email">
        <input className={inputClass} value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
      </Field>
      <Field label="Phone">
        <input className={inputClass} value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
      </Field>
      <Field label="Address">
        <input className={inputClass} value={form.contactAddress} onChange={(e) => set("contactAddress", e.target.value)} />
      </Field>
      {(["about", "guide", "corrections", "terms", "privacy"] as const).map((key) => (
        <Field key={key} label={key}>
          <textarea className={areaClass} value={form[key]} onChange={(e) => set(key, e.target.value)} />
        </Field>
      ))}
      <button type="submit" className={btnClass} disabled={busy}>
        Save pages
      </button>
    </form>
  );
}

function Advertising({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [enabled, setEnabled] = useState((data.chrome?.adsEnabled || false));
  const [client, setClient] = useState((data.chrome?.adsenseClient || ""));
  const [home, setHome] = useState((data.chrome?.adSlotHome || ""));
  const [story, setStory] = useState((data.chrome?.adSlotStory || ""));
  const [rail, setRail] = useState((data.chrome?.adSlotRail || ""));
  const [networksJson, setNetworksJson] = useState("[]");
  const [assignHome, setAssignHome] = useState("adsense-default");
  const [assignStory, setAssignStory] = useState("adsense-default");
  const [assignRail, setAssignRail] = useState("adsense-default");
  const [assignJobs, setAssignJobs] = useState("");
  const [assignFooter, setAssignFooter] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [adSurf, setAdSurf] = useState<any>(null);

  useEffect(() => {
    void (async () => {
      try {
        const { adNetworksConfigFn } = await import("@/lib/news/api-functions");
        const cfg = await adNetworksConfigFn();
        setEnabled(cfg.adsEnabled);
        setClient(cfg.adsenseClient || "");
        setHome(cfg.adSlotHome || "");
        setStory(cfg.adSlotStory || "");
        setRail(cfg.adSlotRail || "");
        setNetworksJson(JSON.stringify(cfg.networks || [], null, 2));
        setAssignHome(cfg.assignment?.home || "adsense-default");
        setAssignStory(cfg.assignment?.story || "adsense-default");
        setAssignRail(cfg.assignment?.rail || "adsense-default");
        setAssignJobs(cfg.assignment?.jobs || "");
        setAssignFooter(cfg.assignment?.footer || "");
      } catch {
        /* keep defaults */
      }
    })();
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const { adSurfacesFn } = await import("@/lib/news/api-functions");
        setAdSurf(await adSurfacesFn());
      } catch {
        /* keep defaults */
      }
    })();
  }, []);

  async function saveNetworks() {
    setErr("");
    setMsg("");
    try {
      const networks = JSON.parse(networksJson || "[]");
      const { saveAdNetworksConfigFn } = await import("@/lib/news/api-functions");
      await saveAdNetworksConfigFn({
        data: {
          adsEnabled: enabled,
          networks,
          assignment: {
            home: assignHome,
            story: assignStory,
            rail: assignRail,
            jobs: assignJobs,
            footer: assignFooter,
          },
          adsenseClient: client,
          adSlotHome: home,
          adSlotStory: story,
          adSlotRail: rail,
        },
      });
      setMsg("Ad networks saved.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed — check JSON.");
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Advertising networks</h2>
        <p className="mt-2 text-sm text-mute">
          Monetize with Google AdSense, Adsterra, PropellerAds, house ads, or any custom HTML/JS. Paste network
          header scripts and placement codes below — nothing is hard-coded.
        </p>
      </div>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void act(adsFn({ data: { enabled, client, home, story, rail } }));
        }}
      >
        <h3 className="font-serif text-xl">Google AdSense (legacy quick setup)</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Turn site advertising on
        </label>
        <Field label="Publisher ID">
          <input className={inputClass} value={client} onChange={(e) => setClient(e.target.value)} placeholder="ca-pub-0000000000000000" />
        </Field>
        <Field label="Homepage slot">
          <input className={inputClass} value={home} onChange={(e) => setHome(e.target.value)} />
        </Field>
        <Field label="Story slot">
          <input className={inputClass} value={story} onChange={(e) => setStory(e.target.value)} />
        </Field>
        <Field label="Rail slot">
          <input className={inputClass} value={rail} onChange={(e) => setRail(e.target.value)} />
        </Field>
        <button type="submit" className={btnClass} disabled={busy}>
          Save AdSense
        </button>
      </form>

      <div className="space-y-3 border border-line p-4">
        <h3 className="font-serif text-xl">Networks JSON (Adsterra, Propeller, custom…)</h3>
        <p className="text-xs text-mute">
          Each network needs id, name, provider (adsense | adsterra | propeller | custom | house), enabled,
          optional headerScript, and placements object with keys home, story, rail, jobs, footer. Paste the
          exact Smartlink / Native / Banner code from your Adsterra (or other) dashboard into the right placement.
        </p>
        <textarea className={areaClass} rows={14} value={networksJson} onChange={(e) => setNetworksJson(e.target.value)} spellCheck={false} />
        <p className="text-xs text-mute font-mono">
          {`Example Adsterra entry:
{
  "id": "adsterra-jobs",
  "name": "Adsterra",
  "provider": "adsterra",
  "enabled": true,
  "headerScript": "",
  "placements": {
    "jobs": "<script src=\\"https://...\\"><\\/script>",
    "story": "<div id=\\"container-xxx\\"></div><script>...</script>"
  }
}`}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Home uses network id">
            <input className={inputClass} value={assignHome} onChange={(e) => setAssignHome(e.target.value)} />
          </Field>
          <Field label="Story uses network id">
            <input className={inputClass} value={assignStory} onChange={(e) => setAssignStory(e.target.value)} />
          </Field>
          <Field label="Rail uses network id">
            <input className={inputClass} value={assignRail} onChange={(e) => setAssignRail(e.target.value)} />
          </Field>
          <Field label="Jobs board uses network id">
            <input className={inputClass} value={assignJobs} onChange={(e) => setAssignJobs(e.target.value)} />
          </Field>
          <Field label="Footer uses network id">
            <input className={inputClass} value={assignFooter} onChange={(e) => setAssignFooter(e.target.value)} />
          </Field>
        </div>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void saveNetworks()}>
          Save networks &amp; placements
        </button>

      {adSurf ? (
        <div className="space-y-2">
          <h4 className="font-semibold">Where ads appear (max revenue)</h4>
          <p className="text-xs text-mute">Staff roles (admin, super_admin, editor, support, accountant) never see dashboard ads.</p>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.dashboards} onChange={(e) => setAdSurf({ ...adSurf, dashboards: e.target.checked })} /> User dashboards
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.earn} onChange={(e) => setAdSurf({ ...adSurf, earn: e.target.checked })} /> Earn dashboard
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.author} onChange={(e) => setAdSurf({ ...adSurf, author: e.target.checked })} /> Author areas
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.community} onChange={(e) => setAdSurf({ ...adSurf, community: e.target.checked })} /> Community feed
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.staticPages} onChange={(e) => setAdSurf({ ...adSurf, staticPages: e.target.checked })} /> Static pages
          </label>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={!!adSurf.monetizeAllPosts} onChange={(e) => setAdSurf({ ...adSurf, monetizeAllPosts: e.target.checked })} /> Monetize all posts by default
          </label>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void (async () => {
                const { saveAdSurfacesFn } = await import("@/lib/news/api-functions");
                setMsg(await saveAdSurfacesFn({ data: adSurf }));
              })()
            }
          >
            Save ad surfaces
          </button>
        </div>
      ) : null}

      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="text-sm text-claret">{err}</p> : null}
      </div>
    </div>
  );
}

function Payroll({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const currency = (data.chrome?.rates?.currency || "KES");
  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Payroll</h2>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          On the payout day, if automatic approval is on, every active writer with payment details and a balance over
          the minimum is marked paid. Ledgerline does not send M-Pesa or PayPal by itself. Use this list to pay from
          your till, then the ledger already shows the approval.
        </p>
        <button type="button" className={btnClass + " mt-3"} disabled={busy} onClick={() => void act(payrollFn({ data: true }))}>
          Approve eligible payouts now
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr>
              <Th>Writer</Th>
              <Th>Balance</Th>
              <Th>Method</Th>
              <Th>Destination</Th>
            </tr>
          </thead>
          <tbody>
            {(data.payables || []).map((row) => (
              <tr key={row.userId} className="border-t border-line">
                <Td>{row.name}</Td>
                <Td>{money(row.balance, currency)}</Td>
                <Td>{row.method}</Td>
                <Td>{row.destination}</Td>
              </tr>
            ))}
          </tbody>
        </table>
        {(data.payables || []).length === 0 ? <p className="mt-3 text-sm text-mute">No balances waiting.</p> : null}
        <BatchPayoutTaxPanel />
        <FinalizeAdminPanel />
        <CmsPagesPanel />
        <MeDirectoryCmsPanel />
            <HubCategoriesCmsPanel />
            <EventsModerationPanel />
            <EventHubSettingsPanel />
      </div>
      <PaymentGatewaysPanel />
      <div>
        <h3 className="font-serif text-2xl">Recent approvals</h3>
        <ul className="mt-2 divide-y divide-line">
          {(data.payroll || []).map((row) => (
            <li key={row.id} className="py-2 text-sm">
              {row.createdOn} · {money(row.amount, currency)} · {row.method} · {row.status} · {row.detail}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-serif text-2xl">Subscribers</h3>
        <ul className="mt-2 divide-y divide-line">
          {(data.subscribers || []).length === 0 ? <li className="py-2 text-sm text-mute">No subscribers yet.</li> : null}
          {(data.subscribers || []).map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                {row.email} {row.name ? `· ${row.name}` : ""} · {row.status}
              </span>
              <button
                type="button"
                className={btnLine}
                disabled={busy}
                onClick={() =>
                  void act(
                    subscriberFn({
                      data: { id: row.id, status: row.status === "active" ? "unsubscribed" : "active" },
                    }),
                  )
                }
              >
                {row.status === "active" ? "Unsubscribe" : "Restore"}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-serif text-2xl">Messages</h3>
        <ul className="mt-2 space-y-3">
          {(data.messages || []).length === 0 ? <li className="text-sm text-mute">No messages.</li> : null}
          {(data.messages || []).map((row) => (
            <li key={row.id} className="border border-line p-3 text-sm">
              <p className="font-semibold">
                {row.name} · {row.email} · {row.createdOn}
              </p>
              <p className="mt-1 whitespace-pre-wrap">{row.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Security({ data }: { data: DeskData }) {
  const [events, setEvents] = useState<{ id: string; eventType: string; ip: string; path: string; detail: string; createdAt: string }[] | null>(null);
  const [eventsErr, setEventsErr] = useState("");
  const [commentErr, setCommentErr] = useState("");
  const [busyComment, setBusyComment] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const { securityEventsFn } = await import("@/lib/news/api-functions");
        const list: any = await securityEventsFn();
        if (!Array.isArray(list)) throw new Error("The server sent back no data for this section. Reload the page. If it happens again, open the browser's Network tab, find the request to the function, and send its status code and response.");
        setEvents(list);
      } catch (e) {
        setEventsErr(e instanceof Error ? e.message : "Security events could not be loaded.");
        setEvents([]);
      }
    })();
  }, []);

  async function toggleComment(id: string, hide: boolean) {
    setBusyComment(id);
    setCommentErr("");
    try {
      await hideCommentFn({ data: { id, hide } });
      window.location.reload();
    } catch (e) {
      setCommentErr(e instanceof Error ? e.message : "The comment could not be updated.");
      setBusyComment("");
    }
  }

  const card = "rounded-2xl border border-line bg-white p-5 shadow-sm";
  return (
    <div className="space-y-8">
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card} aria-labelledby="sec-shut">
          <h2 id="sec-shut" className="text-base font-bold text-ink">How the desk stays shut</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink">
            {[
              "Every private action checks the signed-in session on the server. The browser cannot choose someone else’s id.",
              "Roles are checked again for approvals, payouts, rates, and blocks.",
              "Stories and comments are stored as text, not HTML, so a draft cannot run a script.",
              "A like, a share, and a paid read count once. Your own clicks do not pay you.",
              "Payment details are returned only to the owner and to admins.",
              "The advertising script loads only when the publisher ID matches Google’s ca-pub- shape.",
              "The contact form ignores a hidden trap field and limits repeats from the same address.",
              "A blocked account cannot file, comment, or be paid. You cannot block yourself or remove the last admin.",
            ].map((t) => (
              <li key={t} className="flex gap-2"><span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-claret" />{t}</li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <SecurityLimitsPanel />

          <section className={card} aria-labelledby="sec-events">
            <div className="flex items-center justify-between">
              <h2 id="sec-events" className="text-base font-bold text-ink">Security events</h2>
              {events ? <span className="text-xs text-mute">{events.length} shown</span> : null}
            </div>
            {eventsErr ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{eventsErr}</p> : null}
            {!events && !eventsErr ? <p className="mt-3 text-sm text-mute">Loading events…</p> : null}
            {events && !eventsErr ? (
              <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto">
                {events.length === 0 ? <li className="py-3 text-sm text-mute">No events logged yet.</li> : null}
                {events.map((ev) => (
                  <li key={ev.id} className="py-2.5 text-sm">
                    <span className="font-semibold text-ink">{ev.eventType}</span> <span className="text-mute">· {ev.ip} · {ev.createdAt}</span>
                    <span className="block text-xs text-mute">{ev.path} — {ev.detail}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-3 text-xs text-mute">Failed logins and probes are recorded. Configure SMTP in settings to email alerts.</p>
          </section>

          <section className={card} aria-labelledby="sec-audit">
            <h2 id="sec-audit" className="text-base font-bold text-ink">Audit</h2>
            <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto">
              {(data.audit || []).length === 0 ? <li className="py-3 text-sm text-mute">No admin actions yet.</li> : null}
              {(data.audit || []).map((row) => (
                <li key={row.id} className="py-2.5 text-sm">
                  <span className="font-semibold text-ink">{row.action}</span> <span className="text-mute">· {row.actor} · {row.createdOn}</span>
                  <span className="block text-xs text-mute">{row.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {(data.moderation || []).length ? (
            <section className={card} aria-labelledby="sec-comments">
              <h2 id="sec-comments" className="text-base font-bold text-ink">Recent comments</h2>
              {commentErr ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{commentErr}</p> : null}
              <ul className="mt-3 divide-y divide-line">
                {(data.moderation || []).map((row) => (
                  <li key={row.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <span className="font-semibold text-ink">{row.authorName}</span> <span className="text-mute">on {row.storyTitle} · {row.status}</span>
                      <span className="mt-0.5 block text-ink">{row.body}</span>
                    </div>
                    <button type="button" disabled={busyComment === row.id} onClick={() => void toggleComment(row.id, row.status !== "hidden")}
                      className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-claret hover:bg-paper disabled:opacity-50">
                      {busyComment === row.id ? "Saving…" : row.status === "hidden" ? "Restore" : "Hide"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#eff2f5] bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a1a5b7]">{label}</p>
      <p className="mt-2 text-2xl font-bold tabular-nums text-[#181c32]">{value}</p>
    </div>
  );
}

function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-left text-sm">{children}</table>
    </div>
  );
}

function Th({ children }: { children?: ReactNode }) {
  return <th className="pb-2 font-semibold">{children}</th>;
}

function Td({ children }: { children: ReactNode }) {
  return <td className="py-3 pr-3 align-top">{children}</td>;
}

/* ── Competitions (admin + authors) ── */
function CompetitionsTab({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (p: Promise<Result>) => Promise<void>;
}) {
  const isAdmin = ["admin", "super_admin", "editor"].includes(String(data.profile.role || ""));
  return <AuthorCompetitionsAdminPanel isAdmin={isAdmin} />;
}

/* ── Analytics ── */
function AnalyticsTab() {
  const [report, setReport] = useState<{
    days: { day: string; visits: number; uniqueVisitors: number; topCountries: { country: string; count: number }[] }[];
    indexed: { id: string; title: string; slug: string; status: string; publishedOn: string; views: number; authorName: string }[];
  } | null>(null);
  const [members, setMembers] = useState<{ code: string; name: string; total: number; authors: number; active: number }[]>([]);
  const [err, setErr] = useState("");

  const [snap, setSnap] = useState<any>(null);
  useEffect(() => {
    void (async () => {
      try {
        const { analyticsFn, countryStatsFn, adminSiteSnapshotFn } = await import("@/lib/news/api-functions");
        const [data, countries, snapshot] = await Promise.all([
          analyticsFn(),
          countryStatsFn(),
          adminSiteSnapshotFn().catch(() => null),
        ]);
        setReport(data);
        setMembers(countries || []);
        setSnap(snapshot);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not load analytics.");
      }
    })();
  }, []);

  if (err) return <p className="text-sm text-mute">{err}</p>;

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Site performance</h2>
        <p className="mt-2 text-sm text-mute">Registered users, posts, traffic, and visitor locations.</p>
      </div>
      {snap ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Registered users", snap.usersTotal],
            ["Active users", snap.usersActive],
            ["Authors", snap.authorsTotal],
            ["Published posts", snap.postsPublished],
            ["Pending approval", snap.postsPending],
            ["Under review", snap.postsRevision],
            ["Visits (7 days)", snap.visits7d],
            ["Unique visitors (7d)", snap.uniques7d],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-line bg-card p-4">
              <p className="text-xs uppercase tracking-wide text-mute">{label}</p>
              <p className="mt-1 font-serif text-2xl text-ink">{Number(val || 0).toLocaleString()}</p>
            </div>
          ))}
        </div>
      ) : null}
      {snap?.topCountries?.length ? (
        <div>
          <h3 className="font-serif text-xl">Traffic by location (7 days)</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {snap.topCountries.map((c: any) => (
              <li key={c.country} className="flex justify-between rounded-lg border border-line px-3 py-2 text-sm">
                <span>{c.country}</span>
                <span className="font-semibold">{Number(c.count).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {!report ? <p className="text-sm text-mute">Refreshing daily report…</p> : null}
      {members.length > 0 && (
        <div>
          <h3 className="font-serif text-2xl">Members by country</h3>
          <p className="mt-1 text-sm text-mute">Writers and readers registered on the platform.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[24rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-mute">
                  <th className="py-2">Country</th>
                  <th>Code</th>
                  <th>Total</th>
                  <th>Authors</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.code + m.name} className="border-b border-line">
                    <td className="py-2 font-medium">{m.name}</td>
                    <td>{m.code}</td>
                    <td>{m.total}</td>
                    <td>{m.authors}</td>
                    <td>{m.active}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">Day</th>
              <th>Visits</th>
              <th>Unique</th>
              <th>Top countries</th>
            </tr>
          </thead>
          <tbody>
            {report.days.map((d) => (
              <tr key={d.day} className="border-b border-line">
                <td className="py-2">{d.day}</td>
                <td>{d.visits}</td>
                <td>{d.uniqueVisitors}</td>
                <td className="text-mute">
                  {d.topCountries.map((c) => `${c.country} (${c.count})`).join(", ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="font-serif text-2xl">Indexed articles</h3>
        <ul className="mt-3 divide-y divide-line">
          {report.indexed.map((a) => (
            <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
              <span>
                <span className="font-medium">{a.title}</span>
                <span className="text-mute"> · {a.authorName} · {a.status}</span>
              </span>
              <span className="text-mute">{a.views} views · {a.publishedOn}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Payment claims ── */



function TaxInvoicesPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const { listTaxInvoicesFn } = await import("@/lib/news/api-functions");
    const result = await listTaxInvoicesFn();
    setRows(Array.isArray(result) ? result : []);
  }
  useEffect(() => {
    void reload().catch((e) => setErr(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function submitEtims(id: string) {
    setBusy(true);
    try {
      const { submitEtimsFn } = await import("@/lib/news/api-functions");
      const res = await submitEtimsFn({ data: { invoiceId: id } });
      await reload();
      if (!res.ok) setErr(res.detail);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "eTIMS failed");
    } finally {
      setBusy(false);
    }
  }

  async function resend(id: string) {
    setBusy(true);
    try {
      const { resendReceiptFn } = await import("@/lib/news/api-functions");
      await resendReceiptFn({ data: { invoiceId: id } });
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Resend failed");
    } finally {
      setBusy(false);
    }
  }

  function fmt(c: number, cur: string) {
    return `${cur} ${(c / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
  }

  return (
    <div>
      <h3 className="font-serif text-2xl">Tax invoices</h3>
      <p className="mt-1 text-sm text-mute">Issued when payments are confirmed. Email + optional KRA eTIMS.</p>
      {err ? <p className="text-sm text-claret">{err}</p> : null}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">Invoice</th>
              <th>Buyer</th>
              <th>Net</th>
              <th>VAT</th>
              <th>Total</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line">
                <td className="py-2">{r.invoiceNo}</td>
                <td>{r.buyerName}<br/><span className="text-xs text-mute">{r.buyerEmail}</span></td>
                <td>{fmt(r.netCents, r.currency)}</td>
                <td>{fmt(r.vatCents, r.currency)}</td>
                <td>{fmt(r.grossCents, r.currency)}</td>
                <td>{r.status}{r.etimsCu ? ` · ${r.etimsCu}` : ""}</td>
                <td className="space-x-1">
                  <button type="button" className={btnLine} disabled={busy} onClick={() => void resend(r.id)}>Resend email</button>
                  {r.status === "etims_pending" || r.status === "etims_failed" || r.status === "issued" || r.status === "emailed" ? (
                    <button type="button" className={btnLine} disabled={busy} onClick={() => void submitEtims(r.id)}>Submit eTIMS</button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={7} className="py-3 text-mute">No tax invoices yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Premium services admin ── */
function ServicesAdminTab() {
  const [services, setServices] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [cvFilter, setCvFilter] = useState<"all" | "created" | "pending_payment" | "paid" | "downloaded">("all");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("Professional CV download");
  const [price, setPrice] = useState("299");
  const [stype, setStype] = useState("cv_builder");

  async function reload() {
    const { listAllServicesFn, listOrdersFn, listCvBuilderOrdersFn } = await import("@/lib/news/api-functions");
    const [s, o] = await Promise.all([listAllServicesFn(), listOrdersFn()]);
    setServices(Array.isArray(s) ? s : []);
    try {
      const cv = await listCvBuilderOrdersFn({ data: { filter: cvFilter } });
      setOrders(Array.isArray(cv) ? cv : Array.isArray(o) ? o : []);
    } catch {
      setOrders(Array.isArray(o) ? o : []);
    }
  }

  useEffect(() => {
    void reload().catch((e) => setErr(e instanceof Error ? e.message : "Load failed"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvFilter]);

  async function addService() {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const { saveServiceFn } = await import("@/lib/news/api-functions");
      await saveServiceFn({
        data: {
          title,
          summary: "Build a professional CV online. Preview free; pay to download without watermark.",
          body: title,
          serviceType: stype,
          priceCents: Math.round(Number(price) * 100) || 0,
          currency: "KES",
          active: true,
          category: "career",
        },
      });
      setMsg("Service saved.");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function markPaid(id: string) {
    setBusy(true);
    setErr("");
    try {
      const { markOrderPaidFn } = await import("@/lib/news/api-functions");
      await markOrderPaidFn({ data: { orderId: id, paymentMethod: "manual", paymentRef: "admin-approved" } });
      setMsg("Payment approved — customer can download.");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: string, status: string) {
    setBusy(true);
    try {
      const { updateOrderStatusFn } = await import("@/lib/news/api-functions");
      await updateOrderStatusFn({ data: { id, status } });
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  function fmt(cents: number, cur: string) {
    return `${cur} ${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0 })}`;
  }

  const cvOrders = orders;
  const counts = {
    created: cvOrders.length,
    pending: cvOrders.filter((o) => o.status === "pending_payment").length,
    paid: cvOrders.filter((o) => ["paid", "in_progress", "delivered"].includes(o.status)).length,
    downloaded: cvOrders.filter((o) => o.downloadedAt || (o.downloadCount || 0) > 0).length,
  };

  return (
    <section className="space-y-8">
      <AdminServiceEditor />
      <AdminRevampSubmissions />
      <div className="border-b border-line pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Career services</p>
        <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">CV builder & premium services</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Manage the CV catalogue, review orders, approve manual payments, and track paid vs downloaded CVs. Public builder:{" "}
          <a className="font-semibold text-claret underline" href="/services/cv-builder">
            /services/cv-builder
          </a>
        </p>
      </div>

      {msg ? <p className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["created", "Created CVs", counts.created],
          ["pending_payment", "Awaiting payment", counts.pending],
          ["paid", "Paid CVs", counts.paid],
          ["downloaded", "Downloaded", counts.downloaded],
        ].map(([id, label, n]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCvFilter(id as any)}
            className={
              "rounded-xl border px-4 py-3 text-left shadow-sm transition " +
              (cvFilter === id ? "border-claret bg-claret/5" : "border-line bg-card")
            }
          >
            <p className="text-[10px] font-bold uppercase tracking-wide text-mute">{label}</p>
            <p className="font-serif text-2xl text-ink">{n as number}</p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h3 className="font-serif text-xl">Catalogue</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className={inputClass + " max-w-xs"} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Service title" />
          <input className={inputClass + " w-28"} type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="KES" />
          <select className={inputClass} value={stype} onChange={(e) => setStype(e.target.value)}>
            <option value="cv_builder">CV builder</option>
            <option value="order">Custom order</option>
            <option value="cover_letter">Cover letter</option>
          </select>
          <button type="button" className={btnClass} disabled={busy} onClick={() => void addService()}>
            Save service
          </button>
        </div>
        <ul className="mt-4 divide-y divide-line text-sm">
          {services.map((s) => (
            <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>
                <strong>{s.title}</strong> · {s.serviceType || s.service_type} · {fmt(s.priceCents, s.currency || "KES")}
                {s.active === false ? " · inactive" : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-serif text-xl">CV / service orders</h3>
          <div className="flex flex-wrap gap-1">
            {[
              ["all", "All"],
              ["created", "Created"],
              ["pending_payment", "Pending pay"],
              ["paid", "Paid"],
              ["downloaded", "Downloaded"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={(cvFilter === id ? btnClass : btnLine) + " text-xs"}
                onClick={() => setCvFilter(id as any)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-[10px] font-bold uppercase tracking-wide text-mute">
              <tr>
                <th className="py-2 pr-2">Customer</th>
                <th className="py-2 pr-2">Service</th>
                <th className="py-2 pr-2">Amount</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2 pr-2">Payment</th>
                <th className="py-2 pr-2">Downloads</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {cvOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-mute">
                    No orders in this filter.
                  </td>
                </tr>
              ) : (
                cvOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2 pr-2">
                      <div className="font-medium">{o.customerName || "—"}</div>
                      <div className="text-xs text-mute">{o.customerEmail}</div>
                      <div className="text-[10px] text-mute">{String(o.createdAt || "").slice(0, 16)}</div>
                    </td>
                    <td className="py-2 pr-2">{o.serviceTitle || o.serviceId}</td>
                    <td className="py-2 pr-2">{fmt(o.amountCents || 0, o.currency || "KES")}</td>
                    <td className="py-2 pr-2">
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase">{o.status}</span>
                    </td>
                    <td className="py-2 pr-2 text-xs">
                      {o.paymentMethod || "—"}
                      {o.paymentRef ? <div className="text-mute">{String(o.paymentRef).slice(0, 16)}</div> : null}
                    </td>
                    <td className="py-2 pr-2 text-xs">
                      {o.downloadCount || 0}
                      {o.downloadedAt ? <div className="text-mute">{String(o.downloadedAt).slice(0, 16)}</div> : null}
                    </td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-1">
                        {o.status === "pending_payment" ? (
                          <button type="button" className={btnClass + " text-xs"} disabled={busy} onClick={() => void markPaid(o.id)}>
                            Approve payment
                          </button>
                        ) : null}
                        {["paid", "in_progress", "delivered"].includes(o.status) ? (
                          <button
                            type="button"
                            className={btnLine + " text-xs"}
                            disabled={busy}
                            onClick={() =>
                              void (async () => {
                                setBusy(true);
                                try {
                                  const { deliverCvOrderFn } = await import("@/lib/news/api-functions");
                                  const r = await deliverCvOrderFn({ data: { orderId: o.id } });
                                  setMsg(r?.emailed ? "CV emailed to customer." : `Email not sent: ${r?.reason || "check SMTP"}`);
                                } catch (e) {
                                  setErr(e instanceof Error ? e.message : "Email failed");
                                } finally {
                                  setBusy(false);
                                }
                              })()
                            }
                          >
                            Re-email CV
                          </button>
                        ) : null}
                        <button type="button" className={btnLine + " text-xs"} disabled={busy} onClick={() => void setStatus(o.id, "delivered")}>
                          Mark delivered
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}


function FloatTab() {
  const [accounts, setAccounts] = useState<{
    id: string; kind: string; label: string; identifier: string; currency: string;
    balanceCents: number; lowThresholdCents: number; notes: string; isLow: boolean;
  }[]>([]);
  const [ledger, setLedger] = useState<{
    id: string; accountId: string; kind: string; amountCents: number;
    balanceAfterCents: number; note: string; ref: string; createdAt: string;
  }[]>([]);
  const [selected, setSelected] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newKind, setNewKind] = useState("bank");
  const [newIdentifier, setNewIdentifier] = useState("");
  const [newCurrency, setNewCurrency] = useState("KES");
  const [editId, setEditId] = useState("");
  const [editLabel, setEditLabel] = useState("");
  const [editIdentifier, setEditIdentifier] = useState("");
  const [editThreshold, setEditThreshold] = useState("");

  async function reload() {
    const { floatAccountsFn, floatLedgerFn } = await import("@/lib/news/api-functions");
    const [accs, led] = await Promise.all([
      floatAccountsFn(),
      floatLedgerFn({ data: { accountId: selected || undefined, limit: 40 } }),
    ]);
    setAccounts(accs);
    setLedger(led);
  }

  useEffect(() => {
    void (async () => {
      try {
        await reload();
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not load float accounts.");
      }
    })();
  }, [selected]);

  function fmt(cents: number, currency: string) {
    const n = (cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${currency} ${n}`;
  }

  async function topup() {
    setBusy(true); setErr(""); setMsg("");
    try {
      if (!selected) throw new Error("Select an account.");
      const cents = Math.round(Number(amount) * 100);
      if (!Number.isFinite(cents) || cents <= 0) throw new Error("Enter a positive amount.");
      const { floatTopupFn } = await import("@/lib/news/api-functions");
      await floatTopupFn({
        data: { accountId: selected, amountCents: cents, note, ref, kind: "topup" },
      });
      setAmount(""); setNote(""); setRef("");
      setMsg("Top-up recorded.");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Top-up failed.");
    } finally {
      setBusy(false);
    }
  }

  async function adjust(sign: 1 | -1) {
    setBusy(true); setErr(""); setMsg("");
    try {
      if (!selected) throw new Error("Select an account.");
      const cents = Math.round(Number(amount) * 100) * sign;
      if (!Number.isFinite(cents) || cents === 0) throw new Error("Enter a non-zero amount.");
      const { floatAdjustFn } = await import("@/lib/news/api-functions");
      await floatAdjustFn({
        data: {
          accountId: selected,
          amountCents: cents,
          note: note || (sign > 0 ? "Manual credit" : "Manual debit"),
          ref,
          kind: "adjustment",
        },
      });
      setAmount(""); setNote(""); setRef("");
      setMsg(sign > 0 ? "Credit recorded." : "Debit recorded.");
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Adjustment failed.");
    } finally {
      setBusy(false);
    }
  }

  if (err && !accounts.length) return <p className="text-sm text-mute">{err}</p>;

  const low = accounts.filter((a) => a.isLow);

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Float & account balances</h2>
        <p className="mt-2 text-sm text-mute">
          Live balances for every receiving account (M-Pesa Till, Paybill, bank, PayPal, and any account you add).
          Automatic credits: M-Pesa C2B/STK and PayPal webhooks increase balances when money arrives.
          Bank transfers usually need a payment claim or a manual top-up below — most banks do not push deposits to websites without a banking partner API.
        </p>
      </div>

      {low.length > 0 && (
        <div className="rounded border border-claret/40 bg-claret/5 p-4 text-sm">
          <p className="font-semibold text-claret">Low float</p>
          <ul className="mt-1 list-disc pl-5 text-mute">
            {low.map((a) => (
              <li key={a.id}>{a.label} — {fmt(a.balanceCents, a.currency)} (threshold {fmt(a.lowThresholdCents, a.currency)})</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => { setSelected(a.id); setEditLabel(a.label); setEditIdentifier(a.identifier); setEditThreshold(String((a.lowThresholdCents || 0) / 100)); }}
            className={
              "rounded border p-4 text-left transition " +
              (selected === a.id ? "border-claret ring-1 ring-claret" : "border-line hover:border-ink") +
              (a.isLow ? " bg-claret/5" : " bg-card")
            }
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-mute">{a.kind.replace(/_/g, " ")}</p>
            <p className="mt-1 font-serif text-xl">{a.label}</p>
            {a.identifier ? <p className="mt-0.5 text-xs text-mute">{a.identifier}</p> : null}
            <p className={"mt-3 text-2xl font-semibold " + (a.isLow ? "text-claret" : "text-ink")}>
              {fmt(a.balanceCents, a.currency)}
            </p>
            {a.isLow ? <p className="mt-1 text-xs text-claret">Below threshold</p> : null}
          </button>
        ))}
      </div>

      <div className="rounded border border-line p-4 space-y-3">
        <h3 className="font-serif text-xl">Receiving accounts</h3>
        <p className="text-sm text-mute">
          Change Till / Paybill / bank / PayPal numbers in <strong>Settings → Receiving accounts</strong>, or create extra accounts here.
          Account numbers shown on cards sync from Settings when you save them there.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="New account label">
            <input className={inputClass} value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Equity KES account" />
          </Field>
          <Field label="Kind">
            <select className={inputClass} value={newKind} onChange={(e) => setNewKind(e.target.value)}>
              <option value="mpesa_till">M-Pesa Till</option>
              <option value="mpesa_paybill">M-Pesa Paybill</option>
              <option value="mpesa_phone">M-Pesa phone</option>
              <option value="bank">Bank</option>
              <option value="paypal">PayPal</option>
              <option value="usdt">USDT / crypto</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Account number / Till / email">
            <input className={inputClass} value={newIdentifier} onChange={(e) => setNewIdentifier(e.target.value)} />
          </Field>
          <Field label="Currency">
            <input className={inputClass} value={newCurrency} onChange={(e) => setNewCurrency(e.target.value)} placeholder="KES" />
          </Field>
        </div>
        <button
          type="button"
          className={btnClass}
          disabled={busy || !newLabel.trim()}
          onClick={() => void (async () => {
            setBusy(true); setErr(""); setMsg("");
            try {
              const { floatCreateAccountFn } = await import("@/lib/news/api-functions");
              await floatCreateAccountFn({
                data: { kind: newKind, label: newLabel, identifier: newIdentifier, currency: newCurrency },
              });
              setNewLabel(""); setNewIdentifier("");
              setMsg("Account created.");
              await reload();
            } catch (e) {
              setErr(e instanceof Error ? e.message : "Could not create account.");
            } finally {
              setBusy(false);
            }
          })()}
        >
          Add receiving account
        </button>
        {selected ? (
          <div className="mt-4 space-y-2 border-t border-line pt-4">
            <h4 className="font-semibold text-sm">Edit selected account</h4>
            <Field label="Label">
              <input className={inputClass} value={editLabel} onChange={(e) => setEditLabel(e.target.value)} placeholder="Display name" />
            </Field>
            <Field label="Account / Till / Paybill / email">
              <input className={inputClass} value={editIdentifier} onChange={(e) => setEditIdentifier(e.target.value)} />
            </Field>
            <Field label="Low-balance alert threshold (major units)">
              <input className={inputClass} type="number" step="0.01" value={editThreshold} onChange={(e) => setEditThreshold(e.target.value)} />
            </Field>
            <button
              type="button"
              className={btnLine}
              disabled={busy}
              onClick={() => void (async () => {
                setBusy(true); setErr(""); setMsg("");
                try {
                  const { floatAccountMetaFn } = await import("@/lib/news/api-functions");
                  const low = editThreshold === "" ? undefined : Math.round(Number(editThreshold) * 100);
                  await floatAccountMetaFn({
                    data: {
                      id: selected,
                      label: editLabel || undefined,
                      identifier: editIdentifier,
                      lowThresholdCents: low,
                    },
                  });
                  setMsg("Account updated.");
                  await reload();
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "Update failed.");
                } finally {
                  setBusy(false);
                }
              })()}
            >
              Save account details
            </button>
          </div>
        ) : null}
      </div>

      <div className="rounded border border-line p-4 space-y-3">
        <h3 className="font-serif text-xl">Top up / adjust</h3>
        <p className="text-sm text-mute">
          Select an account above, enter the amount you deposited (or a correction), and save. This only updates the dashboard ledger — move money in the real bank or M-Pesa app separately.
        </p>
        <Field label="Selected account">
          <select className={inputClass} value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Choose account…</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.label} ({fmt(a.balanceCents, a.currency)})</option>
            ))}
          </select>
        </Field>
        <Field label="Amount (major units, e.g. 5000.00)">
          <input className={inputClass} type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </Field>
        <Field label="Reference (M-Pesa code, bank ref…)">
          <input className={inputClass} value={ref} onChange={(e) => setRef(e.target.value)} />
        </Field>
        <Field label="Note">
          <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnClass} disabled={busy || !selected} onClick={() => void topup()}>
            Record top-up
          </button>
          <button type="button" className={btnLine} disabled={busy || !selected} onClick={() => void adjust(1)}>
            Credit (adjust +)
          </button>
          <button type="button" className={btnLine} disabled={busy || !selected} onClick={() => void adjust(-1)}>
            Debit (adjust −)
          </button>
        </div>
        {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="text-sm text-claret">{err}</p> : null}
      </div>

      <div>
        <h3 className="font-serif text-2xl">Recent movements</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-mute">
                <th className="py-2">When</th>
                <th>Kind</th>
                <th>Amount</th>
                <th>Balance after</th>
                <th>Ref / note</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((row) => {
                const acc = accounts.find((a) => a.id === row.accountId);
                const cur = acc?.currency || "KES";
                return (
                  <tr key={row.id} className="border-b border-line">
                    <td className="py-2 text-mute">{String(row.createdAt).slice(0, 19).replace("T", " ")}</td>
                    <td>{row.kind}</td>
                    <td className={row.amountCents >= 0 ? "text-green-800" : "text-claret"}>
                      {row.amountCents >= 0 ? "+" : ""}{fmt(row.amountCents, cur)}
                    </td>
                    <td>{fmt(row.balanceAfterCents, cur)}</td>
                    <td className="text-mute">{[row.ref, row.note].filter(Boolean).join(" — ") || "—"}</td>
                  </tr>
                );
              })}
              {!ledger.length ? (
                <tr><td colSpan={5} className="py-4 text-mute">No movements yet.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ClaimsTab({
  busy,
  act,
}: {
  busy: boolean;
  act: (p: Promise<Result>) => Promise<void>;
}) {
  const [claims, setClaims] = useState<Awaited<ReturnType<typeof import("@/lib/news/claims").listClaims>>>([]);
  const [code, setCode] = useState("");

  useEffect(() => {
    void (async () => {
      const { claimsFn } = await import("@/lib/news/api-functions");
      setClaims(await claimsFn());
    })();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Payment claims</h2>
        <p className="mt-2 text-sm text-mute">
          Users who paid but were not credited can attach a screenshot and transaction code. Search by code and fund the correct owner.
        </p>
      </div>
      <div className="flex gap-2">
        <input
          className={inputClass}
          placeholder="Search transaction code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button
          type="button"
          className={btnLine}
          disabled={busy || !code}
          onClick={() =>
            void act(
              (async () => {
                const { searchClaimFn } = await import("@/lib/news/api-functions");
                const rows = await searchClaimFn({ data: code });
                setClaims(rows as any);
                return { ok: true as const, message: `Found ${rows.length} claim(s).` };
              })(),
            )
          }
        >
          Search
        </button>
      </div>
      <ul className="divide-y divide-line">
        {claims.map((c) => (
          <li key={c.id} className="space-y-1 py-3 text-sm">
            <p className="font-medium">
              {c.method} · {c.transactionCode || "no code"} · {(c.amountCents / 100).toFixed(2)} · {c.status}
            </p>
            <p className="text-mute">
              {c.email} · {c.phone} · {c.createdAt}
            </p>
            {c.message ? <p>{c.message}</p> : null}
            {c.screenshotUrl ? (
              <a href={c.screenshotUrl} target="_blank" rel="noreferrer" className="text-claret underline">
                Screenshot
              </a>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {(["verified", "funded", "rejected"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={btnLine}
                  disabled={busy}
                  onClick={() =>
                    void act(
                      (async () => {
                        const { resolveClaimFn } = await import("@/lib/news/api-functions");
                        return resolveClaimFn({ data: { id: c.id, status: st, note: st } });
                      })(),
                    )
                  }
                >
                  Mark {st}
                </button>
              ))}
            </div>
          </li>
        ))}
        {claims.length === 0 ? <li className="py-4 text-mute">No claims yet.</li> : null}
      </ul>
    </section>
  );
}

function SystemTab() {
  const [health, setHealth] = useState<any | null>(null);
  const [msg, setMsg] = useState("");
  const [maintenanceMsg, setMaintenanceMsg] = useState("The newsroom is briefly offline for maintenance. Please check back shortly.");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [askOffline, setAskOffline] = useState(false);

  async function refresh() {
    try {
      const { systemHealthFn } = await import("@/lib/news/api-functions");
      const h: any = await systemHealthFn();
      if (!h || typeof h !== "object") throw new Error("The server sent back no data for this section. Reload the page. If it happens again, open the browser's Network tab, find the request to the function, and send its status code and response.");
      setHealth(h);
      if (h.maintenanceMessage) setMaintenanceMsg(h.maintenanceMessage);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load system health.");
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const res = await fn();
      if (!res.ok) setError(res.error || "The change was not made.");
      else {
        setNote(res.message || "Done.");
        await refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The change was not made.");
    } finally {
      setBusy(false);
      setAskOffline(false);
    }
  }

  const maintenanceOn = !!health?.maintenanceMode;
  const msgLen = maintenanceMsg.trim().length;
  const msgProblem = msgLen < 10 ? "Write at least 10 characters for visitors." : msgLen > 300 ? "Keep it under 300 characters." : "";
  const card = "rounded-2xl border border-line bg-white p-5 shadow-sm";
  const stateTone = (st: string) => (st === "ok" ? "bg-emerald-600" : st === "warn" ? "bg-amber-500" : "bg-claret");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-ink">System</h2>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          Maintenance mode, safe updates, and troubleshooting. These actions never delete stories, users, or earnings.
        </p>
      </div>

      {error ? <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">{error}</p> : null}
      {note ? <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">{note}</p> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card} aria-labelledby="sys-maint">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="sys-maint" className="text-base font-bold text-ink">Maintenance mode</h3>
              <p className="mt-1 text-sm text-mute">When on, public visitors see a maintenance page. Admins can still open the desk.</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${!health ? "bg-slate-100 text-slate-600" : maintenanceOn ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}`}>
              {!health ? "Checking" : maintenanceOn ? "Offline for visitors" : "Live"}
            </span>
          </div>
          <label className="mt-4 block text-sm font-semibold text-ink">
            Message shown to visitors
            <textarea className={areaClass + (msgProblem ? " border-rose-400" : "")} rows={2} value={maintenanceMsg} onChange={(e) => setMaintenanceMsg(e.target.value)} />
            <span className={`mt-1 block text-xs font-normal ${msgProblem ? "text-rose-700" : "text-mute"}`}>{msgProblem || `${msgLen} of 300 characters`}</span>
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!maintenanceOn && !askOffline ? (
              <button type="button" className={btnClass} disabled={busy || !!msgProblem} onClick={() => setAskOffline(true)}>Enable maintenance…</button>
            ) : null}
            {!maintenanceOn && askOffline ? (
              <>
                <button type="button" className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={busy}
                  onClick={() => void run(async () => {
                    const { maintenanceFn } = await import("@/lib/news/api-functions");
                    return maintenanceFn({ data: { enabled: true, message: maintenanceMsg.trim() } });
                  })}>
                  {busy ? "Working…" : "Yes, take the site offline"}
                </button>
                <button type="button" className={btnLine} onClick={() => setAskOffline(false)}>Keep it live</button>
              </>
            ) : null}
            {maintenanceOn ? (
              <button type="button" className={btnClass} disabled={busy}
                onClick={() => void run(async () => {
                  const { maintenanceFn } = await import("@/lib/news/api-functions");
                  return maintenanceFn({ data: { enabled: false } });
                })}>
                {busy ? "Working…" : "Go live"}
              </button>
            ) : null}
          </div>
        </section>

        <section className={card} aria-labelledby="sys-update">
          <h3 id="sys-update" className="text-base font-bold text-ink">Update website</h3>
          <p className="mt-1 text-sm text-mute">
            Marks a new system version and re-runs health checks. It does <strong className="text-ink">not</strong> wipe data, change rates, or sign anyone out. Use it after you deploy new code.
          </p>
          <label className="mt-4 block text-sm font-semibold text-ink">
            Version note (optional)
            <input className={inputClass} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="e.g. 1.1.0 or deploy-2026-10-11" />
          </label>
          <button type="button" className={btnClass + " mt-4"} disabled={busy}
            onClick={() => void run(async () => {
              const { safeUpdateFn } = await import("@/lib/news/api-functions");
              return safeUpdateFn({ data: msg });
            })}>
            {busy ? "Working…" : "Run safe update"}
          </button>
          {health ? (
            <p className="mt-3 text-sm text-mute">
              Version stamp: <strong className="text-ink">{health.systemVersion}</strong>
              {health.nodeVersion ? <> · Node {health.nodeVersion}</> : null}
            </p>
          ) : null}
        </section>
      </div>

      <section className={card} aria-labelledby="sys-health">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="sys-health" className="text-base font-bold text-ink">Health checks</h3>
            {health ? <p className={"mt-0.5 text-sm font-semibold " + (health.ok ? "text-emerald-800" : "text-rose-800")}>{health.ok ? "Everything is healthy." : "Problems detected. See the checks below."}</p> : <p className="mt-0.5 text-sm text-mute">Loading…</p>}
          </div>
          <button type="button" className={btnLine} disabled={busy} onClick={() => void refresh()}>Re-check</button>
        </div>
        {health ? (
          <>
            <ul className="mt-4 divide-y divide-line">
              {(health.checks || []).map((c: any) => (
                <li key={c.name} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${stateTone(c.status)}`} />
                    <span className="sr-only">{c.status}:</span>
                    {c.name}
                  </span>
                  <span className="text-mute">{c.detail}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-3 text-center"><p className="text-2xl font-bold tabular-nums text-ink">{health.stats?.articles ?? 0}</p><p className="text-xs text-mute">Articles</p></div>
              <div className="rounded-xl bg-paper p-3 text-center"><p className="text-2xl font-bold tabular-nums text-ink">{health.stats?.pending ?? 0}</p><p className="text-xs text-mute">Pending review</p></div>
              <div className="rounded-xl bg-paper p-3 text-center"><p className="text-2xl font-bold tabular-nums text-ink">{health.stats?.visitsToday ?? 0}</p><p className="text-xs text-mute">Visits today</p></div>
            </div>
          </>
        ) : null}
      </section>

      <section className={card} aria-labelledby="sys-errors">
        <h3 id="sys-errors" className="text-base font-bold text-ink">Errors and code editor</h3>
        <p className="mt-1 text-sm text-mute">
          Open system errors, jump to the related file under <code className="text-xs">src/</code>, <code className="text-xs">migrations/</code>, or <code className="text-xs">public/</code>.
          Save a <strong>draft</strong> (live files do not change) or save to disk, then re-run migrations if needed.
        </p>
        <div className="mt-4"><AdminErrorsAndCodePanel /></div>
      </section>
    </div>
  );
}

function GraphicsTab({ data }: { data: DeskData }) {
  const brand = {
    siteName: (data.chrome as any)?.siteName || "Ledgerline",
    logoUrl: (data.chrome as any)?.logoUrl || (data.chrome as any)?.emailLogoUrl || "",
    primaryColor: "#c41e3a",
    socialLine: (data.chrome as any)?.twitterHandle
      ? `f  X  in  yt  @${String((data.chrome as any).twitterHandle).replace("@", "")}`
      : "f  X  in  yt  @ledgerline",
    website: typeof window !== "undefined" ? window.location.host : "www.ledgerline.news",
    smsLine: "",
  };
  return <GraphicsStudioLazy brand={brand} />;
}

function GraphicsStudioLazy({ brand }: { brand: Record<string, string> }) {
  const [Comp, setComp] = useState<null | React.ComponentType<{ brand?: any }>>(null);
  useEffect(() => {
    void import("@/components/graphics-studio").then((m) => setComp(() => m.GraphicsStudio));
  }, []);
  if (!Comp) return <p className="text-sm text-mute">Loading graphics studio…</p>;
  return <Comp brand={brand} />;
}


function MyTopicsTab() {
  const [topics, setTopics] = useState<string[]>([]);
  const [allowed, setAllowed] = useState<string[]>([]);
  const [max, setMax] = useState(4);
  const [canEdit, setCanEdit] = useState(true);
  const [nextEditAt, setNextEditAt] = useState<string | null>(null);
  const [note, setNote] = useState("");
  // Topics come from the admin settings (see getTopicEditorSettings); no hardcoded list.
  const ALL: string[] = [];
  useEffect(() => {
    void (async () => {
      try {
        const { myAuthorTopicsFn } = await import("@/lib/news/api-functions");
        const data = await myAuthorTopicsFn();
        setTopics(data.topics || []);
        setCanEdit(data.canEdit);
        setNextEditAt(data.nextEditAt);
        setMax(data.settings?.maxAuthorTopics || 4);
        const a = data.settings?.allowedCategories || [];
        setAllowed(a.length ? a : ALL);
      } catch { /* */ }
    })();
  }, []);
  function toggle(t: string) {
    if (!canEdit) return;
    setTopics((prev) => {
      if (prev.includes(t)) return prev.filter((x) => x !== t);
      // Staff (max >= 50) have no cap; authors respect maxAuthorTopics
      if (max < 50 && prev.length >= max) return prev;
      return [...prev, t];
    });
  }
  async function save() {
    setNote("");
    try {
      const { setAuthorTopicsFn } = await import("@/lib/news/api-functions");
      await setAuthorTopicsFn({ data: { topics } });
      setNote("Topics saved. You can change them again after the lock period.");
      setCanEdit(false);
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Failed");
    }
  }
  const unlimited = max >= 50;
  return (
    <section className="max-w-lg space-y-4">
      <h2 className="font-serif text-3xl">My topics</h2>
      <p className="text-sm text-mute">
        {unlimited
          ? "As admin or editor you have no topic limit — select any sections you cover."
          : `Choose up to ${max} topics you write about. You can edit this selection once every period set by LedgerlinePress (default monthly).`}
      </p>
      {!canEdit && nextEditAt ? (
        <p className="text-sm text-claret">Next change allowed after {String(nextEditAt).slice(0, 10)}.</p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {allowed.map((t) => (
          <button
            key={t}
            type="button"
            disabled={!canEdit}
            className={
              "border px-3 py-1.5 text-sm " + (topics.includes(t) ? "border-claret bg-claret/10 text-claret" : "border-line")
            }
            onClick={() => toggle(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <button type="button" className={btnClass} disabled={!canEdit} onClick={() => void save()}>
        Save topics
      </button>
      {note ? <p className="text-sm text-mute">{note}</p> : null}
    </section>
  );
}

function NotificationsTab() {
  const [items, setItems] = useState<any[]>([]);
  const [popup, setPopup] = useState<any | null>(null);
  async function load() {
    try {
      const { myNotificationsFn } = await import("@/lib/news/api-functions");
      const list = await myNotificationsFn();
      setItems(list || []);
      const unread = (list || []).find((n: any) => !n.read && (n.kind === "approval" || n.kind === "rejection" || n.kind === "award"));
      if (unread) setPopup(unread);
    } catch {
      setItems([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function markRead(id: string) {
    try {
      const { markNotificationReadFn } = await import("@/lib/news/api-functions");
      await markNotificationReadFn({ data: { id } });
      await load();
      setPopup(null);
    } catch { /* */ }
  }
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-3xl">Notifications</h2>
      <p className="text-sm text-mute">
        Approvals, rejections, awards (in your country currency), and account updates. Unread approval or award
        items open as a popup.
      </p>
      {popup ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" role="dialog">
          <div className="max-w-md rounded border border-line bg-paper p-6 shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-claret">{popup.kind}</p>
            <h3 className="mt-2 font-serif text-2xl">{popup.title}</h3>
            <p className="mt-2 text-sm">{popup.body}</p>
            <button type="button" className={btnClass + " mt-4"} onClick={() => void markRead(popup.id)}>
              Got it
            </button>
          </div>
        </div>
      ) : null}
      <ul className="divide-y divide-line border-y border-line">
        {items.length === 0 ? <li className="py-4 text-sm text-mute">No notifications yet.</li> : null}
        {items.map((n) => (
          <li key={n.id} className={"py-3 text-sm " + (n.read ? "" : "bg-card")}>
            <p className="font-semibold">
              {n.title} <span className="font-normal text-mute">· {n.kind}</span>
            </p>
            <p className="text-mute">{n.body}</p>
            <p className="text-xs text-mute">{String(n.createdAt).slice(0, 19)}</p>
            {!n.read ? (
              <button type="button" className="mt-1 text-xs text-claret" onClick={() => void markRead(n.id)}>
                Mark read
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MessagesTab() {
  const [items, setItems] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  /** Non-admins always message admin only. Admins may choose audience. */
  const [audience, setAudience] = useState<"admin" | "authors" | "user">("admin");
  const [toUserId, setToUserId] = useState("");
  const [people, setPeople] = useState<{ userId: string; displayName: string; handle: string; role: string }[]>([]);
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const isAdmin = role === "admin" || role === "super_admin" || role === "editor";

  async function load() {
    try {
      const api = await import("@/lib/news/api-functions");
      const [msgs, session] = await Promise.all([
        api.listMessagesFn(),
        api.ensureProfileFn({ data: { referralCode: "", inviteCode: "" } }).catch(() => null),
      ]);
      setItems(Array.isArray(msgs) ? msgs : []);
      const r = String((session as any)?.role || "").toLowerCase();
      setRole(r);
      if (r === "admin" || r === "super_admin" || r === "editor") {
        try {
          // Reuse people list from desk if available via a light query through listMessages metadata is not enough —
          // load contributor handles for direct admin → user messages.
          const desk = await api.loadDeskFn().catch(() => null);
          const list = ((desk as any)?.people || []) as any[];
          setPeople(
            list
              .filter((p) => p?.userId)
              .map((p) => ({
                userId: String(p.userId),
                displayName: String(p.displayName || p.handle || "User"),
                handle: String(p.handle || ""),
                role: String(p.role || ""),
              })),
          );
        } catch {
          setPeople([]);
        }
      }
    } catch {
      setItems([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  async function send() {
    setNote("");
    setBusy(true);
    try {
      const { sendMessageFn } = await import("@/lib/news/api-functions");
      // Authors / non-admins: forced to admin only (server also enforces this).
      const payload = isAdmin
        ? {
            audience: audience === "user" ? ("user" as const) : audience === "authors" ? ("authors" as const) : ("admin" as const),
            toUserId: audience === "user" ? toUserId || undefined : undefined,
            subject,
            body,
          }
        : { audience: "admin" as const, subject, body };
      if (isAdmin && audience === "user" && !toUserId) {
        setNote("Choose a member to message.");
        setBusy(false);
        return;
      }
      await sendMessageFn({ data: payload });
      setSubject("");
      setBody("");
      setNote(isAdmin ? "Message sent." : "Message sent to admin.");
      await load();
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 max-w-2xl">
      <h2 className="font-serif text-3xl">Message box</h2>
      <p className="text-sm text-mute">
        {isAdmin
          ? "Message any member, broadcast to all authors, or review notes sent to the admin desk."
          : "Message LedgerlinePress admin only. You will see admin replies here. You cannot message other authors from this box."}
      </p>
      <div className="space-y-2 rounded-xl border border-line bg-card p-4">
        {isAdmin ? (
          <>
            <Field label="Send to">
              <select
                className={inputClass}
                value={audience}
                onChange={(e) => setAudience(e.target.value as any)}
              >
                <option value="authors">All authors (broadcast)</option>
                <option value="user">One member</option>
                <option value="admin">Admin desk (internal note)</option>
              </select>
            </Field>
            {audience === "user" ? (
              <Field label="Member">
                <select
                  className={inputClass}
                  value={toUserId}
                  onChange={(e) => setToUserId(e.target.value)}
                >
                  <option value="">Select member…</option>
                  {people.map((p) => (
                    <option key={p.userId} value={p.userId}>
                      {p.displayName}
                      {p.handle ? ` · @${p.handle}` : ""}
                      {p.role ? ` · ${p.role}` : ""}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}
          </>
        ) : (
          <p className="rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink">
            <span className="font-semibold text-claret">To:</span> Admin desk only
          </p>
        )}
        <Field label="Subject">
          <input
            className={inputClass}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={isAdmin ? "Subject" : "Payout question, story issue…"}
          />
        </Field>
        <Field label="Message">
          <textarea
            className={areaClass}
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={isAdmin ? "Write your message…" : "Write to admin…"}
          />
        </Field>
        <button type="button" className={btnClass} disabled={busy || !body.trim()} onClick={() => void send()}>
          {busy ? "Sending…" : isAdmin ? "Send" : "Send to admin"}
        </button>
        {note ? <p className="text-sm text-mute">{note}</p> : null}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-ink">
          {isAdmin ? "Inbox & broadcasts" : "Your conversation with admin"}
        </h3>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {items.length === 0 ? (
            <li className="py-4 text-sm text-mute">No messages yet.</li>
          ) : (
            items.map((m) => (
              <li key={m.id} className="py-3 text-sm">
                <p className="font-semibold text-ink">{m.subject || "(no subject)"}</p>
                <p className="mt-1 whitespace-pre-wrap text-mute">{m.body}</p>
                <p className="mt-1 text-xs text-mute">
                  {String(m.createdAt || "").slice(0, 19).replace("T", " ")}
                  {m.audience ? ` · ${m.audience}` : ""}
                  {m.fromUserId ? ` · from ${String(m.fromUserId).slice(0, 8)}…` : ""}
                </p>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}

function SubscriptionsTab() {
  const [topics, setTopics] = useState<{ id: string; label: string; subscribed: boolean }[]>([]);
  async function load() {
    try {
      const { myTopicsFn } = await import("@/lib/news/api-functions");
      setTopics(await myTopicsFn());
    } catch {
      setTopics([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function toggle(topicId: string, active: boolean) {
    const { setTopicFn } = await import("@/lib/news/api-functions");
    await setTopicFn({ data: { topicId, active } });
    await load();
  }
  return (
    <section className="space-y-4 max-w-lg">
      <h2 className="font-serif text-3xl">Email topics</h2>
      <p className="text-sm text-mute">
        Choose what you want by email (football, politics, etc.). Unsubscribe anytime by turning a topic off.
        You still see all public posts while browsing the site.
      </p>
      <ul className="divide-y divide-line border-y border-line">
        {topics.map((t) => (
          <li key={t.id} className="flex items-center justify-between py-3 text-sm">
            <span>{t.label}</span>
            <button
              type="button"
              className={t.subscribed ? btnClass : btnLine}
              onClick={() => void toggle(t.id, !t.subscribed)}
            >
              {t.subscribed ? "Subscribed" : "Subscribe"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}



/** Admin: savings products, rates, T&Cs, stats, maturity withdrawals. */
function SavingsAdminTab() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [products, setProducts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pname, setPname] = useState("");
  const [plock, setPlock] = useState("3");
  const [papr, setPapr] = useState("8");
  const [psummary, setPsummary] = useState("");

  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    setErr("");
    try {
      const { savingsAdminSettingsFn } = await import("@/lib/news/api-functions");
      const data = await savingsAdminSettingsFn();
      setSettings((data && data.settings) || {});
      setProducts(Array.isArray(data?.products) ? data.products : []);
      setStats(data?.stats || null);
      setWithdrawals(Array.isArray(data?.withdrawals) ? data.withdrawals : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload().catch((e) => {
      setErr(e instanceof Error ? e.message : "Load failed");
      setLoading(false);
    });
  }, []);

  function setS(key: string, value: any) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Ledgerline Wealth</h2>
        <p className="mt-2 text-sm text-mute">
          Wealth Builder products: rates, durations, limits, how-it-works, terms, KYC and referrals.
          Customers use <code>/savings</code> (Wealth Builder). Deposits credit only after STK callback or admin verification.
        </p>
      </div>
      {msg ? <Notice>{msg}</Notice> : null}
      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-semibold">Could not load Wealth / Savings admin data</p>
          <p className="mt-1">{err}</p>
          <button type="button" className="mt-2 text-xs font-bold underline" onClick={() => void reload().catch(() => null)}>
            Retry
          </button>
        </div>
      ) : null}
      {loading ? <p className="text-sm text-mute">Loading Wealth Builder settings…</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-line p-3"><p className="text-xs text-mute">Savers</p><p className="text-2xl font-semibold">{stats?.savers ?? "—"}</p></div>
        <div className="rounded border border-line p-3"><p className="text-xs text-mute">Active accounts</p><p className="text-2xl font-semibold">{stats?.activeAccounts ?? "—"}</p></div>
        <div className="rounded border border-line p-3"><p className="text-xs text-mute">Principal held</p><p className="text-2xl font-semibold">{stats ? (Number(stats.totalPrincipalCents || 0) / 100).toLocaleString() : "—"}</p></div>
        <div className="rounded border border-line p-3"><p className="text-xs text-mute">Pending withdrawals</p><p className="text-2xl font-semibold">{stats?.pendingWithdrawals ?? "—"}</p></div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h3 className="font-serif text-xl">Global settings</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(settings.enabled)} onChange={(e) => setS("enabled", e.target.checked)} />
          Wealth Builder enabled (public /savings)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(settings.kycRequired)} onChange={(e) => setS("kycRequired", e.target.checked)} />
          Require KYC verification before opening a savings account
        </label>
        <p className="text-xs text-mute">
          When enabled, savers must complete LedgerlinePress identity verification (and be approved by staff)
          before they can open a locked account. Uses the same KYC queue as site verification.
        </p>
        <Field label="KYC instructions (shown on the savings KYC step)">
          <textarea
            className={areaClass}
            rows={3}
            value={String(settings.kycInstructions ?? "")}
            onChange={(e) => setS("kycInstructions", e.target.value)}
            placeholder="Upload a clear ID photo, pay the verification fee if required, wait for desk approval…"
          />
        </Field>
        <Field label="Minimum deposit (cents, e.g. 1000 = 10.00)">
          <input className={inputClass} type="number" value={String(settings.minDepositCents ?? 1000)} onChange={(e) => setS("minDepositCents", Number(e.target.value))} />
        </Field>
        <Field label="Currency">
          <input className={inputClass} value={String(settings.currency ?? "KES")} onChange={(e) => setS("currency", e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(settings.referralEnabled)} onChange={(e) => setS("referralEnabled", e.target.checked)} />
          Referral bonuses enabled
        </label>
        <Field label="Referral percent (basis points, 500 = 5%)">
          <input className={inputClass} type="number" value={String(settings.referralPercentBps ?? 500)} onChange={(e) => setS("referralPercentBps", Number(e.target.value))} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(settings.referralOnlyOnFirstDeposit)} onChange={(e) => setS("referralOnlyOnFirstDeposit", e.target.checked)} />
          Referral only on referee&apos;s first deposit
        </label>
        <Field label="No transport fee note">
          <input className={inputClass} value={String(settings.noTransportFeeNote ?? "")} onChange={(e) => setS("noTransportFeeNote", e.target.value)} />
        </Field>
        <Field label="How it works (shown to savers)">
          <textarea className={areaClass} rows={8} value={String(settings.howItWorks ?? "")} onChange={(e) => setS("howItWorks", e.target.value)} />
        </Field>
        <Field label="Terms & conditions (HTML — users must accept)">
          <textarea className={areaClass} rows={6} value={String(settings.termsHtml ?? "")} onChange={(e) => setS("termsHtml", e.target.value)} />
        </Field>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => void (async () => {
            setBusy(true); setErr(""); setMsg("");
            try {
              const { savingsAdminSaveSettingsFn } = await import("@/lib/news/api-functions");
              await savingsAdminSaveSettingsFn({ data: settings as any });
              setMsg("Settings saved.");
              await reload();
            } catch (e) {
              setErr(e instanceof Error ? e.message : "Save failed");
            } finally {
              setBusy(false);
            }
          })()}
        >
          Save savings settings
        </button>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h3 className="font-serif text-xl">Products (high yield, standard, …)</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><input className={inputClass} value={pname} onChange={(e) => setPname(e.target.value)} placeholder="High yield" /></Field>
          <Field label="Lock months"><input className={inputClass} type="number" value={plock} onChange={(e) => setPlock(e.target.value)} /></Field>
          <Field label="APR %"><input className={inputClass} type="number" step="0.01" value={papr} onChange={(e) => setPapr(e.target.value)} /></Field>
          <Field label="Summary"><input className={inputClass} value={psummary} onChange={(e) => setPsummary(e.target.value)} /></Field>
        </div>
        <button
          type="button"
          className={btnClass}
          disabled={busy || !pname.trim()}
          onClick={() => void (async () => {
            setBusy(true); setErr(""); setMsg("");
            try {
              const { savingsAdminSaveProductFn } = await import("@/lib/news/api-functions");
              await savingsAdminSaveProductFn({
                data: {
                  name: pname,
                  summary: psummary,
                  lockMonths: Number(plock) || 3,
                  interestAprBps: Math.round(Number(papr) * 100) || 0,
                  active: true,
                },
              });
              setPname(""); setPsummary("");
              setMsg("Product saved.");
              await reload();
            } catch (e) {
              setErr(e instanceof Error ? e.message : "Product save failed");
            } finally {
              setBusy(false);
            }
          })()}
        >
          Add / update product
        </button>
        <table className="mt-4 w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">Name</th>
              <th>Lock</th>
              <th>APR</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-line">
                <td className="py-2">{p.name}</td>
                <td>{p.lockMonths} mo</td>
                <td>{(p.interestAprBps / 100).toFixed(2)}%</td>
                <td>{p.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <h3 className="font-serif text-xl">Maturity withdrawals</h3>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">User</th>
              <th>Product</th>
              <th>Principal</th>
              <th>Interest</th>
              <th>Total</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {withdrawals.length === 0 ? (
              <tr><td colSpan={7} className="py-3 text-mute">No withdrawal requests yet.</td></tr>
            ) : (
              withdrawals.map((w) => (
                <tr key={w.id} className="border-b border-line">
                  <td className="py-2">{w.displayName || w.userId}</td>
                  <td>{w.productName}</td>
                  <td>{(w.principalCents / 100).toFixed(2)}</td>
                  <td>{(w.interestCents / 100).toFixed(2)}</td>
                  <td>{(w.totalCents / 100).toFixed(2)} {w.currency}</td>
                  <td>{w.status}</td>
                  <td className="space-x-1 whitespace-nowrap">
                    {w.status === "requested" || w.status === "approved" ? (
                      <>
                        <button type="button" className={btnLine} disabled={busy} onClick={() => void (async () => {
                          const { savingsAdminResolveWithdrawalFn } = await import("@/lib/news/api-functions");
                          await savingsAdminResolveWithdrawalFn({ data: { id: w.id, status: "paid" } });
                          await reload();
                        })()}>Mark paid</button>
                        <button type="button" className={btnLine} disabled={busy} onClick={() => void (async () => {
                          const { savingsAdminResolveWithdrawalFn } = await import("@/lib/news/api-functions");
                          await savingsAdminResolveWithdrawalFn({ data: { id: w.id, status: "rejected" } });
                          await reload();
                        })()}>Reject</button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Admin CRUD for Telegram, X, Facebook, and any other social / community links. */

/** Admin: hire staff, assign roles/duties, enable or ban accounts. */
function StaffAdminTab() {
  const [staff, setStaff] = useState<any[]>([]);
  const [roles, setRoles] = useState<typeof STAFF_ROLES>(STAFF_ROLES as any);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("support");

  async function reload() {
    const { staffListFn, staffRolesCatalogFn } = await import("@/lib/news/api-functions");
    const [list, catalog] = await Promise.all([staffListFn(), staffRolesCatalogFn()]);
    setStaff(list);
    setRoles(catalog as any);
  }

  useEffect(() => {
    void reload().catch((e) => setErr(e instanceof Error ? e.message : "Failed to load staff"));
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Staff & roles</h2>
        <p className="mt-2 text-sm text-mute">
          Add team members by promoting an existing account (they must sign up first), assign a role and duties,
          or ban/disable access. Each role opens a tailored desk (customer care, accountant, technical, marketer, …).
        </p>
      </div>
      {msg ? <Notice>{msg}</Notice> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      <div className="rounded border border-line p-4 space-y-3">
        <h3 className="font-serif text-xl">Promote by email</h3>
        <p className="text-sm text-mute">User must already have registered. Then set their role below or use People tab.</p>
        <Field label="Email">
          <input className={inputClass} value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="name@company.com" />
        </Field>
        <Field label="Role">
          <select className={inputClass} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
            {roles.filter((r) => r.id !== "subscriber").map((r) => (
              <option key={r.id} value={r.id}>{r.label} — {r.department}</option>
            ))}
          </select>
        </Field>
        <button
          type="button"
          className={btnClass}
          disabled={busy || !inviteEmail.trim()}
          onClick={() => void (async () => {
            setBusy(true); setErr(""); setMsg("");
            try {
              const { promoteFn, staffUpdateFn, staffListFn } = await import("@/lib/news/api-functions");
              await promoteFn({ data: inviteEmail.trim() });
              const list = await staffListFn().catch(() => []);
              // promoteByEmail only promotes to author historically — update role after finding user
              const { loadDeskFn } = await import("@/lib/news/api-functions");
              // Use member update via staff list refresh after promote
              setMsg("If the email exists, promote them further from the staff table (set role). Prefer: user signs up, then set role in the table below.");
              await reload();
            } catch (e) {
              setErr(e instanceof Error ? e.message : "Promote failed");
            } finally {
              setBusy(false);
            }
          })()}
        >
          Look up / promote email
        </button>
      </div>

      <div className="rounded border border-line p-4">
        <h3 className="font-serif text-xl">Role catalogue</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {roles.map((r) => (
            <li key={r.id} className="border-b border-line py-2">
              <span className="font-semibold">{r.label}</span>
              <span className="text-mute"> · {r.department}</span>
              <p className="text-mute">{r.duties}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Duties</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {staff.length === 0 ? (
              <tr><td colSpan={6} className="py-4 text-mute">No staff yet. Register accounts, then assign roles here.</td></tr>
            ) : (
              staff.map((s) => (
                <StaffRow key={s.userId} member={s} roles={roles} onSaved={reload} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StaffRow({
  member,
  roles,
  onSaved,
}: {
  member: any;
  roles: readonly { id: string; label: string }[];
  onSaved: () => Promise<void>;
}) {
  const [role, setRole] = useState(member.role);
  const [status, setStatus] = useState(member.status);
  const [duties, setDuties] = useState(member.staffDuties || "");
  const [title, setTitle] = useState(member.staffTitle || "");
  const [busy, setBusy] = useState(false);

  return (
    <tr className="border-b border-line align-top">
      <td className="py-2">
        <div className="font-medium">{member.displayName}</div>
        <div className="text-xs text-mute">@{member.handle}</div>
      </td>
      <td className="text-xs">{member.email || "—"}</td>
      <td>
        <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value)}>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
        <input className={inputClass + " mt-1"} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      </td>
      <td>
        <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="blocked">Banned / disabled</option>
        </select>
      </td>
      <td>
        <textarea className={areaClass} rows={2} value={duties} onChange={(e) => setDuties(e.target.value)} placeholder="Duties" />
      </td>
      <td>
        <button
          type="button"
          className={btnLine}
          disabled={busy}
          onClick={() => void (async () => {
            setBusy(true);
            try {
              const { staffUpdateFn } = await import("@/lib/news/api-functions");
              await staffUpdateFn({
                data: {
                  targetId: member.userId,
                  role,
                  status,
                  staffTitle: title,
                  staffDuties: duties,
                },
              });
              await onSaved();
            } catch (e) {
              alert(e instanceof Error ? e.message : "Update failed");
            } finally {
              setBusy(false);
            }
          })()}
        >
          Save
        </button>
      </td>
    </tr>
  );
}

/** Customer care / department support desk */
function SupportDeskTab({ role }: { role: string }) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [reply, setReply] = useState("");
  const [internal, setInternal] = useState(false);
  const [escalateDept, setEscalateDept] = useState("technical");
  const [escalateNote, setEscalateNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function reload() {
    const { supportTicketsFn } = await import("@/lib/news/api-functions");
    setTickets(await supportTicketsFn());
  }

  useEffect(() => {
    void reload().catch((e) => setErr(e instanceof Error ? e.message : "Load failed"));
  }, []);

  async function openTicket(id: string) {
    setSelected(id);
    setBusy(true);
    try {
      const { supportTicketDetailFn } = await import("@/lib/news/api-functions");
      setDetail(await supportTicketDetailFn({ data: id }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open ticket");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Support desk</h2>
        <p className="mt-2 text-sm text-mute">
          Customer care answers members, helps with registration or payments, and escalates to technical, finance, or other departments.
          Departments see escalations and can reply with internal notes or public updates.
        </p>
      </div>
      {msg ? <Notice>{msg}</Notice> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="font-serif text-xl">Tickets</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {tickets.length === 0 ? <li className="py-3 text-sm text-mute">No tickets.</li> : null}
            {tickets.map((t) => (
              <li key={t.id}>
                <button type="button" className="w-full py-3 text-left text-sm hover:bg-card" onClick={() => void openTicket(t.id)}>
                  <span className="font-semibold">{t.subject}</span>
                  <span className="text-mute"> · {t.status} · {t.priority}</span>
                  <div className="text-xs text-mute">{t.email || t.userId} · {t.category}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded border border-line p-4">
          {!detail ? (
            <p className="text-sm text-mute">Select a ticket to reply, escalate, or resolve.</p>
          ) : (
            <div className="space-y-3">
              <h3 className="font-serif text-xl">{detail.ticket.subject}</h3>
              <p className="text-xs text-mute">
                {detail.ticket.status} · {detail.ticket.priority} · assigned {detail.ticket.assignedTo || "—"}
                {detail.ticket.escalatedTo ? ` · escalated to ${detail.ticket.escalatedTo}` : ""}
              </p>
              <div className="max-h-64 space-y-2 overflow-y-auto text-sm">
                {detail.messages.map((m: any) => (
                  <div key={m.id} className={"rounded border border-line p-2 " + (m.isInternal ? "bg-paper opacity-90" : "bg-card")}>
                    <p className="text-xs text-mute">{m.authorRole}{m.isInternal ? " (internal)" : ""}</p>
                    <p className="whitespace-pre-wrap">{m.body}</p>
                  </div>
                ))}
              </div>
              <Field label="Reply">
                <textarea className={areaClass} rows={3} value={reply} onChange={(e) => setReply(e.target.value)} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
                Internal note (not shown to customer)
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnClass} disabled={busy || !reply.trim()} onClick={() => void (async () => {
                  setBusy(true); setErr("");
                  try {
                    const { supportReplyFn } = await import("@/lib/news/api-functions");
                    await supportReplyFn({ data: { ticketId: detail.ticket.id, body: reply, isInternal: internal, status: "in_progress" } });
                    setReply(""); setMsg("Reply sent.");
                    await openTicket(detail.ticket.id); await reload();
                  } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
                  finally { setBusy(false); }
                })()}>Send reply</button>
                <button type="button" className={btnLine} disabled={busy} onClick={() => void (async () => {
                  const { supportAssignFn } = await import("@/lib/news/api-functions");
                  await supportAssignFn({ data: { ticketId: detail.ticket.id } });
                  setMsg("Assigned to you."); await openTicket(detail.ticket.id); await reload();
                })()}>Assign to me</button>
              </div>
              <div className="border-t border-line pt-3 space-y-2">
                <p className="text-sm font-semibold">Escalate</p>
                <select className={inputClass} value={escalateDept} onChange={(e) => setEscalateDept(e.target.value)}>
                  <option value="technical">Technical</option>
                  <option value="accountant">Accountant / Finance</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="marketer">Marketer</option>
                </select>
                <input className={inputClass} value={escalateNote} onChange={(e) => setEscalateNote(e.target.value)} placeholder="Why escalate?" />
                <button type="button" className={btnLine} disabled={busy} onClick={() => void (async () => {
                  const { supportEscalateFn } = await import("@/lib/news/api-functions");
                  await supportEscalateFn({ data: { ticketId: detail.ticket.id, department: escalateDept, note: escalateNote } });
                  setMsg("Escalated."); await openTicket(detail.ticket.id); await reload();
                })()}>Escalate</button>
              </div>
              <div className="border-t border-line pt-3">
                <button type="button" className={btnClass} disabled={busy} onClick={() => void (async () => {
                  const resolution = prompt("Resolution note for the customer:");
                  if (!resolution) return;
                  const { supportResolveFn } = await import("@/lib/news/api-functions");
                  await supportResolveFn({ data: { ticketId: detail.ticket.id, resolution } });
                  setMsg("Resolved."); await openTicket(detail.ticket.id); await reload();
                })()}>Mark resolved</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


function SocialLinksTab() {
  type LinkRow = {
    id: string;
    name: string;
    url: string;
    icon: string;
    sortOrder: number;
    enabled: boolean;
  };
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [icons, setIcons] = useState<{ value: string; label: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("telegram");
  const [sortOrder, setSortOrder] = useState(0);
  const [enabled, setEnabled] = useState(true);

  async function reload() {
    const { adminSocialLinksFn } = await import("@/lib/news/api-functions");
    const data = await adminSocialLinksFn();
    setLinks(data.links || []);
    setIcons(data.icons || []);
  }

  useEffect(() => {
    void reload().catch((e) => setError(e instanceof Error ? e.message : "Could not load social links."));
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setUrl("");
    setIcon("telegram");
    setSortOrder(links.length);
    setEnabled(true);
  }

  function startEdit(row: LinkRow) {
    setEditingId(row.id);
    setName(row.name);
    setUrl(row.url);
    setIcon(row.icon || "link");
    setSortOrder(row.sortOrder);
    setEnabled(row.enabled);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    try {
      const { saveSocialLinkFn } = await import("@/lib/news/api-functions");
      const res = await saveSocialLinkFn({
        data: {
          id: editingId || undefined,
          name,
          url,
          icon,
          sortOrder,
          enabled,
        },
      });
      setNote(typeof res === "object" && res && "message" in res ? String((res as any).message) : "Saved.");
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this social link?")) return;
    setBusy(true);
    setError("");
    try {
      const { deleteSocialLinkFn } = await import("@/lib/news/api-functions");
      await deleteSocialLinkFn({ data: id });
      setNote("Deleted.");
      if (editingId === id) resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Social media</h2>
        <p className="mt-2 text-sm text-mute">
          Add Telegram channels, X/Twitter, Facebook pages, YouTube, WhatsApp groups, and any other community links.
          Enabled links appear in the site footer. Nothing is hardcoded — add, edit, or delete freely.
        </p>
      </div>

      {note ? <Notice>{note}</Notice> : null}
      {error ? <p className="text-sm text-claret">{error}</p> : null}

      <form className="max-w-xl space-y-3 rounded border border-line bg-card p-4" onSubmit={(e) => void onSave(e)}>
        <h3 className="font-serif text-xl">{editingId ? "Edit link" : "Add link"}</h3>
        <Field label="Display name">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Telegram channel" required />
        </Field>
        <Field label="URL">
          <input className={inputClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://t.me/yourchannel" required />
        </Field>
        <Field label="Icon">
          <select className={inputClass} value={icon} onChange={(e) => setIcon(e.target.value)}>
            {(icons.length
              ? icons
              : [
                  { value: "telegram", label: "Telegram" },
                  { value: "x", label: "X (Twitter)" },
                  { value: "facebook", label: "Facebook" },
                  { value: "youtube", label: "YouTube" },
                  { value: "instagram", label: "Instagram" },
                  { value: "linkedin", label: "LinkedIn" },
                  { value: "whatsapp", label: "WhatsApp" },
                  { value: "link", label: "Generic link" },
                ]
            ).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Sort order">
            <input className={inputClass} type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} />
          </Field>
          <label className="mt-6 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            Enabled (show on site)
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={btnClass} disabled={busy}>
            {editingId ? "Update" : "Add"} link
          </button>
          {editingId ? (
            <button type="button" className={btnLine} disabled={busy} onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-mute">
              <th className="py-2">Name</th>
              <th>Icon</th>
              <th>URL</th>
              <th>Order</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {links.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-mute">
                  No social links yet. Add Telegram, Facebook, X, or any other channel above.
                </td>
              </tr>
            ) : (
              links.map((row) => (
                <tr key={row.id} className="border-b border-line">
                  <td className="py-2 font-medium">{row.name}</td>
                  <td>{row.icon}</td>
                  <td className="max-w-[14rem] truncate">
                    <a href={row.url} target="_blank" rel="noopener noreferrer" className="text-claret underline">
                      {row.url}
                    </a>
                  </td>
                  <td>{row.sortOrder}</td>
                  <td>{row.enabled ? "On" : "Off"}</td>
                  <td className="space-x-2 whitespace-nowrap">
                    <button type="button" className={btnLine} disabled={busy} onClick={() => startEdit(row)}>
                      Edit
                    </button>
                    <button type="button" className={btnLine} disabled={busy} onClick={() => void onDelete(row.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Admin UI to create / edit / reorder site categories (sections) without raw JSON. */
function CategoriesAdminField({
  value,
  onChange,
}: {
  value: string;
  onChange: (json: string) => void;
}) {
  type Cat = { slug: string; label: string };
  function parse(raw: string): Cat[] {
    try {
      const v = JSON.parse(raw || "[]");
      if (!Array.isArray(v)) return [];
      return v
        .map((item: any) => {
          if (typeof item === "string") {
            const parts = item.split(":");
            const slug = String(parts[0] || "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
            return { slug, label: (parts[1] || parts[0] || slug).trim() };
          }
          const slug = String(item?.slug || item?.id || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const label = String(item?.label || item?.name || slug).trim();
          return slug ? { slug, label: label || slug } : null;
        })
        .filter(Boolean) as Cat[];
    } catch {
      return [];
    }
  }
  const cats = parse(value);
  const [newLabel, setNewLabel] = useState("");
  const [newSlug, setNewSlug] = useState("");

  function emit(next: Cat[]) {
    onChange(JSON.stringify(next));
  }

  function slugify(s: string) {
    return s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
  }

  function add() {
    const label = newLabel.trim();
    if (!label) return;
    let slug = (newSlug.trim() || slugify(label)).slice(0, 40);
    if (!slug) return;
    if (cats.some((c) => c.slug === slug)) {
      alert("That slug already exists.");
      return;
    }
    emit([...cats, { slug, label }]);
    setNewLabel("");
    setNewSlug("");
  }

  function remove(i: number) {
    emit(cats.filter((_, idx) => idx !== i));
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= cats.length) return;
    const next = [...cats];
    [next[i], next[j]] = [next[j], next[i]];
    emit(next);
  }

  function updateLabel(i: number, label: string) {
    const next = [...cats];
    next[i] = { ...next[i], label };
    emit(next);
  }

  return (
    <div className="space-y-3 rounded border border-line p-3">
      <div>
        <p className="text-sm font-semibold">Site categories / sections</p>
        <p className="text-xs text-mute">
          Create categories that appear in the nav, story form, and section pages. Empty list uses built-in defaults.
        </p>
      </div>
      {cats.length === 0 ? (
        <p className="text-xs text-mute">No custom categories yet — defaults will be used on the site.</p>
      ) : (
        <ul className="space-y-2">
          {cats.map((c, i) => (
            <li key={c.slug + i} className="flex flex-wrap items-center gap-2 rounded border border-line bg-card px-2 py-1.5">
              <span className="w-28 shrink-0 font-mono text-xs text-mute">{c.slug}</span>
              <input
                className={inputClass + " h-8 min-w-0 flex-1 text-sm"}
                value={c.label}
                onChange={(e) => updateLabel(i, e.target.value)}
                placeholder="Label"
              />
              <button type="button" className="text-xs px-1" onClick={() => move(i, -1)} title="Move up">
                ↑
              </button>
              <button type="button" className="text-xs px-1" onClick={() => move(i, 1)} title="Move down">
                ↓
              </button>
              <button type="button" className="text-xs text-claret px-1" onClick={() => remove(i)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex-1 text-xs">
          Label
          <input
            className={inputClass + " mt-1 h-9 w-full"}
            value={newLabel}
            onChange={(e) => {
              setNewLabel(e.target.value);
              if (!newSlug || newSlug === slugify(newLabel)) setNewSlug(slugify(e.target.value));
            }}
            placeholder="e.g. Technology"
          />
        </label>
        <label className="w-full sm:w-40 text-xs">
          Slug (URL)
          <input
            className={inputClass + " mt-1 h-9 w-full font-mono"}
            value={newSlug}
            onChange={(e) => setNewSlug(slugify(e.target.value))}
            placeholder="technology"
          />
        </label>
        <button type="button" className={btnLine + " h-9 shrink-0"} onClick={add}>
          + Add category
        </button>
      </div>
      <details className="text-xs text-mute">
        <summary className="cursor-pointer">Advanced: raw JSON</summary>
        <textarea
          className={areaClass + " mt-2 font-mono text-xs"}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='[{"slug":"politics","label":"Politics"}]'
        />
      </details>
    </div>
  );
}


const SETTINGS_SECTIONS: [string, string][] = [
  ["ss-email-smtp", "Email (SMTP)"],
  ["ss-seo", "SEO"],
  ["ss-google-analytics", "Google Analytics"],
  ["ss-timezone-date-format", "Timezone & date format"],
  ["ss-logos-favicon", "Logos & favicon"],
  ["ss-ad-slots-6-positions", "Ad slots (6 positions)"],
  ["ss-country-cpm-views", "Country CPM (views)"],
  ["ss-content-features", "Content features"],
  ["ss-paid-view-protection", "Paid-view protection"],
  ["ss-social-login-scripts", "Social login & scripts"],
  ["ss-receiving-accounts-incoming-money", "Receiving accounts (incoming money)"],
  ["ss-football-live-scores-api", "Football / live scores API"],
  ["ss-sources-topics-editors", "Sources, topics & editors"],
  ["ss-top-navbar-links", "Top navbar links"],
  ["ss-seo-google-discovery", "SEO & Google discovery"],
  ["ss-awards-email-topics", "Awards & email topics"],
  ["ss-ad-auto-rotation", "Ad auto-rotation"],
  ["ss-contextual-relevant-ads", "Contextual / relevant ads"],
  ["ss-jobs-monetisation-ads", "Jobs monetisation & ads"],
  ["ss-employer-premium-job-expiry", "Employer premium & job expiry"],
  ["ss-article-uniqueness-content-apis", "Article uniqueness & content APIs"],
  ["ss-jobs-cv-match", "Jobs + CV match"],
  ["ss-kra-tax-receipts", "KRA tax & receipts"],
  ["ss-premium-services-payments", "Premium services payments"],
  ["ss-analytics-codes", "Analytics codes"],
  ["ss-image-uploads", "Image uploads"],
];

function SiteSettingsTab() {
  const [form, setForm] = useState<Record<string, string | number | boolean>>({});
  const [cpm, setCpm] = useState<{ countryCode: string; countryName: string; cpmCents: number; tier: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [cname, setCname] = useState("");
  const [crate, setCrate] = useState("50");
  const [ctier, setCtier] = useState("3");
  const [baseline, setBaseline] = useState<Record<string, unknown>>({});
  const changes = Object.keys(form).filter((k) => form[k] !== baseline[k]).length;

  useEffect(() => {
    void (async () => {
      try {
        const { extraSettingsFn } = await import("@/lib/news/api-functions");
        const data = await extraSettingsFn();
        const s = data.settings as any;
        // Load every saved setting, so a save never resets a field the form did not load.
        setForm({ ...s } as Record<string, string | number | boolean>);
        setBaseline({ ...s });
        setCpm(data.countryCpm);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load settings.");
      }
    })();
  }, []);

  function set(key: string, value: string | number | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setBusy(true); setError(""); setNote("");
    try {
      const { saveExtraSettingsFn, extraSettingsFn } = await import("@/lib/news/api-functions");
      const res = await saveExtraSettingsFn({ data: form as any });
      // Show what was actually stored (secrets come back masked).
      const fresh: any = await extraSettingsFn();
      if (!fresh?.settings) throw new Error("Saved, but the settings could not be re-read. Reload the page to see the stored values.");
      setForm({ ...(fresh.settings as any) } as Record<string, string | number | boolean>);
      setBaseline({ ...(fresh.settings as any) });
      setNote(typeof res === "string" ? res : "Saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-sm backdrop-blur">
        <p className="text-sm">
          {changes ? <span className="font-semibold text-amber-800">{changes} unsaved {changes === 1 ? "change" : "changes"}</span> : <span className="text-mute">Everything is saved.</span>}
        </p>
        <button type="button" className={btnClass} disabled={busy || !changes} onClick={() => void save()}>
          {busy ? "Saving…" : "Save all settings"}
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="space-y-1 rounded-2xl border border-line bg-white p-2 text-sm">
            {SETTINGS_SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-lg px-3 py-2 text-mute transition hover:bg-paper hover:text-ink">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-ink">Site settings</h2>
        <p className="mt-2 text-sm text-mute">Email, SEO, Analytics, logos, timezone, CPM, and ad slots.</p>
      </div>
      {error ? <p className="text-sm text-claret">{error}</p> : null}
      {note ? <p className="text-sm">{note}</p> : null}

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-email-smtp" className="scroll-mt-28 text-base font-bold text-ink">Email (SMTP)</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="SMTP host"><input className={inputClass} value={String(form.smtpHost ?? "")} onChange={(e) => set("smtpHost", e.target.value)} /></Field>
          <Field label="Port"><input className={inputClass} type="number" value={Number(form.smtpPort ?? 587)} onChange={(e) => set("smtpPort", Number(e.target.value))} /></Field>
          <Field label="Username"><input className={inputClass} value={String(form.smtpUser ?? "")} onChange={(e) => set("smtpUser", e.target.value)} /></Field>
          <Field label="Password"><input className={inputClass} type="password" value={String(form.smtpPassword ?? "")} onChange={(e) => set("smtpPassword", e.target.value)} /></Field>
          <Field label="From email"><input className={inputClass} value={String(form.smtpFromEmail ?? "")} onChange={(e) => set("smtpFromEmail", e.target.value)} /></Field>
          <Field label="From name"><input className={inputClass} value={String(form.smtpFromName ?? "")} onChange={(e) => set("smtpFromName", e.target.value)} /></Field>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-seo" className="scroll-mt-28 text-base font-bold text-ink">SEO</h3>
        <Field label="Default title"><input className={inputClass} value={String(form.seoDefaultTitle ?? "")} onChange={(e) => set("seoDefaultTitle", e.target.value)} /></Field>
        <Field label="Title suffix (e.g. · Ledgerline)"><input className={inputClass} value={String(form.seoTitleSuffix ?? "")} onChange={(e) => set("seoTitleSuffix", e.target.value)} /></Field>
        <Field label="Default description"><textarea className={areaClass} rows={2} value={String(form.seoDefaultDescription ?? "")} onChange={(e) => set("seoDefaultDescription", e.target.value)} /></Field>
        <Field label="Keywords"><input className={inputClass} value={String(form.seoKeywords ?? "")} onChange={(e) => set("seoKeywords", e.target.value)} /></Field>
        <Field label="Robots"><input className={inputClass} value={String(form.seoRobots ?? "index,follow")} onChange={(e) => set("seoRobots", e.target.value)} /></Field>
        <Field label="Twitter / X handle"><input className={inputClass} value={String(form.twitterHandle ?? "")} onChange={(e) => set("twitterHandle", e.target.value)} placeholder="@yoursite" /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-google-analytics" className="scroll-mt-28 text-base font-bold text-ink">Google Analytics</h3>
        <Field label="GA4 Measurement ID (G-XXXX)"><input className={inputClass} value={String(form.googleAnalyticsId ?? "")} onChange={(e) => set("googleAnalyticsId", e.target.value)} /></Field>
        <Field label="Tag Manager ID (GTM-XXXX)"><input className={inputClass} value={String(form.googleTagManagerId ?? "")} onChange={(e) => set("googleTagManagerId", e.target.value)} /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-timezone-date-format" className="scroll-mt-28 text-base font-bold text-ink">Timezone & date format</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Timezone">
            <select className={inputClass} value={String(form.timezone ?? "Africa/Nairobi")} onChange={(e) => set("timezone", e.target.value)}>
              {["Africa/Nairobi","Africa/Lagos","Africa/Johannesburg","UTC","Europe/London","America/New_York","Asia/Dubai","Asia/Kolkata"].map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </Field>
          <Field label="Date format"><input className={inputClass} value={String(form.dateFormat ?? "DD MMM YYYY")} onChange={(e) => set("dateFormat", e.target.value)} /></Field>
          <Field label="Time format"><input className={inputClass} value={String(form.timeFormat ?? "HH:mm")} onChange={(e) => set("timeFormat", e.target.value)} /></Field>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-logos-favicon" className="scroll-mt-28 text-base font-bold text-ink">Logos & favicon</h3>
        <p className="text-xs text-mute">
          Upload JPG, PNG, WebP, GIF from your phone or computer, or paste a URL. Changes apply after you save settings.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            {form.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(form.logoUrl)} alt="" className="h-12 max-w-full object-contain" />
            ) : null}
            <ImageUploadField
              label="Main website logo"
              value={String(form.logoUrl ?? "")}
              onChange={(url) => set("logoUrl", url)}
            />
          </div>
          <div className="space-y-2">
            {form.footerLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(form.footerLogoUrl)} alt="" className="h-12 max-w-full object-contain" />
            ) : null}
            <ImageUploadField
              label="Footer logo"
              value={String(form.footerLogoUrl ?? "")}
              onChange={(url) => set("footerLogoUrl", url)}
            />
          </div>
          <div className="space-y-2">
            {form.faviconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img loading="lazy" decoding="async" src={String(form.faviconUrl)} alt="" className="h-10 w-10 object-contain" />
            ) : null}
            <ImageUploadField
              label="Favicon"
              value={String(form.faviconUrl ?? "")}
              onChange={(url) => set("faviconUrl", url)}
            />
          </div>
          <div className="space-y-2">
            {form.emailLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(form.emailLogoUrl)} alt="" className="h-12 max-w-full object-contain" />
            ) : null}
            <ImageUploadField
              label="Email logo"
              value={String(form.emailLogoUrl ?? "")}
              onChange={(url) => set("emailLogoUrl", url)}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-ad-slots-6-positions" className="scroll-mt-28 text-base font-bold text-ink">Ad slots (6 positions)</h3>
        {[
          ["adHeader", "Header"],
          ["adInArticle", "In-article"],
          ["adSidebar", "Sidebar"],
          ["adFooter", "Footer"],
          ["adSticky", "Sticky"],
          ["adToc", "Beside TOC"],
        ].map(([key, label]) => (
          <Field key={key} label={label}>
            <textarea className={areaClass} rows={2} value={String(form[key] ?? "")} onChange={(e) => set(key, e.target.value)} placeholder="Paste ad script or HTML" />
          </Field>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.adblockDetection)} onChange={(e) => set("adblockDetection", e.target.checked)} />
          Enable AdBlock detection message
        </label>
        <Field label="AdBlock message">
          <input className={inputClass} value={String(form.adblockMessage ?? "")} onChange={(e) => set("adblockMessage", e.target.value)} />
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-country-cpm-views" className="scroll-mt-28 text-base font-bold text-ink">Country CPM (views)</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.cpmEnabled)} onChange={(e) => set("cpmEnabled", e.target.checked)} />
          Enable country CPM earnings
        </label>
        <Field label="Default CPM (cents per 1000 views)">
          <input className={inputClass} type="number" value={Number(form.cpmDefaultCents ?? 50)} onChange={(e) => set("cpmDefaultCents", Number(e.target.value))} />
        </Field>
        <ul className="text-sm divide-y divide-line">
          {cpm.map((c) => (
            <li key={c.countryCode} className="flex justify-between py-1">
              <span>{c.countryName} ({c.countryCode}) · tier {c.tier}</span>
              <span>{(c.cpmCents / 100).toFixed(2)} / 1000 views</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-4">
          <input className={inputClass} placeholder="Code e.g. KE" value={code} onChange={(e) => setCode(e.target.value)} />
          <input className={inputClass} placeholder="Name" value={cname} onChange={(e) => setCname(e.target.value)} />
          <input className={inputClass} placeholder="CPM cents" value={crate} onChange={(e) => setCrate(e.target.value)} />
          <input className={inputClass} placeholder="Tier 1-3" value={ctier} onChange={(e) => setCtier(e.target.value)} />
        </div>
        <button
          type="button"
          className={btnLine}
          disabled={busy}
          onClick={() =>
            void (async () => {
              const { saveCountryCpmFn } = await import("@/lib/news/api-functions");
              await saveCountryCpmFn({ data: { code, name: cname, cpmCents: Number(crate) || 0, tier: Number(ctier) || 3 } });
              setNote("Country CPM saved.");
              const { extraSettingsFn } = await import("@/lib/news/api-functions");
              const data = await extraSettingsFn();
              setCpm(data.countryCpm);
            })()
          }
        >
          Add / update country CPM
        </button>
      </div>

      <div className="rounded border border-line p-4 space-y-2">
        <h3 id="ss-content-features" className="scroll-mt-28 text-base font-bold text-ink">Content features</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.enableToc)} onChange={(e) => set("enableToc", e.target.checked)} />
          Auto Table of Contents
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.enableFaqSchema)} onChange={(e) => set("enableFaqSchema", e.target.checked)} />
          Auto FAQ schema (JSON-LD)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.enableDarkMode)} onChange={(e) => set("enableDarkMode", e.target.checked)} />
          Allow dark mode for readers
        </label>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-paid-view-protection" className="scroll-mt-28 text-base font-bold text-ink">Paid-view protection</h3>
        <p className="text-sm text-mute">Views only pay after dwell time, unique visitor, IP limits, and anti-fraud checks.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Min seconds on page">
            <input className={inputClass} type="number" value={Number(form.paidViewMinSeconds ?? 15)} onChange={(e) => set("paidViewMinSeconds", Number(e.target.value))} />
          </Field>
          <Field label="Max paid views per IP / 24h">
            <input className={inputClass} type="number" value={Number(form.paidViewMaxPerIp ?? 3)} onChange={(e) => set("paidViewMaxPerIp", Number(e.target.value))} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.paidViewBlockVpn ?? true)} onChange={(e) => set("paidViewBlockVpn", e.target.checked)} /> Block VPN/proxy views</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.paidViewBlockAdblock ?? true)} onChange={(e) => set("paidViewBlockAdblock", e.target.checked)} /> No pay if AdBlock detected</label>
        <Field label="reCAPTCHA site key"><input className={inputClass} value={String(form.recaptchaSiteKey ?? "")} onChange={(e) => set("recaptchaSiteKey", e.target.value)} /></Field>
        <Field label="reCAPTCHA secret key"><input className={inputClass} type="password" value={String(form.recaptchaSecretKey ?? "")} onChange={(e) => set("recaptchaSecretKey", e.target.value)} /></Field>
        <Field label="Min reCAPTCHA score (0-1)"><input className={inputClass} type="number" step="0.1" value={Number(form.recaptchaMinScore ?? 0.5)} onChange={(e) => set("recaptchaMinScore", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.recaptchaOnRegister)} onChange={(e) => set("recaptchaOnRegister", e.target.checked)} /> Captcha on register</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.recaptchaOnLogin)} onChange={(e) => set("recaptchaOnLogin", e.target.checked)} /> Captcha on login</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.recaptchaOnContact)} onChange={(e) => set("recaptchaOnContact", e.target.checked)} /> Captcha on contact</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.recaptchaOnView)} onChange={(e) => set("recaptchaOnView", e.target.checked)} /> Captcha on paid views</label>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-social-login-scripts" className="scroll-mt-28 text-base font-bold text-ink">Social login & scripts</h3>
        <Field label="Google OAuth client ID"><input className={inputClass} value={String(form.googleOauthClientId ?? "")} onChange={(e) => set("googleOauthClientId", e.target.value)} /></Field>
        <Field label="Google OAuth secret"><input className={inputClass} type="password" value={String(form.googleOauthClientSecret ?? "")} onChange={(e) => set("googleOauthClientSecret", e.target.value)} /></Field>
        <Field label="Facebook App ID"><input className={inputClass} value={String(form.facebookAppId ?? "")} onChange={(e) => set("facebookAppId", e.target.value)} /></Field>
        <Field label="Custom head HTML"><textarea className={areaClass} rows={2} value={String(form.customHeadHtml ?? "")} onChange={(e) => set("customHeadHtml", e.target.value)} /></Field>
        <Field label="Custom footer HTML"><textarea className={areaClass} rows={2} value={String(form.customFooterHtml ?? "")} onChange={(e) => set("customFooterHtml", e.target.value)} /></Field>
        <Field label="Mailchimp API key"><input className={inputClass} value={String(form.mailchimpApiKey ?? "")} onChange={(e) => set("mailchimpApiKey", e.target.value)} /></Field>
        <Field label="Mailchimp list ID"><input className={inputClass} value={String(form.mailchimpListId ?? "")} onChange={(e) => set("mailchimpListId", e.target.value)} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.cookieBarEnabled ?? true)} onChange={(e) => set("cookieBarEnabled", e.target.checked)} /> Cookie consent bar</label>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-receiving-accounts-incoming-money" className="scroll-mt-28 text-base font-bold text-ink">Receiving accounts (incoming money)</h3>
        <p className="text-sm text-mute">Shown to sponsors and used as the newsroom float / Till / Paybill / bank for withdrawals and claims.</p>
        <Field label="M-Pesa Till number"><input className={inputClass} value={String(form.receivingMpesaTill ?? "")} onChange={(e) => set("receivingMpesaTill", e.target.value)} placeholder="e.g. 123456" /></Field>
        <Field label="M-Pesa Paybill number"><input className={inputClass} value={String(form.receivingMpesaPaybill ?? "")} onChange={(e) => set("receivingMpesaPaybill", e.target.value)} /></Field>
        <Field label="Paybill account reference"><input className={inputClass} value={String(form.receivingMpesaPaybillAccount ?? "")} onChange={(e) => set("receivingMpesaPaybillAccount", e.target.value)} /></Field>
        <Field label="M-Pesa phone (Buy Goods / Send Money)"><input className={inputClass} value={String(form.receivingMpesaPhone ?? "")} onChange={(e) => set("receivingMpesaPhone", e.target.value)} placeholder="2547XXXXXXXX" /></Field>
        <Field label="Bank name"><input className={inputClass} value={String(form.receivingBankName ?? "")} onChange={(e) => set("receivingBankName", e.target.value)} /></Field>
        <Field label="Bank account name"><input className={inputClass} value={String(form.receivingBankAccountName ?? "")} onChange={(e) => set("receivingBankAccountName", e.target.value)} /></Field>
        <Field label="Bank account number"><input className={inputClass} value={String(form.receivingBankAccountNumber ?? "")} onChange={(e) => set("receivingBankAccountNumber", e.target.value)} /></Field>
        <Field label="Bank branch"><input className={inputClass} value={String(form.receivingBankBranch ?? "")} onChange={(e) => set("receivingBankBranch", e.target.value)} /></Field>
        <Field label="PayPal email (receiving)"><input className={inputClass} value={String(form.receivingPaypalEmail ?? "")} onChange={(e) => set("receivingPaypalEmail", e.target.value)} /></Field>
        <Field label="Notes shown to users"><textarea className={areaClass} rows={2} value={String(form.receivingNotes ?? "")} onChange={(e) => set("receivingNotes", e.target.value)} placeholder="e.g. Use Paybill 123456 account Ledgerline" /></Field>
        <Field label="Allowed withdrawal methods (JSON array)">
          <input className={inputClass} value={String(form.allowedWithdrawalMethods ?? '["mpesa","bank","paypal"]')} onChange={(e) => set("allowedWithdrawalMethods", e.target.value)} placeholder='["mpesa","bank","paypal","usdt"]' />
        </Field>
        <Field label="Auto-payout prefer">
          <select className={inputClass} value={String(form.autoPayoutPrefer ?? "mpesa")} onChange={(e) => set("autoPayoutPrefer", e.target.value)}>
            <option value="mpesa">M-Pesa first</option>
            <option value="bank">Bank first</option>
            <option value="paypal">PayPal first</option>
            <option value="user_choice">Use writer&apos;s chosen method</option>
          </select>
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-football-live-scores-api" className="scroll-mt-28 text-base font-bold text-ink">Football / live scores API</h3>
        <p className="text-sm text-mute">
          No hard-coded scores. Connect API-Football, football-data.org, or any custom JSON endpoint. Keys are stored in the database.
        </p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.footballEnabled ?? true)} onChange={(e) => set("footballEnabled", e.target.checked)} /> Enable football module</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.footballShowOnHome ?? true)} onChange={(e) => set("footballShowOnHome", e.target.checked)} /> Show live scores on home page</label>
        <Field label="Provider">
          <select className={inputClass} value={String(form.footballApiProvider ?? "openfootball")} onChange={(e) => set("footballApiProvider", e.target.value)}>
            <option value="openfootball">OpenFootball JSON (free, no key — default)</option>
            <option value="football-data">football-data.org (free token)</option>
            <option value="api-football">API-Football / API-Sports (free tier key)</option>
            <option value="custom">Custom JSON API</option>
          </select>
        </Field>
        <Field label="API base URL (full endpoint that returns fixtures/live)"><input className={inputClass} value={String(form.footballApiBaseUrl ?? "")} onChange={(e) => set("footballApiBaseUrl", e.target.value)} placeholder="https://v3.football.api-sports.io/fixtures?live=all" /></Field>
        <Field label="API key"><input className={inputClass} type="password" value={String(form.footballApiKey ?? "")} onChange={(e) => set("footballApiKey", e.target.value)} placeholder="••••••••" /></Field>
        <Field label="API host header (RapidAPI, optional)"><input className={inputClass} value={String(form.footballApiHost ?? "")} onChange={(e) => set("footballApiHost", e.target.value)} placeholder="v3.football.api-sports.io" /></Field>
        <Field label="Extra headers JSON"><textarea className={areaClass} rows={2} value={String(form.footballApiExtraHeaders ?? "{}")} onChange={(e) => set("footballApiExtraHeaders", e.target.value)} /></Field>
        <Field label="League filter (optional ids)"><input className={inputClass} value={String(form.footballLeagues ?? "")} onChange={(e) => set("footballLeagues", e.target.value)} placeholder="39,140" /></Field>
        <Field label="Cache seconds"><input className={inputClass} type="number" value={String(form.footballCacheSeconds ?? 60)} onChange={(e) => set("footballCacheSeconds", Number(e.target.value))} /></Field>
        <Field label="Follow-teams strip JSON"><textarea className={areaClass} rows={3} value={String(form.footballTeamsJson ?? "[]")} onChange={(e) => set("footballTeamsJson", e.target.value)}
          placeholder='[{"id":"ars","name":"Arsenal","short":"ARS"}]' /></Field>
        <button type="button" className={btnLine} onClick={() => void (async () => {
          try {
            const { testFootballApiFn } = await import("@/lib/news/api-functions");
            const r = await testFootballApiFn();
            alert(r.error ? `API error: ${r.error}` : `OK — ${r.matches?.length || 0} matches`);
          } catch (e) {
            alert(e instanceof Error ? e.message : "Test failed");
          }
        })()}>Test live scores API</button>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-sources-topics-editors" className="scroll-mt-28 text-base font-bold text-ink">Sources, topics &amp; editors</h3>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.sourcesEnabled ?? true)} onChange={(e) => set("sourcesEnabled", e.target.checked)} /> Show article sources at bottom of posts</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.tagsEnabled ?? true)} onChange={(e) => set("tagsEnabled", e.target.checked)} /> Allow tags on posts</label>
        <Field label="Max topics per author"><input className={inputClass} type="number" value={String(form.maxAuthorTopics ?? 4)} onChange={(e) => set("maxAuthorTopics", Number(e.target.value))} /></Field>
        <Field label="Days between topic changes"><input className={inputClass} type="number" value={String(form.topicEditDays ?? 30)} onChange={(e) => set("topicEditDays", Number(e.target.value))} /></Field>
        <CategoriesAdminField
          value={String(form.allowedCategories ?? "[]")}
          onChange={(json) => set("allowedCategories", json)}
        />
        <div className="rounded border border-line p-4 space-y-2">
          <h3 id="ss-top-navbar-links" className="scroll-mt-28 text-base font-bold text-ink">Top navbar links</h3>
          <p className="text-xs text-mute">Add, rename, reorder, enable, disable or delete the links in the top navbar.</p>
          <AdminNavLayoutPanel />
        </div>
        <div className="rounded border border-line p-4">
          <AdminAccountPathwaysPanel />
        </div>
        <div className="rounded border border-line bg-card/50 p-3 space-y-2">
          <p className="font-semibold">Article editors (Variant-style)</p>
          <p className="text-xs text-mute">Turn editors on or off for the whole newsroom. Writers only see enabled types.</p>
          {(["markdown", "richtext", "block", "quill"] as const).map((ed) => {
            let list: string[] = [];
            try {
              list = JSON.parse(String(form.enabledEditors || "[]"));
            } catch {
              list = ["markdown", "richtext", "block"];
            }
            if (!Array.isArray(list)) list = ["markdown"];
            const on = list.includes(ed);
            return (
              <label key={ed} className="flex items-center gap-2 text-sm capitalize">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => {
                    let next = list.filter((x) => x !== ed);
                    if (e.target.checked) next = [...next, ed];
                    if (!next.length) next = ["markdown"];
                    set("enabledEditors", JSON.stringify(next));
                  }}
                />
                {ed === "markdown" ? "Markdown" : ed === "richtext" ? "Rich text" : "Block editor"}
              </label>
            );
          })}
          <Field label="Default editor">
            <select className={inputClass} value={String(form.defaultEditor ?? "markdown")} onChange={(e) => set("defaultEditor", e.target.value)}>
              <option value="markdown">Markdown</option>
              <option value="richtext">Rich text</option>
              <option value="block">Block</option>
            </select>
          </Field>
        </div>
        <div className="rounded border border-line bg-card/50 p-3 space-y-2">
          <p className="font-semibold">Post formats</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.articleFormatEnabled !== false} onChange={(e) => set("articleFormatEnabled", e.target.checked)} />
            Enable standard articles
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.recipesEnabled !== false} onChange={(e) => set("recipesEnabled", e.target.checked)} />
            Enable recipe format (ingredients, steps, Google Recipe schema)
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-seo-google-discovery" className="scroll-mt-28 text-base font-bold text-ink">SEO &amp; Google discovery</h3>
        <p className="text-sm text-mute">
          Verification codes from Google Search Console / Bing Webmaster. Organization schema helps Google understand the brand.
          After go-live, submit <code>/sitemap.xml</code> in Search Console.
        </p>
        <Field label="Google site verification (content value only)">
          <input className={inputClass} value={String(form.googleSiteVerification ?? "")} onChange={(e) => set("googleSiteVerification", e.target.value)} placeholder="from google-site-verification meta" />
        </Field>
        <Field label="Bing site verification">
          <input className={inputClass} value={String(form.bingSiteVerification ?? "")} onChange={(e) => set("bingSiteVerification", e.target.value)} />
        </Field>
        <Field label="Yandex verification (optional)">
          <input className={inputClass} value={String(form.yandexVerification ?? "")} onChange={(e) => set("yandexVerification", e.target.value)} />
        </Field>
        <Field label="Title suffix (appended after page titles)">
          <input className={inputClass} value={String(form.seoTitleSuffix ?? "")} onChange={(e) => set("seoTitleSuffix", e.target.value)} placeholder=" | Ledgerline Press" />
        </Field>
        <Field label="Organization description">
          <textarea className={areaClass} rows={2} value={String(form.organizationDescription ?? "")} onChange={(e) => set("organizationDescription", e.target.value)} />
        </Field>
        <Field label="Organization sameAs (JSON array of social profile URLs)">
          <textarea className={areaClass} rows={2} value={String(form.organizationSameAs ?? "[]")} onChange={(e) => set("organizationSameAs", e.target.value)}
            placeholder='["https://x.com/yourbrand","https://facebook.com/yourbrand"]' />
        </Field>
        <Field label="Default Open Graph image path">
          <input className={inputClass} value={String(form.defaultOgImage ?? "/og.jpg")} onChange={(e) => set("defaultOgImage", e.target.value)} />
        </Field>
        <Field label="Default keywords (comma-separated)">
          <input className={inputClass} value={String(form.seoKeywords ?? "")} onChange={(e) => set("seoKeywords", e.target.value)} placeholder="Kenya news, recipes, football" />
        </Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-awards-email-topics" className="scroll-mt-28 text-base font-bold text-ink">Awards &amp; email topics</h3>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.awardPerApprovedPost)} onChange={(e) => set("awardPerApprovedPost", e.target.checked)} /> Award authors on each approved post</label>
        <Field label="Award per approved post (cents, site currency)"><input className={inputClass} type="number" value={String(form.awardPerPostCents ?? 0)} onChange={(e) => set("awardPerPostCents", Number(e.target.value))} /></Field>
        <Field label="Email topics JSON"><textarea className={areaClass} rows={3} value={String(form.emailTopicsJson ?? "[]")} onChange={(e) => set("emailTopicsJson", e.target.value)}
          placeholder='[{"id":"football","label":"Football updates"}]' /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.adminMessageEmail ?? true)} onChange={(e) => set("adminMessageEmail", e.target.checked)} /> Email admin when authors message the desk</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.authorMessageEmail ?? true)} onChange={(e) => set("authorMessageEmail", e.target.checked)} /> Notify authors in-app for messages</label>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-ad-auto-rotation" className="scroll-mt-28 text-base font-bold text-ink">Ad auto-rotation</h3>
        <p className="text-sm text-mute">Cycle through multiple networks (AdSense, Adsterra, house) on the same placement so inventory is not stuck on one creative.</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.adRotationEnabled ?? true)} onChange={(e) => set("adRotationEnabled", e.target.checked)} /> Enable auto-rotation</label>
        <Field label="Rotate every (seconds)"><input className={inputClass} type="number" value={String(form.adRotationIntervalSec ?? 30)} onChange={(e) => set("adRotationIntervalSec", Number(e.target.value))} /></Field>
        <Field label="Mode">
          <select className={inputClass} value={String(form.adRotationMode ?? "round_robin")} onChange={(e) => set("adRotationMode", e.target.value)}>
            <option value="round_robin">Round robin (in order)</option>
            <option value="random">Random</option>
          </select>
        </Field>
        <Field label="Optional rotation pools (JSON)">
          <textarea className={areaClass} rows={5} value={String(form.adRotationPool ?? "{}")} onChange={(e) => set("adRotationPool", e.target.value)} spellCheck={false}
            placeholder={`{
  "story": ["adsterra-health", "adsense-default", "adsterra-tech"],
  "jobs": ["adsterra-jobs", "jobs-house"]
}`} />
        </Field>
        <p className="text-xs text-mute">If pool is empty, all enabled networks that have code for that placement are rotated. Network ids must match Advertising → Networks JSON.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-contextual-relevant-ads" className="scroll-mt-28 text-base font-bold text-ink">Contextual / relevant ads</h3>
        <p className="text-sm text-mute">
          Match article category or keywords to ad networks (e.g. health story → health Adsterra zone).
          Job pages can show more openings in the same field (e.g. ICT → more ICT jobs).
        </p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.contextualAdsEnabled ?? true)} onChange={(e) => set("contextualAdsEnabled", e.target.checked)} /> Enable contextual network ads on stories</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.relatedJobsAdsEnabled ?? true)} onChange={(e) => set("relatedJobsAdsEnabled", e.target.checked)} /> Show related jobs on job pages</label>
        <Field label="Related jobs limit"><input className={inputClass} type="number" value={String(form.relatedJobsAdsLimit ?? 4)} onChange={(e) => set("relatedJobsAdsLimit", Number(e.target.value))} /></Field>
        <Field label="Category / keyword → network map (JSON)">
          <textarea className={areaClass} rows={8} value={String(form.contextualAdsMap ?? "{}")} onChange={(e) => set("contextualAdsMap", e.target.value)} spellCheck={false}
            placeholder={`{
  "health": { "networkId": "adsterra-health", "placement": "story", "keywords": ["health","hospital","clinic"] },
  "tech": { "networkId": "adsterra-tech", "keywords": ["ict","software","developer"] },
  "DEFAULT": { "networkId": "adsense-default", "placement": "story" }
}`} />
        </Field>
        <p className="text-xs text-mute">networkId must match an id in Desk → Advertising → Networks JSON. Keywords are matched against the article title and body.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-jobs-monetisation-ads" className="scroll-mt-28 text-base font-bold text-ink">Jobs monetisation &amp; ads</h3>
        <p className="text-sm text-mute">Charge for job posts / premium placement, and show ads between listings on the jobs board.</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.jobsAdsEnabled)} onChange={(e) => set("jobsAdsEnabled", e.target.checked)} /> Show ads between job listings</label>
        <Field label="Insert ad every N jobs"><input className={inputClass} type="number" value={String(form.jobsAdsEveryN ?? 3)} onChange={(e) => set("jobsAdsEveryN", Number(e.target.value))} /></Field>
        <Field label="AdSense slot ID (uses site AdSense client)"><input className={inputClass} value={String(form.jobsAdsenseSlot ?? "")} onChange={(e) => set("jobsAdsenseSlot", e.target.value)} placeholder="1234567890" /></Field>
        <Field label="Or custom ad HTML (house / direct sold ads)"><textarea className={areaClass} rows={3} value={String(form.jobsAdHtml ?? "")} onChange={(e) => set("jobsAdHtml", e.target.value)} placeholder="<a href=...><img .../></a>" /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.jobPostRequiresPayment)} onChange={(e) => set("jobPostRequiresPayment", e.target.checked)} /> Require payment before a job goes live</label>
        <Field label="Standard job post fee (cents)"><input className={inputClass} type="number" value={String(form.jobPostFeeCents ?? 0)} onChange={(e) => set("jobPostFeeCents", Number(e.target.value))} /></Field>
        <Field label="Premium placement fee (cents)"><input className={inputClass} type="number" value={String(form.jobPremiumFeeCents ?? 0)} onChange={(e) => set("jobPremiumFeeCents", Number(e.target.value))} /></Field>
        <Field label="Premium placement duration (days)"><input className={inputClass} type="number" value={String(form.jobPremiumDays ?? 14)} onChange={(e) => set("jobPremiumDays", Number(e.target.value))} /></Field>
        <p className="text-xs text-mute">Premium jobs sort first on the board. Enable site-wide AdSense under Advertising settings for AdSense slots to render.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-employer-premium-job-expiry" className="scroll-mt-28 text-base font-bold text-ink">Employer premium &amp; job expiry</h3>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.employerPremiumEnabled ?? true)} onChange={(e) => set("employerPremiumEnabled", e.target.checked)} /> Employer premium dashboard</label>
        <Field label="Premium plans (JSON)"><textarea className={areaClass} rows={3} value={String(form.employerPremiumPlans ?? "")} onChange={(e) => set("employerPremiumPlans", e.target.value)}
          placeholder='[{"id":"month","label":"1 month","days":30,"priceCents":500000}]' /></Field>
        <Field label="Default job expiry (days)"><input className={inputClass} type="number" value={String(form.jobDefaultExpiryDays ?? 30)} onChange={(e) => set("jobDefaultExpiryDays", Number(e.target.value))} /></Field>
        <Field label="Near-expiry warning (days)"><input className={inputClass} type="number" value={String(form.jobNearExpiryDays ?? 7)} onChange={(e) => set("jobNearExpiryDays", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.autoShortlistEnabled ?? true)} onChange={(e) => set("autoShortlistEnabled", e.target.checked)} /> Auto shortlist / reject by match score</label>
        <Field label="Shortlist at score ≥"><input className={inputClass} type="number" value={String(form.autoShortlistMinScore ?? 70)} onChange={(e) => set("autoShortlistMinScore", Number(e.target.value))} /></Field>
        <Field label="Auto-reject below score"><input className={inputClass} type="number" value={String(form.autoRejectBelowScore ?? 65)} onChange={(e) => set("autoRejectBelowScore", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.autoShortlistEmailEnabled ?? true)} onChange={(e) => set("autoShortlistEmailEnabled", e.target.checked)} /> Email shortlisted applicants</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.autoRejectEmailEnabled ?? true)} onChange={(e) => set("autoRejectEmailEnabled", e.target.checked)} /> Email non-qualifying applicants</label>
        <Field label="Shortlist email template ({jobTitle})"><textarea className={areaClass} rows={2} value={String(form.shortlistEmailTemplate ?? "")} onChange={(e) => set("shortlistEmailTemplate", e.target.value)} /></Field>
        <Field label="Reject email template ({jobTitle})"><textarea className={areaClass} rows={2} value={String(form.rejectEmailTemplate ?? "")} onChange={(e) => set("rejectEmailTemplate", e.target.value)} /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-article-uniqueness-content-apis" className="scroll-mt-28 text-base font-bold text-ink">Article uniqueness &amp; content APIs</h3>
        <p className="text-sm text-mute">Check plagiarism, AI content and uniqueness via admin-configured APIs. Auto-approve only when all gates pass (including required images and spelling limits).</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.contentCheckEnabled ?? true)} onChange={(e) => set("contentCheckEnabled", e.target.checked)} /> Enable content checks on submit</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.contentCheckOnSubmit ?? true)} onChange={(e) => set("contentCheckOnSubmit", e.target.checked)} /> Run external API on submit</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.contentAutoApprove)} onChange={(e) => set("contentAutoApprove", e.target.checked)} /> Auto-approve when unique, low plagiarism, spelling OK and images OK</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.contentRequireImages ?? true)} onChange={(e) => set("contentRequireImages", e.target.checked)} /> Require images in article</label>
        <Field label="Minimum images"><input className={inputClass} type="number" value={String(form.contentMinImages ?? 1)} onChange={(e) => set("contentMinImages", Number(e.target.value))} /></Field>
        <Field label="Max plagiarism %"><input className={inputClass} type="number" value={String(form.contentMaxPlagiarismPct ?? 15)} onChange={(e) => set("contentMaxPlagiarismPct", Number(e.target.value))} /></Field>
        <Field label="Min uniqueness %"><input className={inputClass} type="number" value={String(form.contentMinUniquenessPct ?? 85)} onChange={(e) => set("contentMinUniquenessPct", Number(e.target.value))} /></Field>
        <Field label="Max AI content %"><input className={inputClass} type="number" value={String(form.contentMaxAiPct ?? 40)} onChange={(e) => set("contentMaxAiPct", Number(e.target.value))} /></Field>
        <Field label="Max spelling issues"><input className={inputClass} type="number" value={String(form.contentSpellMaxIssues ?? 5)} onChange={(e) => set("contentSpellMaxIssues", Number(e.target.value))} /></Field>
        <Field label="Provider">
          <select className={inputClass} value={String(form.contentProvider ?? "none")} onChange={(e) => set("contentProvider", e.target.value)}>
            <option value="none">None (local checks only)</option>
            <option value="copyscape">Copyscape Premium</option>
            <option value="originality">Originality.ai</option>
            <option value="copyleaks">Copyleaks</option>
            <option value="gptzero">GPTZero</option>
            <option value="custom">Custom API URL</option>
          </select>
        </Field>
        <Field label="API username / email (Copyscape / Copyleaks)"><input className={inputClass} value={String(form.contentApiUsername ?? "")} onChange={(e) => set("contentApiUsername", e.target.value)} /></Field>
        <Field label="API key"><input className={inputClass} type="password" value={String(form.contentApiKey ?? "")} onChange={(e) => set("contentApiKey", e.target.value)} placeholder="••••••••" /></Field>
        <Field label="API secret (if required)"><input className={inputClass} type="password" value={String(form.contentApiSecret ?? "")} onChange={(e) => set("contentApiSecret", e.target.value)} placeholder="••••••••" /></Field>
        <Field label="API base URL (optional override / custom)"><input className={inputClass} value={String(form.contentApiBaseUrl ?? "")} onChange={(e) => set("contentApiBaseUrl", e.target.value)} placeholder="https://api.originality.ai/api/v3/scan" /></Field>
        <Field label="Extra JSON body (custom provider)"><textarea className={areaClass} rows={2} value={String(form.contentApiExtraJson ?? "{}")} onChange={(e) => set("contentApiExtraJson", e.target.value)} /></Field>
        <p className="text-xs text-mute">Keys are stored in the database and never hardcoded. Test credentials with your provider’s dashboard. Custom provider must return JSON with plagiarism_pct, uniqueness_pct and/or ai_pct.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-jobs-cv-match" className="scroll-mt-28 text-base font-bold text-ink">Jobs + CV match</h3>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.jobCvPopupEnabled ?? true)} onChange={(e) => set("jobCvPopupEnabled", e.target.checked)} /> Show CV popup on job pages</label>
        <Field label="Popup message"><textarea className={areaClass} rows={2} value={String(form.jobCvPopupText ?? "")} onChange={(e) => set("jobCvPopupText", e.target.value)} /></Field>
        <Field label="Apply recommended at score %"><input className={inputClass} type="number" value={String(form.cvMatchApplyMin ?? 70)} onChange={(e) => set("cvMatchApplyMin", Number(e.target.value))} /></Field>
        <Field label="Revamp recommended below %"><input className={inputClass} type="number" value={String(form.cvMatchRevampBelow ?? 65)} onChange={(e) => set("cvMatchRevampBelow", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.requirePaidCvToApply ?? true)} onChange={(e) => set("requirePaidCvToApply", e.target.checked)} /> Require paid CV to submit application via site</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.coverLetterEnabled ?? true)} onChange={(e) => set("coverLetterEnabled", e.target.checked)} /> Enable cover letters</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.coverLetterFree)} onChange={(e) => set("coverLetterFree", e.target.checked)} /> Cover letters free</label>
        <Field label="Cover letter price (cents)"><input className={inputClass} type="number" value={String(form.coverLetterPriceCents ?? 150000)} onChange={(e) => set("coverLetterPriceCents", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.cvBuilderFree)} onChange={(e) => set("cvBuilderFree", e.target.checked)} /> CV builder free (no paywall)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.cvBuilderAdsEnabled ?? true)} onChange={(e) => set("cvBuilderAdsEnabled", e.target.checked)} /> Show ads on CV builder page</label>
        <p className="text-xs text-mute">When enabled, the public CV builder shows rotating house/network ads. Turn off for a distraction-free builder.</p>
        <div className="rounded border border-line p-3 space-y-3">
          <p className="text-sm font-semibold">Currency &amp; exchange rates</p>
          <p className="text-xs text-mute">
            Site services use the base currency. Each member is shown amounts in their country currency when rates are available.
            Live rates come from a free API; optional manual overrides win over the API.
          </p>
          <Field label="Site base currency (e.g. KES, USD, EUR)">
            <input className={inputClass} value={String(form.fxBaseCurrency ?? "KES")} onChange={(e) => set("fxBaseCurrency", e.target.value.toUpperCase())} placeholder="KES" />
          </Field>
          <Field label="FX rates API URL (free, no key — open.er-api.com or frankfurter.app)">
            <input className={inputClass} value={String(form.fxApiUrl ?? "")} onChange={(e) => set("fxApiUrl", e.target.value)} placeholder="https://open.er-api.com/v6/latest/KES" />
          </Field>
          <Field label="Manual rate overrides (JSON — 1 base = N foreign)">
            <textarea
              className={areaClass + " font-mono text-xs"}
              rows={3}
              value={String(form.fxManualRates ?? "{}")}
              onChange={(e) => set("fxManualRates", e.target.value)}
              placeholder='{"USD":0.0077,"EUR":0.0071,"GBP":0.0060}'
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={btnLine}
              onClick={() => void (async () => {
                try {
                  const { refreshFxRatesFn } = await import("@/lib/news/fx");
                  const r = await refreshFxRatesFn();
                  alert(`FX refreshed · base ${r.base} · ${Object.keys(r.rates || {}).length} rates · source ${r.source}`);
                } catch (e) {
                  alert(e instanceof Error ? e.message : "Refresh failed");
                }
              })()}
            >
              Refresh live rates now
            </button>
            <button
              type="button"
              className={btnLine}
              onClick={() => void (async () => {
                try {
                  const { saveManualFxRatesFn } = await import("@/lib/news/fx");
                  const r = await saveManualFxRatesFn({ data: { ratesJson: String(form.fxManualRates || "{}") } });
                  alert(`Saved ${Object.keys(r.rates || {}).length} manual rate(s)`);
                } catch (e) {
                  alert(e instanceof Error ? e.message : "Save failed");
                }
              })()}
            >
              Save manual overrides
            </button>
          </div>
        </div>
        <Field label="Country → payment methods (JSON)"><textarea className={areaClass} rows={3} value={String(form.countryPaymentMap ?? "")} onChange={(e) => set("countryPaymentMap", e.target.value)}
          placeholder='{"KE":["mpesa","paypal","bank"],"DEFAULT":["paypal","bank"]}' /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-kra-tax-receipts" className="scroll-mt-28 text-base font-bold text-ink">KRA tax &amp; receipts</h3>
        <p className="text-sm text-mute">Kenya VAT (standard 16%) on payments. Tax invoices emailed with logo and stamp. Optional eTIMS submission when you have KRA credentials.</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.taxEnabled ?? true)} onChange={(e) => set("taxEnabled", e.target.checked)} /> Enable tax invoices on paid orders</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.taxPricesIncludeVat ?? true)} onChange={(e) => set("taxPricesIncludeVat", e.target.checked)} /> Listed prices include VAT</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.receiptEmailEnabled ?? true)} onChange={(e) => set("receiptEmailEnabled", e.target.checked)} /> Email tax receipt automatically after payment</label>
        <Field label="VAT rate (basis points, 1600 = 16%)"><input className={inputClass} type="number" value={String(form.taxVatRateBps ?? 1600)} onChange={(e) => set("taxVatRateBps", Number(e.target.value))} /></Field>
        <Field label="KRA PIN"><input className={inputClass} value={String(form.kraPin ?? "")} onChange={(e) => set("kraPin", e.target.value)} placeholder="P000000000X" /></Field>
        <Field label="VAT registration number (if any)"><input className={inputClass} value={String(form.kraVatNumber ?? "")} onChange={(e) => set("kraVatNumber", e.target.value)} /></Field>
        <Field label="Legal company name"><input className={inputClass} value={String(form.companyLegalName ?? "")} onChange={(e) => set("companyLegalName", e.target.value)} /></Field>
        <Field label="Registered address"><textarea className={areaClass} rows={2} value={String(form.companyAddress ?? "")} onChange={(e) => set("companyAddress", e.target.value)} /></Field>
        <Field label="Logo URL (on receipts)"><input className={inputClass} value={String(form.companyLogoUrl ?? "")} onChange={(e) => set("companyLogoUrl", e.target.value)} /></Field>
        <Field label="Official stamp image URL"><input className={inputClass} value={String(form.companyStampUrl ?? "")} onChange={(e) => set("companyStampUrl", e.target.value)} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.etimsEnabled)} onChange={(e) => set("etimsEnabled", e.target.checked)} /> Enable eTIMS submission</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form.etimsAutoSubmit)} onChange={(e) => set("etimsAutoSubmit", e.target.checked)} /> Auto-submit invoices to KRA eTIMS (else admin submits manually)</label>
        <Field label="eTIMS API base URL"><input className={inputClass} value={String(form.etimsApiBase ?? "")} onChange={(e) => set("etimsApiBase", e.target.value)} /></Field>
        <Field label="eTIMS username"><input className={inputClass} value={String(form.etimsUsername ?? "")} onChange={(e) => set("etimsUsername", e.target.value)} /></Field>
        <Field label="eTIMS password"><input className={inputClass} type="password" value={String(form.etimsPassword ?? "")} onChange={(e) => set("etimsPassword", e.target.value)} placeholder="••••••••" /></Field>
        <Field label="Branch ID"><input className={inputClass} value={String(form.etimsBranchId ?? "00")} onChange={(e) => set("etimsBranchId", e.target.value)} /></Field>
        <Field label="Device serial (if required)"><input className={inputClass} value={String(form.etimsDeviceSerial ?? "")} onChange={(e) => set("etimsDeviceSerial", e.target.value)} /></Field>
        <p className="text-xs text-mute">SMTP must be configured for email receipts. eTIMS requires official KRA OSCU/VSCU onboarding — use sandbox URL until certified. Consult your tax advisor for registration thresholds and filing.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-premium-services-payments" className="scroll-mt-28 text-base font-bold text-ink">Premium services payments</h3>
        <p className="text-sm text-mute">When M-Pesa STK confirms payment, unlock service downloads without manual admin approval.</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.servicesAutoConfirm ?? true)} onChange={(e) => set("servicesAutoConfirm", e.target.checked)} />
          Auto-confirm service orders when M-Pesa payment succeeds
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.servicesAutoDownload ?? true)} onChange={(e) => set("servicesAutoDownload", e.target.checked)} />
          Auto-start CV download after payment is confirmed
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.paypalAutoConfirmServices ?? true)} onChange={(e) => set("paypalAutoConfirmServices", e.target.checked)} />
          Auto-confirm service orders when PayPal capture succeeds
        </label>
        <Field label="Service payment methods (JSON array)">
          <input className={inputClass} value={String(form.servicePaymentMethods ?? '["mpesa","paypal","bank"]')} onChange={(e) => set("servicePaymentMethods", e.target.value)}
            placeholder='["mpesa","paypal","bank","usdt"]' />
        </Field>
        <p className="text-xs text-mute">Customers only see methods listed here. Configure M-Pesa and PayPal credentials above / in monetization settings. Receiving accounts are under Receiving accounts.</p>
        <Field label="CV section order (JSON array — add/remove/reorder keys)">
          <textarea className={areaClass} rows={3} value={String(form.cvSectionOrder ?? "")} onChange={(e) => set("cvSectionOrder", e.target.value)}
            placeholder='["header","summary","skillsProfile","experience","competence","education","languages","certifications","referees"]' />
        </Field>
        <p className="text-xs text-mute">Keys: header, summary, skillsProfile, experience, competence, education, languages, certifications, referees. Remove a key to hide that block from the template; reorder to change sequence.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-analytics-codes" className="scroll-mt-28 text-base font-bold text-ink">Analytics codes</h3>
        <p className="text-sm text-mute">Google Analytics and GTM are above. Add extra scripts or pixels here.</p>
        <Field label="Facebook Pixel ID"><input className={inputClass} value={String(form.facebookPixelId ?? "")} onChange={(e) => set("facebookPixelId", e.target.value)} /></Field>
        <Field label="Microsoft Clarity project ID"><input className={inputClass} value={String(form.clarityProjectId ?? "")} onChange={(e) => set("clarityProjectId", e.target.value)} /></Field>
        <Field label="Custom head HTML / scripts"><textarea className={areaClass} rows={3} value={String(form.analyticsCustomHead ?? "")} onChange={(e) => set("analyticsCustomHead", e.target.value)} placeholder="Paste additional tracking scripts for &lt;head&gt;" /></Field>
        <Field label="Custom body HTML / scripts"><textarea className={areaClass} rows={3} value={String(form.analyticsCustomBody ?? "")} onChange={(e) => set("analyticsCustomBody", e.target.value)} placeholder="Scripts to inject before &lt;/body&gt;" /></Field>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm space-y-4">
        <h3 id="ss-image-uploads" className="scroll-mt-28 text-base font-bold text-ink">Image uploads</h3>
        <p className="text-sm text-mute">
          Authors can attach photos to stories. Enable URL paste, direct file upload (S3-compatible), or both.
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.allowImageUrls !== false} onChange={(e) => set("allowImageUrls", e.target.checked)} />
          Allow image URLs (paste external links)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.allowImageUploads)} onChange={(e) => set("allowImageUploads", e.target.checked)} />
          Allow image uploads from phone/computer for posts, logos, and profile photos (stored on this server)
        </label>
        <Field label="Max upload size (MB)">
          <input className={inputClass} type="number" min={1} max={20} value={Number(form.maxUploadMb ?? 4)} onChange={(e) => set("maxUploadMb", Number(e.target.value))} />
        </Field>
        <p className="text-xs text-mute pt-1">S3-compatible storage (AWS S3, Cloudflare R2, DigitalOcean Spaces, MinIO…)</p>
        <Field label="S3 endpoint URL">
          <input className={inputClass} value={String(form.s3Endpoint ?? "")} onChange={(e) => set("s3Endpoint", e.target.value)} placeholder="https://xxx.r2.cloudflarestorage.com" />
        </Field>
        <Field label="Bucket name">
          <input className={inputClass} value={String(form.s3Bucket ?? "")} onChange={(e) => set("s3Bucket", e.target.value)} />
        </Field>
        <Field label="Region">
          <input className={inputClass} value={String(form.s3Region ?? "auto")} onChange={(e) => set("s3Region", e.target.value)} placeholder="auto or us-east-1" />
        </Field>
        <Field label="Access key">
          <input className={inputClass} value={String(form.s3AccessKey ?? "")} onChange={(e) => set("s3AccessKey", e.target.value)} />
        </Field>
        <Field label="Secret key">
          <input className={inputClass} type="password" value={String(form.s3SecretKey ?? "")} onChange={(e) => set("s3SecretKey", e.target.value)} />
        </Field>
        <Field label="Public base URL (CDN or bucket public URL)">
          <input className={inputClass} value={String(form.s3PublicBase ?? "")} onChange={(e) => set("s3PublicBase", e.target.value)} placeholder="https://cdn.example.com" />
        </Field>
      </div>

      <button type="button" className={btnClass} disabled={busy} onClick={() => void save()}>
        Save all settings
      </button>
        </div>
      </div>
    </div>
  );
}


function AffiliatesTab() {
  const [links, setLinks] = useState<{ id: string; code: string; title: string; destinationUrl: string; network: string; clicks: number; enabled: boolean }[]>([]);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [url, setUrl] = useState("");
  const [network, setNetwork] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const { affiliateLinksFn } = await import("@/lib/news/api-functions");
      setLinks(await affiliateLinksFn());
    } catch {
      setLinks([]);
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function save() {
    setBusy(true); setError(""); setNote("");
    try {
      const { saveAffiliateLinkFn } = await import("@/lib/news/api-functions");
      const res = await saveAffiliateLinkFn({
        data: { title, code: code || undefined, destinationUrl: url, network, enabled: true },
      });
      setNote((res as any)?.message || "Saved.");
      setTitle(""); setCode(""); setUrl(""); setNetwork("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl">Affiliate links</h2>
        <p className="mt-2 text-sm text-mute">
          Create tracked short links. Use <code className="text-ink">/go/your-code</code> in articles.
          Clicks are counted. Add a disclosure in the article (e.g. “This post contains affiliate links”).
        </p>
      </div>
      {error ? <p className="text-sm text-claret">{error}</p> : null}
      {note ? <p className="text-sm">{note}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Jumia phone deal" /></Field>
        <Field label="Short code (optional)"><input className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} placeholder="jumia-phone" /></Field>
        <Field label="Destination URL"><input className={inputClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." /></Field>
        <Field label="Network"><input className={inputClass} value={network} onChange={(e) => setNetwork(e.target.value)} placeholder="Jumia / Amazon / ClickBank" /></Field>
      </div>
      <button type="button" className={btnClass} disabled={busy || !title || !url} onClick={() => void save()}>
        Save affiliate link
      </button>
      <ul className="divide-y divide-line border-y border-line">
        {links.length === 0 ? <li className="py-3 text-sm text-mute">No affiliate links yet.</li> : null}
        {links.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
            <div>
              <p className="font-semibold">{l.title} <span className="font-normal text-mute">· {l.network || "general"}</span></p>
              <p className="text-mute">
                Short: <code className="text-ink">/go/{l.code}</code> · {l.clicks} clicks
              </p>
              <p className="truncate text-xs text-mute max-w-xl">{l.destinationUrl}</p>
            </div>
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                void (async () => {
                  const { deleteAffiliateLinkFn } = await import("@/lib/news/api-functions");
                  await deleteAffiliateLinkFn({ data: l.id });
                  await refresh();
                })()
              }
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <div className="rounded border border-line p-4 text-sm text-mute">
        <p className="font-semibold text-ink">How to use in a story</p>
        <p className="mt-1">In Markdown: <code className="text-ink">[Buy on Jumia](/go/jumia-phone)</code></p>
        <p className="mt-1">Recommended disclosure at top or bottom of sponsored-style posts.</p>
      </div>
    </section>
  );
}



function JobCategoriesAdminPanel({ onChanged }: { onChanged?: () => void }) {
  const [rows, setRows] = useState<{ id: string; name: string; slug?: string }[]>([]);
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { jobMetaFn } = await import("@/lib/news/api-functions");
      const m = await jobMetaFn();
      setRows(Array.isArray((m as any)?.categories) ? (m as any).categories : []);
    } catch {
      setRows([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <p className="font-semibold">Job categories</p>
      <p className="text-xs text-mute">Managed here only — not hardcoded on the public jobs board.</p>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      <ul className="divide-y divide-line text-sm">
        {rows.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{c.name}</span>
            <button
              type="button"
              className={btnLine + " text-xs"}
              onClick={() => {
                if (!confirm(`Delete category “${c.name}”?`)) return;
                void (async () => {
                  const { deleteJobCategoryFn } = await import("@/lib/news/api-functions");
                  await deleteJobCategoryFn({ data: { id: c.id } });
                  setMsg("Category deleted.");
                  await load();
                  onChanged?.();
                })();
              }}
            >
              Delete
            </button>
          </li>
        ))}
        {rows.length === 0 ? <li className="py-2 text-mute">No categories yet.</li> : null}
      </ul>
      <div className="flex flex-wrap gap-2">
        <input className={inputClass} placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputClass + " w-24"} placeholder="Sort" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        <button
          type="button"
          className={btnClass}
          disabled={busy || !name.trim()}
          onClick={() => {
            setBusy(true);
            void (async () => {
              try {
                const { saveJobCategoryFn } = await import("@/lib/news/api-functions");
                await saveJobCategoryFn({
                  data: { name: name.trim(), sortOrder: Number(sortOrder) || 0, active: true },
                });
                setName("");
                setMsg("Category saved.");
                await load();
                onChanged?.();
              } catch (e) {
                setMsg(e instanceof Error ? e.message : "Save failed");
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          Save category
        </button>
      </div>
    </div>
  );
}

function CareerResourcesAdminPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [href, setHref] = useState("");
  const [category, setCategory] = useState("guides");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { listCareerResourcesFn } = await import("@/lib/news/api-functions");
      const r = await listCareerResourcesFn({ data: { all: true } });
      setRows(r.resources || []);
    } catch {
      setRows([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <p className="font-semibold">Career Resources hub</p>
      <p className="text-xs text-mute">Public page /career-resources — add links (CV builder, guides, etc.). Nothing is hardcoded.</p>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      <ul className="divide-y divide-line text-sm">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>
              <strong>{r.title}</strong> · {r.category} · {r.href}
            </span>
            <button
              type="button"
              className={btnLine + " text-xs"}
              onClick={() => {
                void (async () => {
                  const { adminDeleteCareerResourceFn } = await import("@/lib/news/api-functions");
                  await adminDeleteCareerResourceFn({ data: { id: r.id } });
                  setMsg("Removed.");
                  await load();
                })();
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <Field label="Title">
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Summary">
        <input className={inputClass} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </Field>
      <Field label="Link URL">
        <input className={inputClass} value={href} onChange={(e) => setHref(e.target.value)} placeholder="/services/cv-builder" />
      </Field>
      <Field label="Category label">
        <input className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)} />
      </Field>
      <button
        type="button"
        className={btnClass}
        disabled={busy || !title.trim() || !href.trim()}
        onClick={() => {
          setBusy(true);
          void (async () => {
            try {
              const { adminSaveCareerResourceFn } = await import("@/lib/news/api-functions");
              await adminSaveCareerResourceFn({
                data: { title, summary, href, category, active: true },
              });
              setTitle("");
              setSummary("");
              setHref("");
              setMsg("Resource saved.");
              await load();
            } catch (e) {
              setMsg(e instanceof Error ? e.message : "Save failed");
            } finally {
              setBusy(false);
            }
          })();
        }}
      >
        Save resource
      </button>
    </div>
  );
}

function JobsDesk() {
  const [sub, setSub] = useState<"post" | "mine" | "applicants" | "interviews" | "company" | "resume" | "admin">("post");
  const [meta, setMeta] = useState<{ categories: { id: string; name: string }[]; cities: { id: string; name: string }[] }>({
    categories: [],
    cities: [],
  });
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [myApps, setMyApps] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [cityId, setCityId] = useState("");
  const [employmentType, setEmploymentType] = useState("full_time");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isBoosted, setIsBoosted] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [editJobId, setEditJobId] = useState("");
  const [status, setStatus] = useState("published");
  const [applyMode, setApplyMode] = useState("internal");
  const [applyEmail, setApplyEmail] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyAbout, setCompanyAbout] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [skills, setSkills] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeQ, setResumeQ] = useState("");
  const [resumes, setResumes] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [interviewAppId, setInterviewAppId] = useState("");
  const [interviewAt, setInterviewAt] = useState("");
  const [interviewLoc, setInterviewLoc] = useState("");

  const categories = Array.isArray(meta?.categories) ? meta.categories : [];
  const cities = Array.isArray(meta?.cities) ? meta.cities : [];
  const safeJobs = Array.isArray(myJobs) ? myJobs : [];
  const safeApps = Array.isArray(apps) ? apps : [];
  const safeInterviews = Array.isArray(interviews) ? interviews : [];
  const safeMyApps = Array.isArray(myApps) ? myApps : [];
  const safeResumes = Array.isArray(resumes) ? resumes : [];

  async function refresh() {
    setError("");
    try {
      const { jobMetaFn, myJobsFn, companyApplicationsFn, interviewsFn, myApplicationsFn } = await import(
        "@/lib/news/api-functions"
      );
      const [m, jobs, applications, ivs, mine] = await Promise.all([
        jobMetaFn().catch(() => null),
        myJobsFn().catch(() => []),
        companyApplicationsFn().catch(() => []),
        interviewsFn({ data: "company" }).catch(() => []),
        myApplicationsFn().catch(() => []),
      ]);
      setMeta({
        categories: Array.isArray((m as any)?.categories) ? (m as any).categories : [],
        cities: Array.isArray((m as any)?.cities) ? (m as any).cities : [],
      });
      setMyJobs(Array.isArray(jobs) ? jobs : []);
      setApps(Array.isArray(applications) ? applications : []);
      setInterviews(Array.isArray(ivs) ? ivs : []);
      setMyApps(Array.isArray(mine) ? mine : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load jobs data");
      setMeta({ categories: [], cities: [] });
      setMyJobs([]);
      setApps([]);
      setInterviews([]);
      setMyApps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  function resetForm() {
    setEditJobId("");
    setTitle("");
    setDescription("");
    setRequirements("");
    setCategoryId("");
    setCityId("");
    setEmploymentType("full_time");
    setSalaryMin("");
    setSalaryMax("");
    setIsPremium(false);
    setIsUrgent(false);
    setIsBoosted(false);
    setDeadline("");
    setExpiresAt("");
    setStatus("published");
    setApplyMode("internal");
    setApplyEmail("");
    setApplyUrl("");
  }

  function loadJobIntoForm(j: any) {
    setEditJobId(j.id || "");
    setTitle(j.title || "");
    setDescription(j.description || "");
    setRequirements(j.requirements || "");
    setCategoryId(j.categoryId || j.category_id || "");
    setCityId(j.cityId || j.city_id || "");
    setEmploymentType(j.employmentType || j.employment_type || "full_time");
    setSalaryMin(j.salaryMin != null ? String(j.salaryMin) : j.salary_min != null ? String(j.salary_min) : "");
    setSalaryMax(j.salaryMax != null ? String(j.salaryMax) : j.salary_max != null ? String(j.salary_max) : "");
    setIsPremium(Boolean(j.isPremium || j.is_premium));
    setIsUrgent(Boolean(j.isUrgent || j.is_urgent));
    setIsBoosted(Boolean(j.isBoosted || j.is_boosted));
    setDeadline((j.applicationDeadline || j.application_deadline || "").toString().slice(0, 10));
    setExpiresAt((j.expiresAt || j.expires_at || "").toString().slice(0, 10));
    setStatus(j.status || "published");
    setApplyMode(j.applyMode || j.apply_mode || "internal");
    setApplyEmail(j.applyEmail || j.apply_email || "");
    setApplyUrl(j.applyUrl || j.apply_url || "");
    setSub("post");
    setNote("");
    setError("");
  }

  async function handleSaveJob() {
    if (!title.trim()) {
      setError("Job title is required.");
      return;
    }
    setBusy(true);
    setError("");
    setNote("");
    try {
      const { saveJobFn } = await import("@/lib/news/api-functions");
      await saveJobFn({
        data: {
          id: editJobId || undefined,
          title: title.trim(),
          description,
          requirements,
          categoryId: categoryId || undefined,
          cityId: cityId || undefined,
          employmentType,
          salaryMin: salaryMin ? Number(salaryMin) : undefined,
          salaryMax: salaryMax ? Number(salaryMax) : undefined,
          isPremium,
          isUrgent,
          isBoosted,
          applicationDeadline: deadline || undefined,
          expiresAt: expiresAt || undefined,
          status,
          applyMode,
          applyEmail: applyEmail || undefined,
          applyUrl: applyUrl || undefined,
        },
      });
      setNote(editJobId ? "Job updated." : "Job published.");
      resetForm();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save job");
    } finally {
      setBusy(false);
    }
  }

  const tabs: { key: typeof sub; label: string }[] = [
    { key: "post", label: "Post job" },
    { key: "mine", label: "My jobs" },
    { key: "applicants", label: "Applicants" },
    { key: "interviews", label: "Interviews" },
    { key: "company", label: "Company" },
    { key: "resume", label: "My resume" },
    { key: "admin", label: "Categories / cities" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Jobs</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
          Post jobs, manage applicants, schedule interviews, and update company or resume profiles.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setSub(t.key);
              setNote("");
              setError("");
            }}
            className={
              "rounded-lg px-3.5 py-2 text-sm font-medium transition " +
              (sub === t.key
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-50 text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-slate-900")
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {note ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          {note}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800">
          {error}
        </div>
      ) : null}
      {loading ? <p className="text-sm text-slate-500">Loading jobs data…</p> : null}

      {/* Post / Edit */}
      {sub === "post" ? (
        <div className="space-y-5 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              {editJobId ? "Edit job" : "Create a new job"}
            </h3>
            {editJobId ? (
              <button type="button" className={btnLine + " text-xs"} onClick={resetForm}>
                Cancel edit
              </button>
            ) : null}
          </div>
          {editJobId ? (
            <p className="text-xs text-slate-400">Editing job {String(editJobId).slice(0, 8)}…</p>
          ) : null}

          <Field label="Job title">
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Backend Engineer"
            />
          </Field>
          <Field label="Description (Markdown)">
            <textarea
              className={areaClass}
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Role overview, responsibilities, team…"
            />
          </Field>
          <Field label="Requirements">
            <textarea
              className={areaClass}
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Must-have skills, experience, education…"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="City">
              <select className={inputClass} value={cityId} onChange={(e) => setCityId(e.target.value)}>
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Employment type">
              <select
                className={inputClass}
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
            </Field>
            <Field label="Status">
              <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
              </select>
            </Field>
            <Field label="Salary min (monthly)">
              <input
                className={inputClass}
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="0"
              />
            </Field>
            <Field label="Salary max (monthly)">
              <input
                className={inputClass}
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="0"
              />
            </Field>
          </div>

          <Field label="How candidates apply">
            <select className={inputClass} value={applyMode} onChange={(e) => setApplyMode(e.target.value)}>
              <option value="internal">On Ledgerline only</option>
              <option value="email">Email only</option>
              <option value="url">Company website only</option>
              <option value="both">Ledgerline + email/website</option>
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Application email (optional)">
              <input
                className={inputClass}
                type="email"
                value={applyEmail}
                onChange={(e) => setApplyEmail(e.target.value)}
                placeholder="jobs@company.com"
              />
            </Field>
            <Field label="Application website URL (optional)">
              <input
                className={inputClass}
                value={applyUrl}
                onChange={(e) => setApplyUrl(e.target.value)}
                placeholder="https://company.com/careers/apply"
              />
            </Field>
            <Field label="Application deadline">
              <input className={inputClass} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </Field>
            <Field label="Listing expiry">
              <input className={inputClass} type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </Field>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-slate-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} />
              Premium listing
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isUrgent} onChange={(e) => setIsUrgent(e.target.checked)} />
              Mark urgent
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isBoosted} onChange={(e) => setIsBoosted(e.target.checked)} />
              Boost visibility
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" className={btnClass} disabled={busy} onClick={() => void handleSaveJob()}>
              {busy ? "Saving…" : editJobId ? "Update job" : "Publish job"}
            </button>
            {editJobId ? (
              <button type="button" className={btnLine} onClick={resetForm}>
                Clear form
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* My jobs */}
      {sub === "mine" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-semibold text-slate-900">Your job listings</h3>
            <p className="text-xs text-slate-500">{safeJobs.length} total</p>
          </div>
          <ul className="divide-y divide-slate-100">
            {safeJobs.length === 0 ? (
              <li className="px-5 py-8 text-center text-sm text-slate-500">No jobs yet. Create one from the Post job tab.</li>
            ) : (
              safeJobs.map((j) => (
                <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{j.title || "Untitled"}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {j.status || "—"} · {j.applicationCount ?? j.application_count ?? 0} applicants ·{" "}
                      {j.city || j.location || "—"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btnLine + " text-xs"} onClick={() => loadJobIntoForm(j)}>
                      Edit
                    </button>
                    <a
                      href={`/jobs/${j.slug || j.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className={btnLine + " text-xs no-underline"}
                    >
                      View
                    </a>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      {/* Applicants */}
      {sub === "applicants" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-semibold text-slate-900">Applicants</h3>
            <p className="text-xs text-slate-500">{safeApps.length} applications</p>
          </div>
          <ul className="divide-y divide-slate-100">
            {safeApps.length === 0 ? (
              <li className="px-5 py-8 text-center text-sm text-slate-500">No applicants yet.</li>
            ) : (
              safeApps.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {a.seekerName || a.applicantName || a.name || "Applicant"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {a.jobTitle || a.job_title || "Role"} · <span className="capitalize">{a.status || "pending"}</span>
                      {a.email ? ` · ${a.email}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() => {
                      setInterviewAppId(a.id);
                      setSub("interviews");
                    }}
                  >
                    Schedule interview
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      {/* Interviews */}
      {sub === "interviews" ? (
        <div className="space-y-5">
          <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <h3 className="text-sm font-semibold text-slate-900">Schedule interview</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Application ID">
                <input
                  className={inputClass}
                  value={interviewAppId}
                  onChange={(e) => setInterviewAppId(e.target.value)}
                  placeholder="From applicants list"
                />
              </Field>
              <Field label="Date & time">
                <input
                  className={inputClass}
                  type="datetime-local"
                  value={interviewAt}
                  onChange={(e) => setInterviewAt(e.target.value)}
                />
              </Field>
              <Field label="Location / meeting link">
                <input
                  className={inputClass}
                  value={interviewLoc}
                  onChange={(e) => setInterviewLoc(e.target.value)}
                  placeholder="Office or Zoom URL"
                />
              </Field>
            </div>
            <button
              type="button"
              className={btnClass}
              disabled={busy || !interviewAppId.trim() || !interviewAt}
              onClick={() => {
                setBusy(true);
                setError("");
                void (async () => {
                  try {
                    const { scheduleInterviewFn } = await import("@/lib/news/api-functions");
                    await scheduleInterviewFn({
                      data: {
                        applicationId: interviewAppId.trim(),
                        scheduledAt: interviewAt,
                        location: interviewLoc || undefined,
                      },
                    });
                    setNote("Interview scheduled.");
                    setInterviewAppId("");
                    setInterviewAt("");
                    setInterviewLoc("");
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Could not schedule");
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            >
              {busy ? "Saving…" : "Schedule"}
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">Upcoming interviews</h3>
            </div>
            <ul className="divide-y divide-slate-100">
              {safeInterviews.length === 0 ? (
                <li className="px-5 py-8 text-center text-sm text-slate-500">No interviews scheduled.</li>
              ) : (
                safeInterviews.map((i) => (
                  <li key={i.id} className="px-5 py-4">
                    <p className="font-medium text-slate-900">
                      {i.seekerName || i.applicantName || "Candidate"} — {i.jobTitle || "Role"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {i.scheduledAt || i.scheduled_at} · {i.status || "scheduled"} ·{" "}
                      {i.location || i.meetingUrl || i.meeting_url || "—"}
                    </p>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Company */}
      {sub === "company" ? (
        <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
          <h3 className="text-sm font-semibold text-slate-900">Company profile</h3>
          <Field label="Company name">
            <input className={inputClass} value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </Field>
          <Field label="Website">
            <input className={inputClass} value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} />
          </Field>
          <Field label="About">
            <textarea
              className={areaClass}
              rows={4}
              value={companyAbout}
              onChange={(e) => setCompanyAbout(e.target.value)}
            />
          </Field>
          <button
            type="button"
            className={btnClass}
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setError("");
              void (async () => {
                try {
                  const { companyProfileFn } = await import("@/lib/news/api-functions");
                  await companyProfileFn({ data: { companyName, companyWebsite, companyAbout } });
                  setNote("Company profile saved.");
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Save failed");
                } finally {
                  setBusy(false);
                }
              })();
            }}
          >
            {busy ? "Saving…" : "Save company profile"}
          </button>
        </div>
      ) : null}

      {/* Resume */}
      {sub === "resume" ? (
        <div className="space-y-5">
          <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900">My resume</h3>
            <p className="text-xs text-slate-500">
              Job seekers: save your resume so employers can find you and applications are faster.
            </p>
            <Field label="Skills (comma-separated)">
              <input className={inputClass} value={skills} onChange={(e) => setSkills(e.target.value)} />
            </Field>
            <Field label="Resume URL">
              <input className={inputClass} value={resumeUrl} onChange={(e) => setResumeUrl(e.target.value)} />
            </Field>
            <Field label="Resume text">
              <textarea
                className={areaClass}
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            </Field>
            <button
              type="button"
              className={btnClass}
              disabled={busy}
              onClick={() => {
                setBusy(true);
                setError("");
                void (async () => {
                  try {
                    const { seekerProfileFn } = await import("@/lib/news/api-functions");
                    await seekerProfileFn({ data: { skills, resumeUrl, resumeText } });
                    setNote("Resume profile saved.");
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Save failed");
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            >
              {busy ? "Saving…" : "Save resume"}
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="border-b border-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-900">My applications</h3>
            </div>
            <ul className="divide-y divide-slate-100">
              {safeMyApps.length === 0 ? (
                <li className="px-5 py-8 text-center text-sm text-slate-500">You have not applied to any roles yet.</li>
              ) : (
                safeMyApps.map((a) => (
                  <li key={a.id} className="px-5 py-3 text-sm">
                    <span className="font-medium text-slate-900">{a.jobTitle || a.job_title}</span>
                    <span className="text-slate-500">
                      {" "}
                      @ {a.companyName || a.company_name} · {a.status}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Admin */}
      {sub === "admin" ? (
        <div className="space-y-5">
          <JobCategoriesAdminPanel onChanged={() => void refresh()} />
          <CareerResourcesAdminPanel />
          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <p className="text-sm font-semibold text-slate-900">Add city</p>
            <button
              type="button"
              className={btnLine}
              onClick={() => {
                const name = prompt("City name");
                if (!name) return;
                void (async () => {
                  try {
                    const { saveJobCityFn } = await import("@/lib/news/api-functions");
                    await saveJobCityFn({ data: { name } });
                    setNote("City saved");
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Could not save city");
                  }
                })();
              }}
            >
              Add city
            </button>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <p className="text-sm font-semibold text-slate-900">Resume search</p>
            <div className="flex flex-wrap gap-2">
              <input
                className={inputClass + " min-w-[200px] flex-1"}
                value={resumeQ}
                onChange={(e) => setResumeQ(e.target.value)}
                placeholder="Skills or name"
              />
              <button
                type="button"
                className={btnLine}
                onClick={() =>
                  void (async () => {
                    try {
                      const { resumeSearchFn } = await import("@/lib/news/api-functions");
                      const r = await resumeSearchFn({ data: resumeQ });
                      setResumes(Array.isArray(r) ? r : (r as any)?.results || (r as any)?.resumes || []);
                    } catch {
                      setResumes([]);
                      setError("Resume search failed");
                    }
                  })()
                }
              >
                Search
              </button>
            </div>
            <ul className="divide-y divide-slate-100 text-sm">
              {safeResumes.length === 0 ? (
                <li className="py-3 text-slate-500">No results.</li>
              ) : (
                safeResumes.map((r) => (
                  <li key={r.userId || r.id} className="py-2">
                    {r.name || r.displayName} · {r.city || "—"} · {Array.isArray(r.skills) ? r.skills.join(", ") : r.skills}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </section>
  );
}


function PerformanceTab() {
  const [rows, setRows] = useState<
    { id: string; title: string; slug: string; category: string; status: string; views: number; shares: number; likes: number; comments: number; publishedOn: string }[]
  >([]);
  const [rules, setRules] = useState<{ categoryAllowlist: string[]; reviewMode: string; earningsDisabled: boolean; specialtyLabel?: string } | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    void (async () => {
      try {
        const [perf, pub] = await Promise.all([myContentPerformanceFn(), myPublishRulesFn()]);
        setRows(perf);
        setRules(pub as any);
      } catch (e: unknown) {
        setErr(e instanceof Error ? e.message : "Could not load performance.");
      }
    })();
  }, []);
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-2xl">Content performance</h2>
      <p className="text-sm text-mute">
        Views, shares, likes, and comments on your published work. Monetization follows LedgerlinePress rates
        {rules?.earningsDisabled ? " — earnings are currently disabled on your account." : "."}
      </p>
      {rules ? (
        <p className="text-sm border border-line bg-card p-3">
          Review mode: <strong>{rules.reviewMode}</strong>
          {rules.categoryAllowlist?.length ? (
            <> · Allowed sections: <strong>{rules.categoryAllowlist.join(", ")}</strong></>
          ) : (
            <> · All site sections</>
          )}
        </p>
      ) : null}
      {err ? <p className="text-sm font-semibold text-claret">{err}</p> : null}
      <div className="overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-card text-mute">
            <tr>
              <th className="p-2">Title</th>
              <th className="p-2">Section</th>
              <th className="p-2">Status</th>
              <th className="p-2">Views</th>
              <th className="p-2">Shares</th>
              <th className="p-2">Likes</th>
              <th className="p-2">Comments</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-line">
                <td className="p-2 font-medium">{r.title}</td>
                <td className="p-2">{r.category}</td>
                <td className="p-2">{r.status}</td>
                <td className="p-2">{r.views}</td>
                <td className="p-2">{r.shares}</td>
                <td className="p-2">{r.likes}</td>
                <td className="p-2">{r.comments}</td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td className="p-3 text-mute" colSpan={7}>
                  No stories yet. Publish from the Stories tab.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ContributorsAdmin() {
  const [items, setItems] = useState<
    {
      userId: string;
      displayName: string;
      handle: string;
      email: string;
      role: string;
      status: string;
      specialtyLabel: string;
      categoryAllowlist: string[];
      allowedEditors: string[];
      reviewMode: string;
      canAppearFront: boolean;
      earningsDisabled: boolean;
      storyCount: number;
      publishedCount: number;
      totalViews: number;
      totalShares: number;
      totalComments: number;
      totalLikes: number;
    }[]
  >([]);
  const [selected, setSelected] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    role: "specialist",
    status: "active",
    specialtyLabel: "",
    categoryAllowlist: "",
    allowedEditors: "markdown,richtext,block",
    reviewMode: "queue",
    canAppearFront: true,
    earningsDisabled: false,
  });

  async function reload() {
    const list = await listContributorsFn();
    setItems(list);
  }

  useEffect(() => {
    void reload().catch((e: unknown) => setMsg(e instanceof Error ? e.message : "Load failed"));
  }, []);

  function pick(id: string) {
    setSelected(id);
    const c = items.find((x) => x.userId === id);
    if (!c) return;
    setForm({
      role: c.role,
      status: c.status,
      specialtyLabel: c.specialtyLabel || "",
      categoryAllowlist: (c.categoryAllowlist || []).join(","),
      allowedEditors: (c.allowedEditors || []).join(",") || "markdown,richtext,block",
      reviewMode: c.reviewMode || "queue",
      canAppearFront: c.canAppearFront,
      earningsDisabled: c.earningsDisabled,
    });
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl">Contributors</h2>
        <p className="mt-1 text-sm text-mute">
          Manage career advisers, football analysts, columnists, and other specialists. Limit their
          categories, choose which editors they may use, set review rules, and allow or block earnings.
          Published work uses site rates and can appear on the front page when enabled.
        </p>
      </div>
      {msg ? <p className="text-sm font-semibold text-claret">{msg}</p> : null}
      <div className="overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-card text-mute">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
              <th className="p-2">Published</th>
              <th className="p-2">Views</th>
              <th className="p-2">Comments</th>
              <th className="p-2">Earnings</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.userId} className="border-t border-line">
                <td className="p-2">
                  <div className="font-medium">{c.displayName || c.handle}</div>
                  <div className="text-xs text-mute">{c.email}</div>
                </td>
                <td className="p-2">{c.role}</td>
                <td className="p-2">{c.publishedCount}/{c.storyCount}</td>
                <td className="p-2">{c.totalViews}</td>
                <td className="p-2">{c.totalComments}</td>
                <td className="p-2">{c.earningsDisabled ? "Off" : "On"}</td>
                <td className="p-2">
                  <button type="button" className={btnLine} onClick={() => pick(c.userId)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {!items.length ? (
              <tr>
                <td className="p-3 text-mute" colSpan={7}>
                  No contributors yet. Invite someone from People with role Career adviser / Football analyst / etc.,
                  or set an existing member&apos;s role below after they register.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {selected ? (
        <form
          className="space-y-3 border border-line bg-card p-4 max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            void (async () => {
              try {
                await saveContributorSettingsFn({
                  data: {
                    targetId: selected,
                    role: form.role,
                    status: form.status,
                    specialtyLabel: form.specialtyLabel,
                    categoryAllowlist: form.categoryAllowlist
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    allowedEditors: form.allowedEditors
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    reviewMode: form.reviewMode,
                    canAppearFront: form.canAppearFront,
                    earningsDisabled: form.earningsDisabled,
                  },
                });
                setMsg("Saved.");
                await reload();
              } catch (err: unknown) {
                setMsg(err instanceof Error ? err.message : "Save failed");
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          <h3 className="font-serif text-xl">Edit contributor</h3>
          <Field label="Role">
            <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {(CONTRIBUTOR_ROLE_IDS as readonly string[]).map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">active</option>
              <option value="blocked">blocked</option>
            </select>
          </Field>
          <Field label="Specialty label">
            <input className={inputClass} value={form.specialtyLabel} onChange={(e) => setForm({ ...form, specialtyLabel: e.target.value })} placeholder="e.g. Senior career coach" />
          </Field>
          <Field label="Allowed category slugs (comma-separated; empty = all)">
            <input className={inputClass} value={form.categoryAllowlist} onChange={(e) => setForm({ ...form, categoryAllowlist: e.target.value })} placeholder="careers, education" />
          </Field>
          <Field label="Allowed editors (markdown, richtext, block)">
            <input className={inputClass} value={form.allowedEditors} onChange={(e) => setForm({ ...form, allowedEditors: e.target.value })} />
          </Field>
          <Field label="Review mode">
            <select className={inputClass} value={form.reviewMode} onChange={(e) => setForm({ ...form, reviewMode: e.target.value })}>
              <option value="queue">Queue (editors/admins)</option>
              <option value="editor">Editor review</option>
              <option value="admin">Admin only</option>
              <option value="auto">Auto-publish when quality passes</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.canAppearFront} onChange={(e) => setForm({ ...form, canAppearFront: e.target.checked })} />
            Can appear on front page when published
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.earningsDisabled} onChange={(e) => setForm({ ...form, earningsDisabled: e.target.checked })} />
            Disable earnings for this person
          </label>
          <button type="submit" className={btnClass} disabled={busy}>
            {busy ? "Saving…" : "Save contributor"}
          </button>
        </form>
      ) : null}
    </section>
  );
}

function BreakingAdmin() {
  const [items, setItems] = useState<{ id: string; title: string; href: string; sortOrder: number; active: boolean }[]>([]);
  const [title, setTitle] = useState("");
  const [dek, setDek] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoDraft, setPhotoDraft] = useState("");
  const [category, setCategory] = useState("city");
  const [monetized, setMonetized] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function reload() {
    setItems(await adminBreakingListFn());
  }
  useEffect(() => {
    void reload().catch((e: unknown) => setMsg(e instanceof Error ? e.message : "Load failed"));
  }, []);
  function resetForm() {
    setTitle("");
    setDek("");
    setBody("");
    setHref("");
    setPhotos([]);
    setPhotoDraft("");
  }
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="font-serif text-3xl tracking-tight">Breaking & headlines</h2>
        <p className="mt-1 text-sm text-mute">
          Write the headline, optional story body, and images. Publishing creates a live story page so the ticker link does not 404.
        </p>
      </div>
      {msg ? (
        <p className="rounded-lg border border-line bg-card px-3 py-2 text-sm font-semibold text-claret">{msg}</p>
      ) : null}
      <form
        className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          void adminPublishBreakingStoryFn({
            data: {
              title,
              dek,
              body: body || dek,
              href,
              photos,
              category,
              sortOrder: items.length,
              active: true,
              monetized,
            },
          })
            .then((r) => {
              resetForm();
              setMsg(`Published. Live at /story/${r.storySlug}`);
              return reload();
            })
            .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Failed"))
            .finally(() => setBusy(false));
        }}
      >
        <Field label="Headline">
          <input
            className={inputClass + " h-11"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Short, clear headline"
          />
        </Field>
        <Field label="Summary (dek)">
          <textarea
            className={areaClass}
            rows={2}
            value={dek}
            onChange={(e) => setDek(e.target.value)}
            placeholder="One or two lines for the story card"
          />
        </Field>
        <Field label="Full story (editor)">
          <textarea
            className={areaClass}
            rows={10}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Full article body. Readers open this when they click the headline."
          />
        </Field>
        <Field label="Section">
          <input className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="city" />
        </Field>
        <div className="space-y-2">
          <p className="text-sm font-semibold">Images</p>
          <ImageUploadField
            label="Add image (URL or upload from device)"
            value={photoDraft}
            onChange={(url) => {
              setPhotoDraft(url);
              if (url && !photos.includes(url)) setPhotos((prev) => [...prev, url].slice(0, 6));
            }}
          />
          {photos.length ? (
            <div className="flex flex-wrap gap-2">
              {photos.map((src) => (
                <div key={src.slice(0, 48)} className="relative h-20 w-28 overflow-hidden rounded-lg border border-line">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    className="absolute right-1 top-1 rounded bg-ink/80 px-1 text-xs text-paper"
                    onClick={() => setPhotos((prev) => prev.filter((p) => p !== src))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <Field label="Existing story link (optional)">
          <input
            className={inputClass}
            value={href}
            onChange={(e) => setHref(e.target.value)}
            placeholder="/story/existing-slug — leave blank to create a new story"
          />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={monetized} onChange={(e) => setMonetized(e.target.checked)} />
          Monetize this headline story (ads + engagement like a normal article)
        </label>
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button type="submit" className={btnClass + " h-11 rounded-lg px-5"} disabled={busy || title.trim().length < 3}>
            {busy ? "Publishing…" : "Publish headline + story"}
          </button>
          <button
            type="button"
            className={btnLine + " h-11 rounded-lg px-5"}
            disabled={busy || title.trim().length < 3 || photos.length > 0}
            onClick={() => {
              setBusy(true);
              setMsg("");
              void adminSaveBreakingFn({ data: { title, href, sortOrder: items.length, active: true } })
                .then(() => {
                  resetForm();
                  setMsg("Ticker-only item saved (no story page). Prefer “Publish headline + story” so links resolve.");
                  return reload();
                })
                .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Failed"))
                .finally(() => setBusy(false));
            }}
          >
            Ticker only
          </button>
        </div>
        <p className="text-xs text-mute">
          Prefer <strong>Publish headline + story</strong> so the front-page ticker opens a real article instead of “not found”.
          Write headlines that make readers want to open them now: specific, active, and under about 90 characters.
          Photos and the Read link come only from “Publish headline + story”. Ticker-only items have no photo, so the button is disabled when photos are attached.
        </p>
      </form>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card p-3 text-sm">
            <div className="min-w-0">
              <p className={it.active ? "font-medium" : "opacity-50"}>{it.title}</p>
              {it.href ? (
                <a className="text-xs text-claret hover:underline" href={it.href}>
                  {it.href}
                </a>
              ) : (
                <span className="text-xs text-mute">No link</span>
              )}
            </div>
            <button
              type="button"
              className={btnLine + " rounded-lg"}
              onClick={() => {
                void adminDeleteBreakingFn({ data: { id: it.id } }).then(reload);
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PollsAdmin() {
  type OptDraft = { label: string; party: string; partyColor: string; imageUrl: string; bio: string };
  const [question, setQuestion] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [status, setStatus] = useState("active");
  const [opts, setOpts] = useState<OptDraft[]>([
    { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
    { label: "", party: "", partyColor: "#C0392B", imageUrl: "", bio: "" },
  ]);
  const [textQuestion, setTextQuestion] = useState("");
  const [textOptions, setTextOptions] = useState("Yes\nNo");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [polls, setPolls] = useState<any[]>([]);
  const [electionPolls, setElectionPolls] = useState<any[]>([]);

  async function reload() {
    try {
      const list = await publicPollsFn().catch(() => []);
      setPolls(Array.isArray(list) ? list : []);
    } catch {
      setPolls([]);
    }
    try {
      const { adminListElectionPollsFn } = await import("@/lib/news/election-polls-function");
      const r = await adminListElectionPollsFn();
      setElectionPolls(r?.polls || []);
    } catch {
      setElectionPolls([]);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  async function saveImagePoll(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const clean = opts.filter((o) => o.label.trim());
      if (clean.length < 2) throw new Error("Add at least two options with labels (e.g. Mbappé and Messi).");
      const { adminSaveElectionPollFn } = await import("@/lib/news/election-polls-function");
      await adminSaveElectionPollFn({
        data: {
          title: title || question,
          question: question || title,
          description,
          status,
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
          resultsPriceCents: 0,
          celebrationDays: 3,
          publicResultsDelayHours: 0,
          commentsEnabled: true,
          adsEnabled: true,
          sitewideCelebration: true,
          options: clean.map((o, i) => ({
            label: o.label.trim(),
            party: o.party || "",
            partyColor: o.partyColor || "#1B4F72",
            imageUrl: o.imageUrl || "",
            bio: o.bio || "",
            sortOrder: i,
          })),
        },
      });
      setMsg("Image poll published.");
      setTitle("");
      setQuestion("");
      setDescription("");
      setOpts([
        { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
        { label: "", party: "", partyColor: "#C0392B", imageUrl: "", bio: "" },
      ]);
      await reload();
    } catch (err: any) {
      setMsg(err?.message || "Could not save image poll.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-8 max-w-3xl">
      <div>
        <h2 className="font-serif text-2xl">Polls &amp; elections</h2>
        <p className="mt-1 text-sm text-mute">
          Create image polls (Mbappé vs Messi, Chelsea vs Fiorentina) and text polls. Active polls appear on the home page.
        </p>
      </div>

      {msg ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{msg}</p>
      ) : null}

      <form onSubmit={saveImagePoll} className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink">Image poll / election</p>
        <p className="text-xs text-mute">
          Each option can have a photo. Perfect for head-to-head matchups and multi-candidate races.
        </p>
        <Field label="Title">
          <input
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ballon d'Or 2026 fan vote"
          />
        </Field>
        <Field label="Question *">
          <input
            className={inputClass}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Who should win?"
            required
          />
        </Field>
        <Field label="Description (optional)">
          <textarea
            className={areaClass}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Ends at (optional)">
            <input
              type="datetime-local"
              className={inputClass}
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </Field>
          <Field label="Status">
            <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
          </Field>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-mute">Options / candidates</p>
          {opts.map((o, idx) => (
            <div key={idx} className="rounded-xl border border-line p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Option {idx + 1}</span>
                {opts.length > 2 ? (
                  <button
                    type="button"
                    className="text-xs font-medium text-claret"
                    onClick={() => setOpts(opts.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <Field label="Label *">
                <input
                  className={inputClass}
                  value={o.label}
                  onChange={(e) => {
                    const next = [...opts];
                    next[idx] = { ...o, label: e.target.value };
                    setOpts(next);
                  }}
                  placeholder={idx === 0 ? "e.g. Mbappé" : "e.g. Messi"}
                  required
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Party / team (optional)">
                  <input
                    className={inputClass}
                    value={o.party}
                    onChange={(e) => {
                      const next = [...opts];
                      next[idx] = { ...o, party: e.target.value };
                      setOpts(next);
                    }}
                    placeholder="e.g. Real Madrid"
                  />
                </Field>
                <Field label="Accent colour">
                  <input
                    type="color"
                    className="h-11 w-full rounded border border-line"
                    value={o.partyColor || "#1B4F72"}
                    onChange={(e) => {
                      const next = [...opts];
                      next[idx] = { ...o, partyColor: e.target.value };
                      setOpts(next);
                    }}
                  />
                </Field>
              </div>
              <ImageUploadField
                label="Photo (upload from phone or computer)"
                value={o.imageUrl || ""}
                onChange={(url: string) => {
                  const next = [...opts];
                  next[idx] = { ...o, imageUrl: url };
                  setOpts(next);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className={btnLine}
            onClick={() =>
              setOpts([
                ...opts,
                { label: "", party: "", partyColor: "#1B4F72", imageUrl: "", bio: "" },
              ])
            }
          >
            + Add option
          </button>
        </div>

        <button type="submit" className={btnClass + " w-full"} disabled={busy}>
          {busy ? "Publishing…" : "Publish image poll"}
        </button>
      </form>

      <form
        className="space-y-3 rounded-xl border border-line bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const lines = textOptions.split("\n").map((s) => s.trim()).filter(Boolean);
          void adminSavePollFn({ data: { question: textQuestion, options: lines, status: "active" } })
            .then(() => {
              setMsg("Text poll published.");
              setTextQuestion("");
              return reload();
            })
            .catch((err: unknown) => setMsg(err instanceof Error ? err.message : "Failed"));
        }}
      >
        <p className="text-sm font-semibold text-ink">Quick text poll</p>
        <Field label="Question">
          <input
            className={inputClass}
            value={textQuestion}
            onChange={(e) => setTextQuestion(e.target.value)}
            required
          />
        </Field>
        <Field label="Options (one per line)">
          <textarea
            className={areaClass}
            rows={4}
            value={textOptions}
            onChange={(e) => setTextOptions(e.target.value)}
          />
        </Field>
        <button type="submit" className={btnClass}>
          Publish text poll
        </button>
      </form>

      {electionPolls.length ? (
        <div>
          <h3 className="font-serif text-lg">Image / election polls</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {electionPolls.map((p: any) => (
              <li key={p.id} className="rounded-lg border border-line p-3">
                <strong>{p.title || p.question}</strong>
                <span className="text-mute">
                  {" "}
                  · {p.status} · {(p.options || []).length} options
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {polls.length ? (
        <div>
          <h3 className="font-serif text-lg">Text polls</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {polls.map((p: any) => (
              <li key={p.id} className="rounded-lg border border-line p-3">
                <strong>{p.question}</strong>
                <span className="text-mute"> · {p.totalVotes ?? 0} votes</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}



function EmployersAdmin({
  data,
  busy,
  act,
}: {
  data: DeskData;
  busy: boolean;
  act: (promise: Promise<Result>) => Promise<void>;
}) {
  const [remote, setRemote] = useState<{ employers: any[]; orders: any[] } | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [empEmail, setEmpEmail] = useState("");
  const [empPassword, setEmpPassword] = useState("");
  const [empName, setEmpName] = useState("");
  const [empCompany, setEmpCompany] = useState("");
  const [empWebsite, setEmpWebsite] = useState("");
  const [empPhone, setEmpPhone] = useState("");
  const [empAbout, setEmpAbout] = useState("");
  const [empPlan, setEmpPlan] = useState("");
  const [empDays, setEmpDays] = useState("30");
  const [editId, setEditId] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAbout, setEditAbout] = useState("");
  const [editPlan, setEditPlan] = useState("employer_pro");
  const [editDays, setEditDays] = useState("30");
  const [localBusy, setLocalBusy] = useState(false);

  async function reload() {
    try {
      const { adminListEmployersWithPaymentsFn } = await import(
        "@/lib/news/employer-dashboard-function"
      );
      const r = await adminListEmployersWithPaymentsFn();
      setRemote(r && typeof r === "object" ? r : { employers: [], orders: [] });
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load employers");
      setRemote({ employers: [], orders: [] });
    }
  }

  useEffect(() => {
    void reload();
  }, [data?.people]);

  const fromPeople = (data.people || []).filter(
    (p) =>
      p.role === "employer" ||
      String((p as any).jobRole || (p as any).job_role || "").toLowerCase() === "employer" ||
      String((p as any).accountType || (p as any).account_type || "").toLowerCase() === "employer",
  );
  const employers =
    remote?.employers?.length
      ? remote.employers
      : fromPeople.map((p) => ({
          userId: p.userId,
          displayName: p.displayName,
          companyName: (p as any).companyName || "",
          email: p.email || "",
          handle: p.handle,
          role: p.role,
          status: p.status,
          applicationStatus: p.applicationStatus,
          premiumUntil: "",
          premiumPlan: "",
          orders: [] as any[],
        }));
  const pending = employers.filter((p: any) => String(p.applicationStatus || "") === "pending");
  const orders = remote?.orders || [];

  async function createEmployer() {
    setLocalBusy(true);
    setMsg("");
    setErr("");
    try {
      const { adminCreateEmployerAccountFn } = await import(
        "@/lib/news/employer-dashboard-function"
      );
      const r = await adminCreateEmployerAccountFn({
        data: {
          email: empEmail,
          password: empPassword,
          name: empName || empCompany || "Employer",
          companyName: empCompany,
          website: empWebsite,
          phone: empPhone,
          about: empAbout,
          premiumPlan: empPlan || undefined,
          premiumDays: parseInt(empDays || "0", 10) || 0,
        },
      });
      setMsg(`Employer created: ${r.email}. They sign in at /login/employer with the password you set.`);
      setEmpEmail("");
      setEmpPassword("");
      setEmpName("");
      setEmpCompany("");
      setEmpWebsite("");
      setEmpPhone("");
      setEmpAbout("");
      setEmpPlan("");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  async function approve(userId: string) {
    setLocalBusy(true);
    try {
      const { adminApproveEmployerFn } = await import("@/lib/news/employer-dashboard-function");
      await adminApproveEmployerFn({ data: { userId } });
      setMsg("Employer approved — dashboard unlocked.");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  async function setPremium(userId: string) {
    setLocalBusy(true);
    try {
      const { adminUpdateEmployerFn } = await import("@/lib/news/employer-dashboard-function");
      await adminUpdateEmployerFn({
        data: {
          userId,
          premiumPlan: editPlan || "employer_pro",
          premiumDays: parseInt(editDays || "30", 10) || 30,
        },
      });
      setMsg("Premium updated.");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  async function saveEdit() {
    if (!editId) return;
    setLocalBusy(true);
    try {
      const { adminUpdateEmployerFn } = await import("@/lib/news/employer-dashboard-function");
      await adminUpdateEmployerFn({
        data: {
          userId: editId,
          companyName: editCompany,
          website: editWebsite,
          phone: editPhone,
          about: editAbout,
        },
      });
      setMsg("Employer details saved.");
      setEditId("");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  async function blockEmp(userId: string) {
    setLocalBusy(true);
    try {
      const { adminUpdateEmployerFn } = await import("@/lib/news/employer-dashboard-function");
      await adminUpdateEmployerFn({ data: { userId, status: "blocked" } });
      setMsg("Employer blocked.");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  async function deleteEmp(userId: string) {
    if (!confirm("Delete this employer account access?")) return;
    setLocalBusy(true);
    try {
      const { adminDeleteEmployerFn } = await import("@/lib/news/employer-dashboard-function");
      await adminDeleteEmployerFn({ data: { userId, hard: true } });
      setMsg("Employer deleted.");
      await reload();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLocalBusy(false);
    }
  }

  const b = busy || localBusy;

  return (
    <section className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl">Employers</h2>
        <p className="mt-1 text-sm text-mute">
          Create employer accounts with passwords, edit company details, approve applications,
          set premium services and duration, ban/block/delete. Employers sign in only at /login/employer.
        </p>
        {msg ? <p className="mt-2 text-sm font-medium text-emerald-800">{msg}</p> : null}
        {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-teal-950">Create employer account</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <input className={inputClass} placeholder="Contact name" value={empName} onChange={(e) => setEmpName(e.target.value)} />
          <input className={inputClass} placeholder="Company name" value={empCompany} onChange={(e) => setEmpCompany(e.target.value)} />
          <input className={inputClass} placeholder="Email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} />
          <input className={inputClass} type="password" placeholder="Password (min 8)" value={empPassword} onChange={(e) => setEmpPassword(e.target.value)} />
          <input className={inputClass} placeholder="Website" value={empWebsite} onChange={(e) => setEmpWebsite(e.target.value)} />
          <input className={inputClass} placeholder="Phone" value={empPhone} onChange={(e) => setEmpPhone(e.target.value)} />
          <input className={inputClass} placeholder="About / industry" value={empAbout} onChange={(e) => setEmpAbout(e.target.value)} />
          <select className={inputClass} value={empPlan} onChange={(e) => setEmpPlan(e.target.value)}>
            <option value="">No premium</option>
            <option value="employer_pro">Employer Pro</option>
            <option value="job_premium">Job premium</option>
            <option value="employer_cv_services">CV services</option>
            <option value="employer_career_advice">Career advice</option>
          </select>
          <input className={inputClass} type="number" min={0} placeholder="Premium days" value={empDays} onChange={(e) => setEmpDays(e.target.value)} />
        </div>
        <button
          type="button"
          className={btnClass}
          disabled={b || !empEmail.includes("@") || empPassword.length < 8}
          onClick={() => void createEmployer()}
        >
          Create employer + set password
        </button>
      </div>

      {editId ? (
        <div className="rounded-2xl border border-line bg-card p-4 space-y-2">
          <h3 className="text-sm font-semibold">Edit employer · {editId.slice(0, 8)}…</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputClass} placeholder="Company" value={editCompany} onChange={(e) => setEditCompany(e.target.value)} />
            <input className={inputClass} placeholder="Website" value={editWebsite} onChange={(e) => setEditWebsite(e.target.value)} />
            <input className={inputClass} placeholder="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            <input className={inputClass} placeholder="About" value={editAbout} onChange={(e) => setEditAbout(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnClass} disabled={b} onClick={() => void saveEdit()}>Save details</button>
            <button type="button" className={btnLine} onClick={() => setEditId("")}>Cancel</button>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-line bg-card p-4 space-y-2">
        <h3 className="text-sm font-semibold">Set premium on selected / by user id</h3>
        <div className="flex flex-wrap gap-2 items-center">
          <input className={inputClass + " w-48"} placeholder="User id" value={editId} onChange={(e) => setEditId(e.target.value)} />
          <select className={inputClass + " w-auto"} value={editPlan} onChange={(e) => setEditPlan(e.target.value)}>
            <option value="employer_pro">Employer Pro</option>
            <option value="job_premium">Job premium</option>
            <option value="employer_cv_services">CV services</option>
            <option value="employer_career_advice">Career advice</option>
            <option value="resume_search">Resume search</option>
          </select>
          <input className={inputClass + " w-24"} type="number" min={1} value={editDays} onChange={(e) => setEditDays(e.target.value)} />
          <button type="button" className={btnClass} disabled={b || !editId} onClick={() => void setPremium(editId)}>Apply premium</button>
        </div>
        <p className="text-xs text-mute">Amounts for products are controlled in server catalogue (job_premium, employer_pro, etc.). Duration is days from now.</p>
      </div>

      {pending.length ? (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-mute">Pending approval</h3>
          <ul className="mt-3 space-y-2">
            {pending.map((person: any) => (
              <li key={person.userId} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-sm">
                <span className="font-medium">{person.companyName || person.displayName}</span>
                <span className="text-mute">{person.email}</span>
                <button type="button" className={btnClass} disabled={b} onClick={() => void approve(person.userId)}>Approve</button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-mute">All employers</h3>
          <button type="button" className="text-xs font-semibold text-teal-800 underline" disabled={b} onClick={() => void reload()}>Refresh</button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead>
              <tr>
                <Th>Company / name</Th>
                <Th>Email</Th>
                <Th>Status</Th>
                <Th>Premium</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {employers.length === 0 ? (
                <tr><Td colSpan={5}><span className="text-mute">No employers yet. Create one above.</span></Td></tr>
              ) : null}
              {employers.map((person: any) => (
                <tr key={person.userId} className="border-t border-line">
                  <Td>
                    <div className="font-medium">{person.companyName || person.displayName || "—"}</div>
                    <div className="text-xs text-mute font-mono">{String(person.userId || "").slice(0, 12)}</div>
                  </Td>
                  <Td className="text-xs">{person.email || "—"}</Td>
                  <Td className="text-xs">{person.status || "—"} · {person.applicationStatus || "—"}</Td>
                  <Td className="text-xs">
                    {person.premiumUntil ? (
                      <span className="text-teal-800">{person.premiumPlan || "Pro"} until {String(person.premiumUntil).slice(0, 10)}</span>
                    ) : (
                      <span className="text-mute">None</span>
                    )}
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className={btnLine} disabled={b} onClick={() => {
                        setEditId(person.userId);
                        setEditCompany(person.companyName || "");
                        setEditWebsite("");
                        setEditPhone("");
                        setEditAbout("");
                      }}>Edit</button>
                      <button type="button" className={btnLine} disabled={b} onClick={() => void approve(person.userId)}>Approve</button>
                      <button type="button" className={btnLine} disabled={b} onClick={() => { setEditId(person.userId); void setPremium(person.userId); }}>Premium</button>
                      <button type="button" className={btnLine} disabled={b} onClick={() => void blockEmp(person.userId)}>Block</button>
                      <button type="button" className={btnLine} disabled={b} onClick={() => void deleteEmp(person.userId)}>Delete</button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-mute">Employer payments</h3>
        <p className="mt-1 text-xs text-mute">Premium job slots, branding, CV services, and other CareerBridge paid products.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead>
              <tr>
                <Th>When</Th>
                <Th>Employer</Th>
                <Th>Service</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th>Ref</Th>
              </tr>
            </thead>
            <tbody>
              {(orders || []).length === 0 ? (
                <tr><Td colSpan={6}><span className="text-mute">No employer payment records yet.</span></Td></tr>
              ) : null}
              {(orders || []).slice(0, 50).map((o: any) => (
                <tr key={o.id} className="border-t border-line">
                  <Td className="text-xs">{String(o.createdAt || "").slice(0, 16)}</Td>
                  <Td className="text-xs font-mono">{String(o.companyId || "").slice(0, 12)}</Td>
                  <Td>{o.productKey || "—"}</Td>
                  <Td>{(Number(o.amountCents || 0) / 100).toFixed(2)}</Td>
                  <Td>{o.status || "—"}</Td>
                  <Td className="text-xs font-mono">{String(o.paymentRef || "").slice(0, 16)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}


function ReaderPoolLedger() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    void import("@/lib/news/api-functions")
      .then((m) => m.rewardPoolLedgerFn())
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return null;
  return (
    <div className="space-y-3 rounded-xl border border-line p-4">
      <p className="text-sm font-semibold text-ink">Pool ledger</p>
      <ul className="max-h-64 divide-y divide-line overflow-y-auto text-xs">
        {data.entries.map((e: any) => (
          <li key={e.id} className="flex justify-between gap-3 py-2">
            <span className="text-ink">{e.kind} · {e.note || "—"}</span>
            <span className="shrink-0 text-mute">KES {(e.amountCents / 100).toFixed(2)} · {e.createdAt ? new Date(e.createdAt).toLocaleDateString() : ""}</span>
          </li>
        ))}
        {!data.entries.length ? <li className="py-2 text-mute">No funding entries yet.</li> : null}
      </ul>
    </div>
  );
}

function ReaderEarnAdminTab() {
  const [form, setForm] = useState<any>(null);
  const [fundKes, setFundKes] = useState("");
  const [pending, setPending] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { readerEarnSettingsAdminFn, pendingEarnUsersFn } = await import("@/lib/news/api-functions");
      const [s, list] = await Promise.all([readerEarnSettingsAdminFn(), pendingEarnUsersFn()]);
      setForm(s);
      setPending(list);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (!form) {
    return <p className="text-mute">{err || "Loading reader earn settings…"}</p>;
  }

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="font-serif text-3xl">Reader earning</h2>
        <p className="mt-1 text-sm text-mute">
          Let readers (and authors on other people&apos;s articles) earn by reading, sharing, liking, and reacting.
          One reward per article per action. Authors never earn on their own stories.
        </p>
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          void (async () => {
            try {
              const { saveReaderEarnSettingsFn } = await import("@/lib/news/api-functions");
              const res = await saveReaderEarnSettingsFn({ data: form });
              setMsg(typeof res === "string" ? res : "Saved.");
              await load();
            } catch (ex) {
              setErr(ex instanceof Error ? ex.message : "Save failed");
            } finally {
              setBusy(false);
            }
          })();
        }}
      >
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.enabled} onChange={(e) => set("enabled", e.target.checked)} />
          Enable reader earning
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.showEarnBadge} onChange={(e) => set("showEarnBadge", e.target.checked)} />
          Show &quot;Earn by reading&quot; under articles
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.readEnabled} onChange={(e) => set("readEnabled", e.target.checked)} />
          Earn by reading
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.shareEnabled} onChange={(e) => set("shareEnabled", e.target.checked)} />
          Earn by sharing
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.likeEnabled} onChange={(e) => set("likeEnabled", e.target.checked)} />
          Earn by liking
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.reactEnabled} onChange={(e) => set("reactEnabled", e.target.checked)} />
          Earn by reacting
        </label>

        <Field label="Read reward (cents)">
          <input className={inputClass} inputMode="numeric" value={form.rateReadCents} onChange={(e) => set("rateReadCents", Number(e.target.value))} />
        </Field>
        <Field label="Share reward (cents)">
          <input className={inputClass} inputMode="numeric" value={form.rateShareCents} onChange={(e) => set("rateShareCents", Number(e.target.value))} />
        </Field>
        <Field label="Like reward (cents)">
          <input className={inputClass} inputMode="numeric" value={form.rateLikeCents} onChange={(e) => set("rateLikeCents", Number(e.target.value))} />
        </Field>
        <Field label="React reward (cents)">
          <input className={inputClass} inputMode="numeric" value={form.rateReactCents} onChange={(e) => set("rateReactCents", Number(e.target.value))} />
        </Field>
        <Field label="Min seconds reading to earn">
          <input className={inputClass} inputMode="numeric" value={form.minReadSeconds} onChange={(e) => set("minReadSeconds", Number(e.target.value))} />
        </Field>
        <Field label="Min reader payout (cents)">
          <input className={inputClass} inputMode="numeric" value={form.minPayoutCents} onChange={(e) => set("minPayoutCents", Number(e.target.value))} />
        </Field>

        <h3 className="pt-4 font-serif text-xl">Verification deposits</h3>
        <p className="text-xs text-mute">Anyone who pays the deposit is approved automatically to start earning.</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.verifyDepositEnabled} onChange={(e) => set("verifyDepositEnabled", e.target.checked)} />
          Reader deposit enabled
        </label>
        <Field label="Reader deposit (cents)">
          <input className={inputClass} inputMode="numeric" value={form.verifyDepositCents} onChange={(e) => set("verifyDepositCents", Number(e.target.value))} />
        </Field>
        <Field label="Why deposit = faster approval (shown to readers)">
          <textarea className={inputClass} rows={3} value={form.verifyInfo || ""} onChange={(e) => set("verifyInfo", e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.authorVerifyDepositEnabled} onChange={(e) => set("authorVerifyDepositEnabled", e.target.checked)} />
          Author deposit enabled
        </label>
        <Field label="Author deposit (cents)">
          <input className={inputClass} inputMode="numeric" value={form.authorVerifyDepositCents} onChange={(e) => set("authorVerifyDepositCents", Number(e.target.value))} />
        </Field>
        <Field label="Author deposit explanation">
          <textarea className={inputClass} rows={3} value={form.authorVerifyInfo || ""} onChange={(e) => set("authorVerifyInfo", e.target.value)} />
        </Field>

        <h3 className="pt-4 font-serif text-xl">Invite friends</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.inviteEnabled} onChange={(e) => set("inviteEnabled", e.target.checked)} />
          Invite bonuses enabled
        </label>
        <Field label="Inviter bonus (cents)">
          <input className={inputClass} inputMode="numeric" value={form.inviteBonusCents} onChange={(e) => set("inviteBonusCents", Number(e.target.value))} />
        </Field>
        <Field label="Welcome bonus for invitee (cents, 10000 = KES 100)">
          <input className={inputClass} inputMode="numeric" value={form.welcomeBonusCents} onChange={(e) => set("welcomeBonusCents", Number(e.target.value))} />
        </Field>
        <Field label="Inviter's share of invitee earnings (%)">
          <input className={inputClass} inputMode="numeric" value={form.inviterSharePercent} onChange={(e) => set("inviterSharePercent", Number(e.target.value))} />
        </Field>
        <Field label="Daily reward budget (cents, 0 = no daily limit)">
          <input className={inputClass} inputMode="numeric" value={form.dailyBudgetCents} onChange={(e) => set("dailyBudgetCents", Number(e.target.value))} />
        </Field>
        <Field label="Monthly reward budget (cents, 0 = no monthly limit)">
          <input className={inputClass} inputMode="numeric" value={form.monthlyBudgetCents} onChange={(e) => set("monthlyBudgetCents", Number(e.target.value))} />
        </Field>
        <Field label="Reward for an approved comment (cents, 20 = KES 0.20)">
          <input className={inputClass} inputMode="numeric" value={form.rateCommentCents} onChange={(e) => set("rateCommentCents", Number(e.target.value))} />
        </Field>
        <Field label="Share of pool funding for readers (%, the rest goes to authors)">
          <input className={inputClass} inputMode="numeric" value={form.readerPoolSharePercent} onChange={(e) => set("readerPoolSharePercent", Number(e.target.value))} />
        </Field>
        <Field label="Share of net ad revenue to the reward pool (%)">
          <input className={inputClass} inputMode="numeric" value={form.adRevenuePercent} onChange={(e) => set("adRevenuePercent", Number(e.target.value))} />
        </Field>
        <Field label="Rewards per reader per hour before review (0 = no limit)">
          <input className={inputClass} inputMode="numeric" value={form.maxCreditsPerHour} onChange={(e) => set("maxCreditsPerHour", Number(e.target.value))} />
        </Field>
        <RewardPolicyPanel />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.welcomeRequiresActivity} onChange={(e) => set("welcomeRequiresActivity", e.target.checked)} />
          Welcome bonus only after first activity
        </label>

        <button type="submit" className={btnClass} disabled={busy}>Save reader earn settings</button>
        {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="text-sm text-claret">{err}</p> : null}
      </form>

      <div>
        <h3 className="font-serif text-xl">Pending earn approvals</h3>
        <p className="text-sm text-mute mb-3">
          Approve users who did not pay a deposit. Deposit payers are approved automatically.
        </p>
        {pending.length === 0 ? (
          <p className="text-sm text-mute">No pending accounts.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {pending.map((u) => (
              <li key={u.userId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  {u.displayName} (@{u.handle}) · {u.role} · {u.earnStatus}
                  {u.depositPaid ? " · deposit paid" : ""}
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className={btnLine}
                    onClick={() => {
                      void (async () => {
                        const { setEarnStatusFn } = await import("@/lib/news/api-functions");
                        await setEarnStatusFn({ data: { userId: u.userId, status: "approved" } });
                        await load();
                      })();
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={btnLine}
                    onClick={() => {
                      void (async () => {
                        const { setEarnStatusFn } = await import("@/lib/news/api-functions");
                        await setEarnStatusFn({ data: { userId: u.userId, status: "rejected" } });
                        await load();
                      })();
                    }}
                  >
                    Reject
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}


function ReaderEarnUserPanel() {
  return (
    <div className="max-w-lg space-y-3">
      <h2 className="font-serif text-3xl">Reader earning</h2>
      <p className="text-sm text-mute">
        Track reading rewards, withdraw to M-Pesa, and invite friends from your simple earn dashboard.
      </p>
      <a href="/earn" className={btnClass + " inline-block"}>Open earn dashboard</a>
    </div>
  );
}



/** Admin-managed copy for footer /reporters/join — no site hardcoding */
function CommunityReportersCopyPanel() {
  const [form, setForm] = useState({
    communityReportersEnabled: true,
    rewardsEnabled: true,
    intro: "",
    howItWorks: "",
    whatYouReport: "",
    howYouEarn: "",
    terms: "",
    guidelines: "",
    premiumDashboardEnabled: false,
    activationFeeCents: 0,
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const { serviceAccessSettingsFn } = await import("@/lib/news/api-functions");
        const s: any = await serviceAccessSettingsFn();
        if (s && typeof s === "object") {
          setForm((f) => ({
            ...f,
            communityReportersEnabled: s.communityReportersEnabled !== false,
            rewardsEnabled: s.rewardsEnabled !== false,
            intro: s.intro || "",
            howItWorks: s.howItWorks || "",
            whatYouReport: s.whatYouReport || "",
            howYouEarn: s.howYouEarn || "",
            terms: s.terms || "",
            guidelines: s.guidelines || "",
            premiumDashboardEnabled: !!s.premiumDashboardEnabled,
            activationFeeCents: Number(s.activationFeeCents) || 0,
          }));
        }
      } catch {
        /* */
      }
    })();
  }, []);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="mb-10 max-w-2xl space-y-4 rounded-2xl border border-line bg-card p-5">
      <h2 className="font-serif text-2xl">Community reporters (public join page)</h2>
      <p className="text-sm text-mute">
        Content on the footer <strong>Community Reporter</strong> link (/reporters/join). Leave a field blank to hide that section on the site.
      </p>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!form.communityReportersEnabled}
          onChange={(e) => set("communityReportersEnabled", e.target.checked)}
        />
        Pathway enabled
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!form.rewardsEnabled} onChange={(e) => set("rewardsEnabled", e.target.checked)} />
        Rewards enabled
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!form.premiumDashboardEnabled}
          onChange={(e) => set("premiumDashboardEnabled", e.target.checked)}
        />
        Premium dashboard / activation fee
      </label>
      <Field label="Activation fee (cents)">
        <input
          className={inputClass}
          inputMode="numeric"
          value={form.activationFeeCents}
          onChange={(e) => set("activationFeeCents", Number(e.target.value) || 0)}
        />
      </Field>
      <Field label="Intro">
        <textarea className={areaClass} rows={2} value={form.intro} onChange={(e) => set("intro", e.target.value)} />
      </Field>
      <Field label="How it works">
        <textarea className={areaClass} rows={4} value={form.howItWorks} onChange={(e) => set("howItWorks", e.target.value)} />
      </Field>
      <Field label="What you report">
        <textarea className={areaClass} rows={4} value={form.whatYouReport} onChange={(e) => set("whatYouReport", e.target.value)} />
      </Field>
      <Field label="Earnings note (optional, shown only when filled)">
        <textarea className={areaClass} rows={4} value={form.howYouEarn} onChange={(e) => set("howYouEarn", e.target.value)} />
      </Field>
      <Field label="Guidelines">
        <textarea className={areaClass} rows={5} value={form.guidelines} onChange={(e) => set("guidelines", e.target.value)} />
      </Field>
      <Field label="Terms and conditions">
        <textarea className={areaClass} rows={5} value={form.terms} onChange={(e) => set("terms", e.target.value)} />
      </Field>
      <button
        type="button"
        className={btnClass}
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setMsg("");
          void (async () => {
            try {
              const { adminSetServiceAccessFn } = await import("@/lib/news/api-functions");
              await adminSetServiceAccessFn({ data: form });
              setMsg("Community reporter page content saved.");
            } catch (e) {
              setMsg(e instanceof Error ? e.message : "Could not save");
            } finally {
              setBusy(false);
            }
          })();
        }}
      >
        {busy ? "Saving…" : "Save community reporter page"}
      </button>
      <p className="text-xs text-mute">
        Public page: <a className="text-claret underline" href="/reporters/join">/reporters/join</a> · Updates feed:{" "}
        <a className="text-claret underline" href="/reporters">/reporters</a>
      </p>
    </div>
  );
}

function CommunityAdminTab() {

  const [form, setForm] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { socialSettingsAdminFn, adminPendingSocialFn } = await import("@/lib/news/api-functions");
    const [s, p] = await Promise.all([socialSettingsAdminFn(), adminPendingSocialFn()]);
    setForm(s);
    setPending(Array.isArray(p) ? p : []);
  }
  useEffect(() => { void load().catch(() => undefined); }, []);

  if (!form) return <p className="text-mute">Loading community settings…</p>;
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="max-w-2xl space-y-6">
      <CommunityReportersCopyPanel />
      <h2 className="font-serif text-3xl">Community feed</h2>
      <p className="text-sm text-mute">Facebook-style posts, friends, and earnings from interactions. Nude/porn images are blocked.</p>
      <form className="space-y-3" onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void (async () => {
          const { saveSocialSettingsFn } = await import("@/lib/news/api-functions");
          setMsg(await saveSocialSettingsFn({ data: form }));
          await load();
          setBusy(false);
        })();
      }}>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.enabled} onChange={(e) => set("enabled", e.target.checked)} /> Enable community feed</label>
        <Field label="Label (nav)"><input className={inputClass} value={form.label} onChange={(e) => set("label", e.target.value)} /></Field>
        <Field label="Category slug (e.g. memes)"><input className={inputClass} value={form.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.earnEnabled} onChange={(e) => set("earnEnabled", e.target.checked)} /> Earn from interactions</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.earnWithoutMonetized} onChange={(e) => set("earnWithoutMonetized", e.target.checked)} /> Earn even if not monetized</label>
        <Field label="View reward (cents)"><input className={inputClass} inputMode="numeric" value={form.rateViewCents} onChange={(e) => set("rateViewCents", Number(e.target.value))} /></Field>
        <Field label="Like reward (cents)"><input className={inputClass} inputMode="numeric" value={form.rateLikeCents} onChange={(e) => set("rateLikeCents", Number(e.target.value))} /></Field>
        <Field label="Comment reward (cents)"><input className={inputClass} inputMode="numeric" value={form.rateCommentCents} onChange={(e) => set("rateCommentCents", Number(e.target.value))} /></Field>
        <Field label="Share reward (cents)"><input className={inputClass} inputMode="numeric" value={form.rateShareCents} onChange={(e) => set("rateShareCents", Number(e.target.value))} /></Field>
        <Field label="Followers needed to monetize"><input className={inputClass} inputMode="numeric" value={form.monetizeMinFollowers} onChange={(e) => set("monetizeMinFollowers", Number(e.target.value))} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.nsfwBlock} onChange={(e) => set("nsfwBlock", e.target.checked)} /> Block nude / pornographic images</label>
        <Field label="Moderation API URL (optional — POST JSON {'{'}url{'}'})"><input className={inputClass} value={form.moderationApiUrl || ""} onChange={(e) => set("moderationApiUrl", e.target.value)} placeholder="https://api.example.com/moderate" /></Field>
        <Field label="Moderation API key (optional)"><input className={inputClass} type="password" value={form.moderationApiKey || ""} onChange={(e) => set("moderationApiKey", e.target.value)} placeholder="Leave blank to keep existing" /></Field>

        <h3 className="pt-4 font-serif text-xl">Feed ads (monetize community)</h3>
        <p className="text-xs text-mute">Uses your existing AdSense / network scripts. Ads are spaced so they never stack or cover posts. Side rails only show on large screens.</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.adsEnabled} onChange={(e) => set("adsEnabled", e.target.checked)} /> Enable automated ads on community feed</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.adsShowFeedTop} onChange={(e) => set("adsShowFeedTop", e.target.checked)} /> Ad at top of feed</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.adsShowBelowPost} onChange={(e) => set("adsShowBelowPost", e.target.checked)} /> Ads between posts (below post)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.adsShowLeftRail} onChange={(e) => set("adsShowLeftRail", e.target.checked)} /> Left side rail (desktop)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.adsShowRightRail} onChange={(e) => set("adsShowRightRail", e.target.checked)} /> Right side rail (desktop)</label>
        <Field label="First in-feed ad after N posts"><input className={inputClass} inputMode="numeric" value={form.adsFirstAfter ?? 2} onChange={(e) => set("adsFirstAfter", Number(e.target.value))} /></Field>
        <Field label="Minimum posts between ads"><input className={inputClass} inputMode="numeric" value={form.adsEveryNPosts ?? 4} onChange={(e) => set("adsEveryNPosts", Number(e.target.value))} /></Field>
        <Field label="Max in-feed ads per page"><input className={inputClass} inputMode="numeric" value={form.adsMaxPerPage ?? 4} onChange={(e) => set("adsMaxPerPage", Number(e.target.value))} /></Field>

        <button type="submit" className={btnClass} disabled={busy}>Save</button>
        {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      </form>
      <div>
        <h3 className="font-serif text-xl">Pending posts (moderation)</h3>
        {pending.length === 0 ? <p className="text-sm text-mute">None</p> : (
          <ul className="divide-y divide-line text-sm">
            {pending.map((p) => (
              <li key={p.id} className="py-2">
                <p className="font-medium">{p.author} · score {p.nsfwScore}</p>
                <p className="text-mute">{p.body}</p>
                {p.imageUrl ? <a className="text-claret underline" href={p.imageUrl} target="_blank" rel="noreferrer">Image</a> : null}
                <div className="mt-1 flex gap-2">
                  <button type="button" className={btnLine} onClick={() => void (async () => {
                    const { adminModerateSocialFn } = await import("@/lib/news/api-functions");
                    await adminModerateSocialFn({ data: { postId: p.id, decision: "published" } });
                    await load();
                  })()}>Publish</button>
                  <button type="button" className={btnLine} onClick={() => void (async () => {
                    const { adminModerateSocialFn } = await import("@/lib/news/api-functions");
                    await adminModerateSocialFn({ data: { postId: p.id, decision: "rejected" } });
                    await load();
                  })()}>Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <CommunityModerationPanel />
      <p className="text-sm"><a className="text-claret underline" href="/community">Open community feed →</a></p>
    </div>
  );
}


function CommunityModerationPanel() {
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>(null);
  const [pageDeletes, setPageDeletes] = useState<any[]>([]);
  const [acctDeletes, setAcctDeletes] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const m = await import("@/lib/news/api-functions");
      const [r, u, p, g, a, pol, pd, ad] = await Promise.all([
        m.listOpenReportsFn(),
        m.adminListUsersFn(),
        m.adminListPagesFn(),
        m.adminListGroupsFn(),
        m.listPayoutAlertsFn(),
        m.mediaPolicyFn(),
        m.listPageDeleteRequestsFn(),
        m.listAccountDeleteRequestsFn(),
      ]);
      setReports(Array.isArray(r) ? r : []);
      setUsers(Array.isArray(u) ? u : []);
      setPages(Array.isArray(p) ? p : []);
      setGroups(Array.isArray(g) ? g : []);
      setAlerts(Array.isArray(a) ? a : []);
      setPolicy(pol);
      setPageDeletes(Array.isArray(pd) ? pd : []);
      setAcctDeletes(Array.isArray(ad) ? ad : []);
    } catch {
      /* */
    }
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="mt-8 space-y-6 border-t border-line pt-6">
      <h3 className="font-serif text-xl">Reports · users · pages · payouts</h3>
      <div>
        <h4 className="font-semibold">Open reports</h4>
        {reports.length === 0 ? (
          <p className="text-sm text-mute">None</p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="border-b border-line py-2 text-sm">
              <p>
                {r.reporterName} reported {r.targetType}: {r.reason}
              </p>
              <button
                type="button"
                className={btnLine + " mr-2"}
                onClick={() =>
                  void (async () => {
                    const { resolveReportFn } = await import("@/lib/news/api-functions");
                    setMsg(
                      await resolveReportFn({
                        data: {
                          reportId: r.id,
                          decision: "dismissed",
                          adminNote: "No violation found.",
                        },
                      }),
                    );
                    await load();
                  })()
                }
              >
                Dismiss + notify reporter
              </button>
              {r.targetType === "user" ? (
                <button
                  type="button"
                  className={btnLine}
                  onClick={() =>
                    void (async () => {
                      const { resolveReportFn } = await import("@/lib/news/api-functions");
                      setMsg(
                        await resolveReportFn({
                          data: {
                            reportId: r.id,
                            decision: "actioned",
                            adminNote: "Banned.",
                            banUserId: r.targetId,
                          },
                        }),
                      );
                      await load();
                    })()
                  }
                >
                  Ban user
                </button>
              ) : null}
            </div>
          ))
        )}
      </div>
      <div>
        <h4 className="font-semibold">Users (earnings)</h4>
        <div className="max-h-48 overflow-auto text-xs">
          {users.slice(0, 40).map((u) => (
            <div key={u.userId} className="flex justify-between border-b border-line py-1">
              <span>
                {u.name} @{u.handle} · {(u.earnedCents / 100).toFixed(2)} · {u.paymentMethod || "—"}
              </span>
              <button
                type="button"
                className={btnLine}
                onClick={() =>
                  void (async () => {
                    const { adminBanUserFn } = await import("@/lib/news/api-functions");
                    setMsg(
                      await adminBanUserFn({
                        data: { userId: u.userId, ban: !u.banned, reason: "Admin" },
                      }),
                    );
                    await load();
                  })()
                }
              >
                {u.banned ? "Unban" : "Ban"}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold">Pages</h4>
        {pages.map((pg) => (
          <div key={pg.id} className="flex justify-between border-b border-line py-1 text-sm">
            <span>
              {pg.name} · {pg.interactions} interactions · {pg.status}
            </span>
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                void (async () => {
                  const { adminBanEntityFn } = await import("@/lib/news/api-functions");
                  setMsg(
                    await adminBanEntityFn({
                      data: {
                        entityType: "page",
                        entityId: pg.id,
                        ban: pg.status !== "banned",
                        reason: "Admin",
                      },
                    }),
                  );
                  await load();
                })()
              }
            >
              {pg.status === "banned" ? "Restore" : "Ban page"}
            </button>
          </div>
        ))}
      </div>
      <div>
        <h4 className="font-semibold">Groups</h4>
        {groups.map((g) => (
          <div key={g.id} className="flex justify-between border-b border-line py-1 text-sm">
            <span>
              {g.name} · {g.members} members
            </span>
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                void (async () => {
                  const { adminBanEntityFn } = await import("@/lib/news/api-functions");
                  setMsg(
                    await adminBanEntityFn({
                      data: {
                        entityType: "group",
                        entityId: g.id,
                        ban: g.status !== "banned",
                        reason: "Admin",
                      },
                    }),
                  );
                  await load();
                })()
              }
            >
              {g.status === "banned" ? "Restore" : "Ban group"}
            </button>
          </div>
        ))}
      </div>
      <div>
        <h4 className="font-semibold">Payout threshold alerts</h4>
        <button
          type="button"
          className={btnLine + " mb-2"}
          onClick={() =>
            void (async () => {
              const { refreshPayoutAlertsFn } = await import("@/lib/news/api-functions");
              const r = await refreshPayoutAlertsFn();
              setMsg(`New alerts: ${r.count}. Payout day ${r.payoutDay}`);
              await load();
            })()
          }
        >
          Scan for users at minimum
        </button>
        {alerts.map((a) => (
          <div key={a.id} className="text-sm">
            {a.name}: {(a.balanceCents / 100).toFixed(2)} ({a.period})
          </div>
        ))}
      </div>
      {policy ? (
        <div className="space-y-2">
          <h4 className="font-semibold">Media policy & payout day</h4>
          <Field label="Max words per post">
            <input
              className={inputClass}
              type="number"
              value={policy.maxPostWords}
              onChange={(e) => setPolicy({ ...policy, maxPostWords: Number(e.target.value) })}
            />
          </Field>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!policy.allowImages}
              onChange={(e) => setPolicy({ ...policy, allowImages: e.target.checked })}
            />{" "}
            Images
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!policy.allowShortVideo}
              onChange={(e) => setPolicy({ ...policy, allowShortVideo: e.target.checked })}
            />{" "}
            Short video / reels
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!policy.allowDramaVideo}
              onChange={(e) => setPolicy({ ...policy, allowDramaVideo: e.target.checked })}
            />{" "}
            Drama videos
          </label>
          <Field label="Monthly payout day (1–28)">
            <input
              className={inputClass}
              type="number"
              value={policy.payoutDay}
              onChange={(e) => setPolicy({ ...policy, payoutDay: Number(e.target.value) })}
            />
          </Field>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void (async () => {
                const { saveMediaPolicyFn } = await import("@/lib/news/api-functions");
                setMsg(await saveMediaPolicyFn({ data: policy }));
              })()
            }
          >
            Save policy
          </button>
        </div>
      ) : null}
      <div>
        <h4 className="font-semibold">Page deletion requests</h4>
        {pageDeletes.map((req) => (
          <div key={req.id} className="border-b border-line py-2 text-sm">
            <p>
              {req.pageName} · {req.mode} · {req.requesterName}: {req.reason}
            </p>
            <button
              type="button"
              className={btnLine + " mr-2"}
              onClick={() =>
                void (async () => {
                  const { resolvePageDeleteFn } = await import("@/lib/news/api-functions");
                  setMsg(await resolvePageDeleteFn({ data: { requestId: req.id, approve: true, note: "Approved" } }));
                  await load();
                })()
              }
            >
              Approve
            </button>
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                void (async () => {
                  const { resolvePageDeleteFn } = await import("@/lib/news/api-functions");
                  setMsg(await resolvePageDeleteFn({ data: { requestId: req.id, approve: false, note: "Kept" } }));
                  await load();
                })()
              }
            >
              Reject
            </button>
          </div>
        ))}
        {!pageDeletes.length ? <p className="text-sm text-mute">None</p> : null}
      </div>
      <div>
        <h4 className="font-semibold">Account deletion requests</h4>
        {acctDeletes.map((req) => (
          <div key={req.id} className="border-b border-line py-2 text-sm">
            <p>
              {req.name} @{req.handle} ({req.role}): {req.reason}
            </p>
            <button
              type="button"
              className={btnLine + " mr-2"}
              onClick={() =>
                void (async () => {
                  const { resolveAccountDeleteFn } = await import("@/lib/news/api-functions");
                  setMsg(await resolveAccountDeleteFn({ data: { requestId: req.id, approve: true, note: "Deleted" } }));
                  await load();
                })()
              }
            >
              Approve delete
            </button>
            <button
              type="button"
              className={btnLine}
              onClick={() =>
                void (async () => {
                  const { resolveAccountDeleteFn } = await import("@/lib/news/api-functions");
                  setMsg(await resolveAccountDeleteFn({ data: { requestId: req.id, approve: false, note: "Rejected" } }));
                  await load();
                })()
              }
            >
              Reject
            </button>
          </div>
        ))}
        {!acctDeletes.length ? <p className="text-sm text-mute">None</p> : null}
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
    </div>
  );
}


function BatchPayoutTaxPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [tax, setTax] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const m = await import("@/lib/news/api-functions");
      const data = await m.listEligiblePayoutsFn();
      setRows(data.rows || []);
      setTax(data.tax);
    } catch { /* */ }
  }
  useEffect(() => { void load(); }, []);

  function downloadCsv() {
    void (async () => {
      const m = await import("@/lib/news/api-functions");
      const res = await m.exportEligiblePayoutsCsvFn();
      const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = res.filename || "eligible-payouts.csv";
      a.click();
      setMsg(`Exported ${res.count} rows (open in Excel).`);
    })();
  }

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Batch payouts & tax</h3>
      <p className="text-sm text-mute">
        Export everyone at minimum balance to Excel, then pay all at once. Failed transfers reverse so balances stay available.
        Withholding tax is deducted before net transfer (disable or set 0 for no tax).
      </p>
      {tax ? (
        <form className="grid gap-2 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          void (async () => {
            const m = await import("@/lib/news/api-functions");
            setMsg(await m.saveEarningsTaxSettingsFn({ data: tax }));
            await load();
          })();
        }}>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={!!tax.enabled} onChange={(e) => setTax({ ...tax, enabled: e.target.checked })} />
            Deduct tax on payouts automatically
          </label>
          <Field label="Tax rate (bps, 500 = 5%)">
            <input className={inputClass} type="number" value={tax.rateBps} onChange={(e) => setTax({ ...tax, rateBps: Number(e.target.value) })} />
          </Field>
          <Field label="Country"><input className={inputClass} value={tax.country || ""} onChange={(e) => setTax({ ...tax, country: e.target.value })} placeholder="KE" /></Field>
          <Field label="Tax label"><input className={inputClass} value={tax.label || ""} onChange={(e) => setTax({ ...tax, label: e.target.value })} /></Field>
          <Field label="Note"><input className={inputClass} value={tax.note || ""} onChange={(e) => setTax({ ...tax, note: e.target.value })} /></Field>
          <div className="sm:col-span-2"><button type="submit" className={btnClass}>Save tax settings</button></div>
        </form>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnLine} onClick={() => void load()}>Refresh eligible</button>
        <button type="button" className={btnLine} onClick={downloadCsv}>Export Excel/CSV</button>
        <button type="button" className={btnLine} disabled={busy} onClick={() => void (async () => {
          setBusy(true);
          try {
            const m = await import("@/lib/news/api-functions");
            const r = await m.payAllEligibleFn({ data: { dryRun: true } });
            setMsg(`Dry run: ${r.total} users · net ${(r.netCents / 100).toFixed(2)} · tax ${(r.taxCents / 100).toFixed(2)}`);
          } finally { setBusy(false); }
        })()}>Dry run</button>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void (async () => {
          if (!confirm("Pay all eligible users now? Failed transfers will reverse.")) return;
          setBusy(true);
          try {
            const m = await import("@/lib/news/api-functions");
            const r = await m.payAllEligibleFn({ data: { dryRun: false } });
            setMsg(`Batch ${String(r.batchId).slice(0, 8)}: paid ${r.paid}, failed ${r.failed}, net ${(r.netCents / 100).toFixed(2)}`);
            await load();
          } finally { setBusy(false); }
        })()}>Pay all who meet minimum</button>
      </div>
      <div className="max-h-64 overflow-auto text-xs">
        <table className="w-full text-left">
          <thead><tr className="text-mute"><th className="py-1">Name</th><th>Gross</th><th>Tax</th><th>Net</th><th>Method</th><th>OK</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.userId} className="border-t border-line">
                <td className="py-1">{r.name} @{r.handle}</td>
                <td>{(r.grossCents / 100).toFixed(2)}</td>
                <td>{(r.taxCents / 100).toFixed(2)}</td>
                <td>{(r.netCents / 100).toFixed(2)}</td>
                <td>{r.method}</td>
                <td>{r.eligible ? "yes" : r.issue}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <p className="py-2 text-mute">No users at minimum yet.</p> : null}
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
    </div>
  );
}



function BankPayoutFields({
  bankName,
  setBankName,
  accountNumber,
  setAccountNumber,
  branch,
  setBranch,
  countryCode,
}: {
  bankName: string;
  setBankName: (v: string) => void;
  accountNumber: string;
  setAccountNumber: (v: string) => void;
  branch: string;
  setBranch: (v: string) => void;
  countryCode?: string;
}) {
  const [banks, setBanks] = useState<{ code: string; name: string }[]>([]);
  const cc = String(countryCode || "KE").toUpperCase().slice(0, 2);
  useEffect(() => {
    void import("@/lib/news/kenya-banks").then((m) => setBanks(m.banksForCountry(cc)));
  }, [cc]);
  const known = banks.some((b) => b.name === bankName);
  return (
    <>
      <Field label={cc === "KE" ? "Preferred bank (Kenya)" : "Preferred bank"}>
        <select
          className={inputClass}
          value={known ? bankName : bankName ? "__other__" : ""}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "__other__") {
              setBankName("");
              return;
            }
            setBankName(v);
          }}
        >
          <option value="">Select bank…</option>
          {banks.map((b) => (
            <option key={b.code} value={b.name}>
              {b.name}
            </option>
          ))}
          <option value="__other__">Other bank…</option>
        </select>
      </Field>
      {!known ? (
        <Field label="Bank name">
          <input
            className={inputClass}
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="Type bank name if not listed"
          />
        </Field>
      ) : null}
      <Field label="Account number">
        <input className={inputClass} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
      </Field>
      <Field label="Branch / branch code">
        <input className={inputClass} value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Branch name or code" />
      </Field>
    </>
  );
}

function PaymentGatewaysPanel() {
  const [gates, setGates] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<any>(null);

  async function load() {
    setErr("");
    try {
      const m = await import("@/lib/news/api-functions");
      const list = await m.paymentGatewaysAdminFn();
      const rows = Array.isArray(list) ? list : (list as any)?.gateways || [];
      setGates(rows);
      if (!rows.length) {
        setErr("No gateways returned. Defaults should appear — refresh the page or check admin role.");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load gateways.");
      setGates([]);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  function openEdit(g: any) {
    setMsg("");
    setErr("");
    setEdit({
      code: g.code,
      name: g.name || g.code,
      enabled: !!g.enabled,
      mode: g.mode === "live" ? "live" : "sandbox",
      publicKey: g.publicKey || "",
      secretKey: "",
      secretKeySet: !!g.secretKeySet,
      countriesText: Array.isArray(g.countries) ? g.countries.join(", ") : "",
      instructions: g.instructions || "",
      sortOrder: Number(g.sortOrder) || 0,
      extra: { ...(g.extra || {}) },
      // Common optional fields shown in the form
      webhookUrl: (g.extra && g.extra.webhookUrl) || "",
      passkey: (g.extra && g.extra.passkey) || "",
      shortcode: (g.extra && g.extra.shortcode) || "",
    });
  }

  async function saveGateway(e?: React.FormEvent) {
    e?.preventDefault?.();
    if (!edit?.code) {
      setErr("Select a gateway to edit.");
      return;
    }
    setBusy(true);
    setMsg("");
    setErr("");
    try {
      const m = await import("@/lib/news/api-functions");
      const countries = String(edit.countriesText ?? "")
        .split(/[\s,]+/)
        .map((c: string) => c.trim().toUpperCase())
        .filter(Boolean);
      const extra: Record<string, string> = { ...(edit.extra || {}) };
      if (edit.webhookUrl) extra.webhookUrl = String(edit.webhookUrl).trim();
      if (edit.passkey) extra.passkey = String(edit.passkey).trim();
      if (edit.shortcode) extra.shortcode = String(edit.shortcode).trim();
      const res = await m.savePaymentGatewayFn({
        data: {
          code: String(edit.code),
          name: String(edit.name || edit.code),
          enabled: !!edit.enabled,
          countries,
          publicKey: String(edit.publicKey || ""),
          secretKey: edit.secretKey?.trim() ? String(edit.secretKey).trim() : undefined,
          mode: edit.mode === "live" ? "live" : "sandbox",
          instructions: String(edit.instructions || ""),
          sortOrder: Number(edit.sortOrder) || 0,
          extra,
        },
      });
      const message =
        typeof res === "string"
          ? res
          : (res as any)?.message || `${edit.name || edit.code} saved.`;
      setMsg(message);
      setEdit(null);
      await load();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Save failed. Sign in as admin and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl tracking-tight">Payment gateways</h3>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Enable methods and paste API keys (M-Pesa Daraja, PayPal, Stripe, Flutterwave, Paystack, and more).
            Secrets are stored server-side and never shown again after save.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#635BFF] px-3 py-2 text-xs font-semibold text-white hover:bg-[#5851e0]"
            onClick={() => {
              const g = gates.find((x) => x.code === "stripe") || { code: "stripe", name: "Stripe", mode: "sandbox" };
              openEdit({ ...g, enabled: true });
            }}
          >
            Stripe
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC439] px-3 py-2 text-xs font-semibold text-[#003087] hover:bg-[#f5b820]"
            onClick={() => {
              const g = gates.find((x) => x.code === "paypal") || { code: "paypal", name: "PayPal", mode: "sandbox" };
              openEdit({ ...g, enabled: true });
            }}
          >
            PayPal
          </button>
          <a href="/desk/seo" className="mr-4 text-sm font-semibold text-claret hover:underline">SEO, partnerships and research</a>
          <a href="/desk/site-copy" className="mr-4 text-sm font-semibold text-claret hover:underline">Website text, CV price and top bar</a>
          <a href="/desk/payments-config" className="text-sm font-semibold text-claret hover:underline">
            Full payments desk →
          </a>
        </div>
      </div>
      {err ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>
      ) : null}
      {msg ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{msg}</p>
      ) : null}
      {!gates.length && !err ? <p className="text-sm text-mute">Loading gateways…</p> : null}
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card text-sm">
        {gates.map((g) => (
          <li key={g.code} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {g.name}{" "}
                <span className="font-normal text-mute">({g.code})</span>{" "}
                {g.enabled ? (
                  <span className="text-emerald-700">· on</span>
                ) : (
                  <span className="text-mute">· off</span>
                )}
              </p>
              <p className="text-xs text-mute">
                {g.countries?.length ? g.countries.join(", ") : "All countries"} · {g.mode || "sandbox"} · keys{" "}
                {g.secretKeySet ? "set" : "not set"}
              </p>
            </div>
            <button
              type="button"
              className={btnClass + " h-9 shrink-0 rounded-lg px-4"}
              onClick={(ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                openEdit(g);
              }}
            >
              Edit / API keys
            </button>
          </li>
        ))}
      </ul>

      {edit ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-3 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${edit.name || edit.code}`}
          onClick={() => !busy && setEdit(null)}
        >
          <form
            className="max-h-[92vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl border border-line bg-paper p-5 shadow-2xl"
            onClick={(ev) => ev.stopPropagation()}
            onSubmit={(ev) => void saveGateway(ev)}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-serif text-xl text-ink">Edit {edit.name || edit.code}</h4>
              <button
                type="button"
                className="rounded-lg border border-line px-2 py-1 text-sm text-mute hover:text-ink"
                disabled={busy}
                onClick={() => setEdit(null)}
              >
                Close
              </button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!edit.enabled}
                onChange={(e) => setEdit({ ...edit, enabled: e.target.checked })}
              />
              Enabled for payouts / checkout
            </label>
            <Field label="Display name">
              <input
                className={inputClass}
                value={edit.name || ""}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                autoComplete="off"
              />
            </Field>
            <Field label="Countries (ISO codes, comma-separated; empty = all)">
              <input
                className={inputClass}
                value={edit.countriesText ?? ""}
                onChange={(e) => setEdit({ ...edit, countriesText: e.target.value })}
                placeholder="KE, TZ, UG or leave empty"
                autoComplete="off"
              />
            </Field>
            <Field label="Mode">
              <select
                className={inputClass}
                value={edit.mode || "sandbox"}
                onChange={(e) => setEdit({ ...edit, mode: e.target.value })}
              >
                <option value="sandbox">Sandbox</option>
                <option value="live">Live</option>
              </select>
            </Field>
            <Field label="Public key / Client ID / Consumer key">
              <input
                className={inputClass}
                value={edit.publicKey || ""}
                onChange={(e) => setEdit({ ...edit, publicKey: e.target.value })}
                placeholder="Publishable key, Client ID, or Daraja consumer key"
                autoComplete="off"
              />
            </Field>
            <Field label="Secret / API key / Consumer secret">
              <input
                className={inputClass}
                type="password"
                value={edit.secretKey || ""}
                onChange={(e) => setEdit({ ...edit, secretKey: e.target.value })}
                placeholder={edit.secretKeySet ? "•••• already set — paste to replace" : "Paste secret API key"}
                autoComplete="new-password"
              />
            </Field>
            {(edit.code === "mpesa" || edit.code === "airtel_money" || edit.code === "mtn_momo") && (
              <>
                <Field label="Passkey (optional)">
                  <input
                    className={inputClass}
                    value={edit.passkey || ""}
                    onChange={(e) => setEdit({ ...edit, passkey: e.target.value })}
                    placeholder="M-Pesa / mobile money passkey"
                    autoComplete="off"
                  />
                </Field>
                <Field label="Shortcode / Till / Paybill (optional)">
                  <input
                    className={inputClass}
                    value={edit.shortcode || ""}
                    onChange={(e) => setEdit({ ...edit, shortcode: e.target.value })}
                    placeholder="e.g. 174379"
                    autoComplete="off"
                  />
                </Field>
              </>
            )}
            <Field label="Webhook / callback URL (optional)">
              <input
                className={inputClass}
                value={edit.webhookUrl || ""}
                onChange={(e) => setEdit({ ...edit, webhookUrl: e.target.value })}
                placeholder="https://yoursite.com/api/…"
                autoComplete="off"
              />
            </Field>
            <Field label="Operator instructions">
              <textarea
                className={areaClass}
                rows={2}
                value={edit.instructions || ""}
                onChange={(e) => setEdit({ ...edit, instructions: e.target.value })}
              />
            </Field>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="submit" className={btnClass + " h-10 rounded-lg px-5"} disabled={busy}>
                {busy ? "Saving…" : "Save API keys"}
              </button>
              <button
                type="button"
                className={btnLine + " h-10 rounded-lg px-5"}
                disabled={busy}
                onClick={() => setEdit(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}


function FinalizeAdminPanel() {
  const [traffic, setTraffic] = useState<any>(null);
  const [scope, setScope] = useState<any>({ scope: "worldwide", countries: [], blockAllUsers: false });
  const [msg, setMsg] = useState("");
  const [requireEmailVerification, setRequireEmailVerification] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const m = await import("@/lib/news/api-functions");
        const scopeRes = await m.registrationScopeFn().catch(() => null);
        setScope(
          scopeRes && typeof scopeRes === "object"
            ? {
                scope: scopeRes.scope || "worldwide",
                countries: Array.isArray(scopeRes.countries) ? scopeRes.countries : [],
                blockAllUsers: Boolean(scopeRes.blockAllUsers),
              }
            : { scope: "worldwide", countries: [], blockAllUsers: false },
        );
        const trafficRes = await m.adminTrafficFn().catch(() => null);
        setTraffic(trafficRes && typeof trafficRes === "object" ? trafficRes : null);
        try {
          const x = await m.siteExtrasFn().catch(() => null);
          if (x && typeof x.requireEmailVerification === "boolean") setRequireEmailVerification(x.requireEmailVerification);
        } catch { /* */ }
      } catch { /* */ }
    })();
  }, []);

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Site controls · traffic · cleanup</h3>
      <div className="space-y-2">
        <h4 className="font-semibold">Registration</h4>
        <select className={inputClass} value={(scope && scope.scope) || "worldwide"} onChange={(e) => setScope({ ...(scope || {}), scope: e.target.value })}>
          <option value="worldwide">All countries</option>
          <option value="kenya_only">Kenya only</option>
          <option value="custom">Custom country list</option>
        </select>
        {(scope && scope.scope) === "custom" ? (
          <input className={inputClass} placeholder="KE, NG, US" value={((scope && scope.countries) || []).join(",")} onChange={(e) => setScope({ ...(scope || {}), countries: e.target.value.split(/[\s,]+/).filter(Boolean) })} />
        ) : null}
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={!!(scope && scope.blockAllUsers)} onChange={(e) => setScope({ ...(scope || {}), blockAllUsers: e.target.checked })} /> Temporarily block all new logins/registrations
        </label>
        <button type="button" className={btnClass} onClick={() => void (async () => {
          const m = await import("@/lib/news/api-functions");
          setMsg(await m.saveRegistrationScopeFn({ data: scope }));
        })()}>Save registration scope</button>
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={requireEmailVerification}
            onChange={(e) => setRequireEmailVerification(e.target.checked)}
          />
          <span>
            <strong>Require email verification</strong> before authors can publish.
            When off, publishing works without verifying email. Admins always publish unrestricted.
          </span>
        </label>
        <button
          type="button"
          className={btnLine}
          onClick={() => void (async () => {
            const m = await import("@/lib/news/api-functions");
            try {
              await m.saveSiteExtrasFn({ data: { requireEmailVerification } });
              setMsg("Email verification setting saved.");
            } catch (e: any) {
              // Fallback: try settings-extra save if named differently
              try {
                await (m as any).saveSettingsExtraFn?.({ data: { requireEmailVerification } });
                setMsg("Email verification setting saved.");
              } catch {
                setMsg(String(e?.message || e || "Could not save email verification setting"));
              }
            }
          })()}
        >
          Save email verification setting
        </button>
      </div>
      <div>
        <h4 className="font-semibold">Traffic (24h)</h4>
        <p className="text-sm">{traffic ? `${traffic.hits24h} hits` : "—"}</p>
        <ul className="text-xs text-mute">
          {(traffic?.byCountry || []).slice(0, 8).map((c: any) => (
            <li key={c.country}>{c.country}: {c.hits}</li>
          ))}
        </ul>
        <div className="mt-2 max-h-40 overflow-auto text-xs">
          {(traffic?.recentUsers || []).map((u: any) => (
            <div key={u.userId}>{u.name} · {u.country || "?"} · IP {u.lastIp || "—"} · {u.lastGeo || ""}</div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnLine} onClick={() => void (async () => {
          const m = await import("@/lib/news/api-functions");
          setMsg(await m.runCleanupFn());
        })()}>Clean temporary files</button>
        <button type="button" className={btnLine} onClick={() => void (async () => {
          const m = await import("@/lib/news/api-functions");
          setMsg(await m.seedLegalFn());
        })()}>Refresh About / Privacy / Terms copy</button>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
    </div>
  );
}










function EventHubSettingsPanel() {
  const [form, setForm] = useState({
    activationFeeCents: 0,
    activationEnabled: true,
    commissionPct: 10,
    minWithdrawalCents: 50000,
    currency: "KES",
  });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    void import("@/lib/news/api-functions").then(async (m) => {
      const s = await m.getEventHubSettingsFn().catch(() => null);
      if (s) setForm({
        activationFeeCents: s.activationFeeCents ?? 0,
        activationEnabled: s.activationEnabled !== false,
        commissionPct: s.commissionPct ?? 10,
        minWithdrawalCents: s.minWithdrawalCents ?? 50000,
        currency: s.currency || "KES",
      });
    });
  }, []);
  return (
    <div className="mt-8 space-y-3 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">EventsHub fees & activation</h3>
      <p className="text-sm text-mute">
        Organizers see the activation amount only on their dashboard. They must activate before submitting events for approval.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">Activation fee (cents)
          <input className={inputClass + " mt-1 w-full"} type="number" value={form.activationFeeCents}
            onChange={(e) => setForm({ ...form, activationFeeCents: Number(e.target.value) })} />
        </label>
        <label className="text-sm">Commission %
          <input className={inputClass + " mt-1 w-full"} type="number" value={form.commissionPct}
            onChange={(e) => setForm({ ...form, commissionPct: Number(e.target.value) })} />
        </label>
        <label className="text-sm">Min withdrawal (cents)
          <input className={inputClass + " mt-1 w-full"} type="number" value={form.minWithdrawalCents}
            onChange={(e) => setForm({ ...form, minWithdrawalCents: Number(e.target.value) })} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.activationEnabled}
            onChange={(e) => setForm({ ...form, activationEnabled: e.target.checked })} />
          Require activation
        </label>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      <button type="button" className={btnClass} onClick={() =>
        void import("@/lib/news/api-functions").then((m) =>
          m.adminSaveEventHubSettingsFn({ data: form }).then(() => setMsg("EventsHub settings saved.")),
        )
      }>Save EventsHub settings</button>
    </div>
  );
}

function EventsModerationPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  async function load() {
    const m = await import("@/lib/news/api-functions");
    const list = await m.adminListPendingEventsFn().catch(() => []);
    setRows(Array.isArray(list) ? list : []);
  }
  useEffect(() => {
    void load();
  }, []);
  async function act(id: string, action: "approve" | "reject" | "feature" | "unfeature") {
    const m = await import("@/lib/news/api-functions");
    await m.adminModerateEventFn({ data: { id, action } });
    setMsg(`${action} applied.`);
    await load();
  }
  return (
    <div className="mt-8 space-y-3 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Events moderation</h3>
      <p className="text-sm text-mute">Approve organizer submissions before they appear on the public Events page. Feature placements optional.</p>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      <ul className="divide-y divide-line rounded-xl border border-line">
        {rows.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <span>
              <strong>{e.title}</strong>{" "}
              <span className="text-mute">
                {e.status} · {e.startsAt?.slice?.(0, 16)} · {e.city || e.locationName}
              </span>
            </span>
            <span className="flex flex-wrap gap-2">
              <button type="button" className="text-xs font-semibold text-green-800 underline" onClick={() => void act(e.id, "approve")}>
                Approve
              </button>
              <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(e.id, "reject")}>
                Reject
              </button>
              <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void act(e.id, "feature")}>
                Feature
              </button>
            </span>
          </li>
        ))}
        {!rows.length ? <li className="px-3 py-4 text-mute">No pending drafts.</li> : null}
      </ul>
    </div>
  );
}

function HubCategoriesCmsPanel() {
  const HUBS = [
    { key: "soko", label: "SokoHub" },
    { key: "heartbridge", label: "HeartBridge" },
    { key: "hope", label: "Hope Stories" },
    { key: "directory", label: "BizConnect" },
    { key: "events", label: "EventsHub" },
  ];
  const [hub, setHub] = useState("soko");
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ id: "", slug: "", name: "", sortOrder: 0, enabled: true });

  async function load(h = hub) {
    const m = await import("@/lib/news/api-functions");
    const list = await m.listHubCategoriesFn({ data: { hubKey: h, all: true } }).catch(() => []);
    setRows(Array.isArray(list) ? list : []);
  }
  useEffect(() => {
    void load();
  }, [hub]);

  async function save() {
    setMsg("");
    try {
      const m = await import("@/lib/news/api-functions");
      await m.adminSaveHubCategoryFn({
        data: {
          id: form.id || undefined,
          hubKey: hub,
          slug: form.slug || form.name,
          name: form.name,
          sortOrder: Number(form.sortOrder) || 0,
          enabled: form.enabled,
        },
      });
      setMsg("Category saved.");
      setForm({ id: "", slug: "", name: "", sortOrder: 0, enabled: true });
      await load();
    } catch (e: any) {
      setMsg(String(e?.message || e));
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this category?")) return;
    const m = await import("@/lib/news/api-functions");
    await m.adminDeleteHubCategoryFn({ data: { id } });
    await load();
  }

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Hub categories (navbar feeds)</h3>
      <p className="text-sm text-mute">
        Horizontal categories on SokoHub, HeartBridge, Hope, BizConnect and Events public pages. Programme / how-it-works copy stays under Me and CMS pages.
      </p>
      <div className="flex flex-wrap gap-2">
        {HUBS.map((h) => (
          <button
            key={h.key}
            type="button"
            className={hub === h.key ? btnClass + " bg-claret text-white" : btnLine}
            onClick={() => setHub(h.key)}
          >
            {h.label}
          </button>
        ))}
        <button
          type="button"
          className={btnLine}
          onClick={() =>
            void import("@/lib/news/api-functions").then((m) => m.seedHubCategoriesFn()).then(() => load())
          }
        >
          Seed defaults
        </button>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      <div className="grid gap-2 rounded-xl border border-line p-4 sm:grid-cols-3">
        <input
          className={inputClass}
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Slug (optional)"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
        />
        <input
          className={inputClass}
          type="number"
          placeholder="Sort"
          value={form.sortOrder}
          onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
          Enabled
        </label>
        <button type="button" className={btnClass} disabled={!form.name} onClick={() => void save()}>
          {form.id ? "Update" : "Add category"}
        </button>
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <span>
              <strong>{r.name}</strong> <span className="text-mute">({r.slug})</span>
              {!r.enabled ? <span className="ml-2 text-amber-700">off</span> : null}
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                className="text-xs font-semibold text-claret underline"
                onClick={() =>
                  setForm({
                    id: r.id,
                    slug: r.slug,
                    name: r.name,
                    sortOrder: r.sortOrder ?? r.sort_order ?? 0,
                    enabled: r.enabled !== false,
                  })
                }
              >
                Edit
              </button>
              <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void remove(r.id)}>
                Delete
              </button>
            </span>
          </li>
        ))}
        {!rows.length ? <li className="px-3 py-4 text-mute">No categories — seed defaults.</li> : null}
      </ul>
    </div>
  );
}

function MeDirectoryCmsPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    id: "",
    groupKey: "products",
    label: "",
    href: "",
    summary: "",
    pageSlug: "",
    sortOrder: 0,
    enabled: true,
  });

  async function load() {
    const m = await import("@/lib/news/api-functions");
    const list = await m.adminListMeDirectoryFn().catch(() => []);
    setRows(Array.isArray(list) ? list : []);
  }
  useEffect(() => {
    void load().catch(() => undefined);
  }, []);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const m = await import("@/lib/news/api-functions");
      await m.adminSaveMeLinkFn({
        data: {
          id: form.id || undefined,
          groupKey: form.groupKey,
          label: form.label,
          href: form.href,
          summary: form.summary,
          pageSlug: form.pageSlug,
          sortOrder: Number(form.sortOrder) || 0,
          enabled: form.enabled,
        },
      });
      setMsg("Me link saved.");
      setForm({ id: "", groupKey: "products", label: "", href: "", summary: "", pageSlug: "", sortOrder: 0, enabled: true });
      await load();
    } catch (e: any) {
      setMsg(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function seed() {
    setBusy(true);
    try {
      const m = await import("@/lib/news/api-functions");
      await m.seedMeDirectoryFn();
      setMsg("Me directory seed refreshed.");
      await load();
    } catch (e: any) {
      setMsg(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Me directory (CMS)</h3>
      <p className="text-sm text-mute">
        Manage sections on the Me page: Community reporting, Products &amp; careers, Hubs &amp; services, Join &amp; contribute, Company, Legal.
        Labels and destinations are stored in the database — nothing permanent is hardcoded in the Me UI.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnLine} disabled={busy} onClick={() => void seed()}>
          Seed / refresh default Me links
        </button>
        <button type="button" className={btnLine} onClick={() => void load()}>
          Reload
        </button>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}

      <div className="grid gap-2 rounded-xl border border-line bg-card p-4 sm:grid-cols-2">
        <label className="text-sm">
          Section
          <select
            className={inputClass + " mt-1 w-full"}
            value={form.groupKey}
            onChange={(e) => setForm({ ...form, groupKey: e.target.value })}
          >
            <option value="community">Community reporting</option>
            <option value="products">Products &amp; careers</option>
            <option value="hubs">Hubs &amp; services</option>
            <option value="join">Join &amp; contribute</option>
            <option value="company">Company</option>
            <option value="legal">Legal</option>
          </select>
        </label>
        <label className="text-sm">
          Label
          <input
            className={inputClass + " mt-1 w-full"}
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            placeholder="e.g. CareerBridge Jobs"
          />
        </label>
        <label className="text-sm">
          Link URL
          <input
            className={inputClass + " mt-1 w-full"}
            value={form.href}
            onChange={(e) => setForm({ ...form, href: e.target.value })}
            placeholder="/jobs"
          />
        </label>
        <label className="text-sm">
          Sort order
          <input
            className={inputClass + " mt-1 w-full"}
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
          />
        </label>
        <label className="text-sm sm:col-span-2">
          Optional summary (not shown on simple Me list)
          <input
            className={inputClass + " mt-1 w-full"}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
        </label>
        <label className="text-sm">
          Optional page slug (CMS guide)
          <input
            className={inputClass + " mt-1 w-full"}
            value={form.pageSlug}
            onChange={(e) => setForm({ ...form, pageSlug: e.target.value })}
            placeholder="author_guidelines"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          />
          Enabled on Me page
        </label>
        <div className="sm:col-span-2">
          <button type="button" className={btnClass} disabled={busy || !form.label || !form.href} onClick={() => void save()}>
            {form.id ? "Update link" : "Add link"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-mute">
            <tr>
              <th className="px-3 py-2">Section</th>
              <th className="px-3 py-2">Label</th>
              <th className="px-3 py-2">Href</th>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">On</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-line">
                <td className="px-3 py-2">{r.group_key || r.groupKey}</td>
                <td className="px-3 py-2 font-medium">{r.label}</td>
                <td className="px-3 py-2 text-mute">{r.href}</td>
                <td className="px-3 py-2">{r.sort_order ?? r.sortOrder}</td>
                <td className="px-3 py-2">{r.enabled === false ? "No" : "Yes"}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    className="text-xs font-semibold text-claret underline"
                    onClick={() =>
                      setForm({
                        id: String(r.id || ""),
                        groupKey: String(r.group_key || r.groupKey || "products"),
                        label: String(r.label || ""),
                        href: String(r.href || ""),
                        summary: String(r.summary || ""),
                        pageSlug: String(r.page_slug || r.pageSlug || ""),
                        sortOrder: Number(r.sort_order ?? r.sortOrder ?? 0),
                        enabled: r.enabled !== false,
                      })
                    }
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td className="px-3 py-4 text-mute" colSpan={6}>
                  No rows yet — use Seed / refresh.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CmsPagesPanel() {
  const [pages, setPages] = useState<any[]>([]);
  const [slug, setSlug] = useState("about");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [extras, setExtras] = useState<any>({
    joinBenefitsHtml: "",
    memberGuideUrl: "",
    memberGuideLabel: "",
    savingsIntroMd: "",
    requireEmailVerification: true,
  });
  const [msg, setMsg] = useState("");

  async function loadList() {
    const m = await import("@/lib/news/api-functions");
    try {
      setPages(await adminRead("cmsPages", () => m.listCmsPagesFn()));
    } catch (e) {
      setMsg(`Could not load CMS pages: ${e instanceof Error ? e.message : "unknown error"}`);
    }
    const ex = await m.siteExtrasFn().catch(() => null);
    setExtras(
      ex && typeof ex === "object"
        ? {
            joinBenefitsHtml: ex.joinBenefitsHtml || "",
            memberGuideUrl: ex.memberGuideUrl || "",
            memberGuideLabel: ex.memberGuideLabel || "",
            savingsIntroMd: ex.savingsIntroMd || "",
            requireEmailVerification: typeof ex.requireEmailVerification === "boolean" ? ex.requireEmailVerification : true,
          }
        : {
            joinBenefitsHtml: "",
            memberGuideUrl: "",
            memberGuideLabel: "",
            savingsIntroMd: "",
            requireEmailVerification: true,
          },
    );
  }
  useEffect(() => { void loadList().catch(() => undefined); }, []);

  async function loadOne(s: string) {
    setSlug(s);
    const m = await import("@/lib/news/api-functions");
    const p = await m.getCmsPageFn({ data: { slug: s } });
    if (p) {
      setTitle(p.title);
      setSummary(p.summary);
      setBody(p.body);
    }
  }

  return (
    <div className="mt-8 space-y-4 border-t border-line pt-6">
      <h3 className="font-serif text-2xl">Website pages (CMS)</h3>
      <p className="text-sm text-mute">
        Edit About, Privacy, Terms, Help, Savings intro, and other public pages here. Nothing is permanently hardcoded—save to update the live site.
        Copy is written for professional newsroom standards and advertising-partner expectations (clear ownership, privacy disclosures, no requests to click ads, no guaranteed-income claims).
      </p>
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button key={p.slug} type="button" className={btnLine} onClick={() => void loadOne(p.slug)}>
            {p.slug}
          </button>
        ))}
        <button type="button" className={btnLine} onClick={() => void (async () => {
          const m = await import("@/lib/news/api-functions");
          setMsg(await m.seedCmsPagesFn({ data: { force: true } }));
          await loadList();
        })()}>Re-seed default professional copy</button>
      </div>
      <Field label="Slug"><input className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value)} /></Field>
      <Field label="Title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Summary (meta description)"><input className={inputClass} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
      <Field label="Body (Markdown-style text)">
        <textarea className={inputClass} rows={14} value={body} onChange={(e) => setBody(e.target.value)} />
      </Field>
      <button type="button" className={btnClass} onClick={() => void (async () => {
        const m = await import("@/lib/news/api-functions");
        setMsg(await m.saveCmsPageFn({ data: { slug, title, summary, body } }));
        await loadList();
      })()}>Save page</button>

      <h4 className="pt-4 font-semibold">Join page benefits (HTML)</h4>
      <textarea className={inputClass} rows={8} value={(extras && extras.joinBenefitsHtml) || ""} onChange={(e) => setExtras({ ...(extras || {}), joinBenefitsHtml: e.target.value })} />
      <h4 className="font-semibold">Member guide download URL (PDF or DOC you host)</h4>
      <input className={inputClass} value={(extras && extras.memberGuideUrl) || ""} onChange={(e) => setExtras({ ...(extras || {}), memberGuideUrl: e.target.value })} placeholder="https://…/Ledgerline-Guide.pdf" />
      <input className={inputClass} value={(extras && extras.memberGuideLabel) || ""} onChange={(e) => setExtras({ ...(extras || {}), memberGuideLabel: e.target.value })} placeholder="Download full website guide" />
      <h4 className="font-semibold">Savings page introduction</h4>
      <textarea className={inputClass} rows={8} value={(extras && extras.savingsIntroMd) || ""} onChange={(e) => setExtras({ ...(extras || {}), savingsIntroMd: e.target.value })} />
      <button type="button" className={btnClass} onClick={() => void (async () => {
        const m = await import("@/lib/news/api-functions");
        setMsg(await m.saveSiteExtrasFn({ data: extras }));
      })()}>Save join benefits, guide link & savings intro</button>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
    </div>
  );
}

/** One-click content setup: articles + marketplace services without CLI */
function OneClickSetupTab() {
  const [status, setStatus] = useState<{ articles: number; services: number; spaces: number } | null>(null);
  const [mig, setMig] = useState<{ appliedCount?: number; pendingCount?: number; pending?: string[]; error?: string } | null>(null);
  const [log, setLog] = useState("");
  const [busy, setBusy] = useState(false);
  const [includeArticles, setIncludeArticles] = useState(true);
  const [includeServices, setIncludeServices] = useState(true);
  const [maxArticles, setMaxArticles] = useState(180);
  const [askLoad, setAskLoad] = useState(false);

  async function refresh() {
    try {
      const { setupStatusFn, migrationStatusFn } = await import("@/lib/news/one-click-setup");
      const [s, m] = await Promise.all([setupStatusFn(), migrationStatusFn()]);
      if (!s || !m) throw new Error("The server sent back no data for this section. Reload the page. If it happens again, open the browser's Network tab, find the request to the function, and send its status code and response.");
      setStatus(s);
      setMig(m);
    } catch (e) {
      setLog((e as Error).message);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runMigrations() {
    setBusy(true);
    setLog("Running database migrations…");
    try {
      const { runMigrationsFn } = await import("@/lib/news/one-click-setup");
      const res = await runMigrationsFn();
      const lines = [res.message];
      if (res.applied?.length) lines.push("Applied:", ...res.applied);
      if (res.failed) lines.push("", `Stopped at ${res.failed}. Fix that file (System → Errors and code editor) and run again.`);
      setLog(lines.join("\n"));
      await refresh();
    } catch (e) {
      setLog((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function runSetup() {
    setBusy(true);
    setAskLoad(false);
    setLog("Loading content… this can take a minute for a full article load.");
    try {
      const { runOneClickSetupFn } = await import("@/lib/news/one-click-setup");
      const report = await runOneClickSetupFn({
        data: { includeArticles, includeServices, maxArticles },
      });
      setLog(report.message + (report.errors?.length ? "\n\nWarnings:\n" + report.errors.slice(0, 15).join("\n") : ""));
      await refresh();
    } catch (e) {
      setLog((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const nothingSelected = !includeArticles && !includeServices;
  const card = "rounded-2xl border border-line bg-white p-5 shadow-sm";
  const pendingCount = mig?.pendingCount ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-ink">Setup</h2>
        <p className="mt-2 max-w-3xl text-sm text-mute">
          Fill the public site with demo articles and live service listings, and apply database migrations. No terminal commands.
          Safe to re-run: existing slugs are updated, not duplicated. You must be signed in as an admin.
        </p>
        <p className="mt-2 max-w-3xl text-sm text-mute">
          If a migration fails, open <strong className="text-ink">System → Errors and code editor</strong>, fix the SQL, save it, then run migrations again.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Approved articles", value: status?.articles },
          { label: "Provider spaces", value: status?.spaces },
          { label: "Live services", value: status?.services },
        ].map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-white p-4 text-center shadow-sm">
            <p className="text-2xl font-bold tabular-nums text-ink">{t.value ?? "—"}</p>
            <p className="mt-0.5 text-xs text-mute">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card} aria-labelledby="setup-migrations">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="setup-migrations" className="text-base font-bold text-ink">Database migrations</h3>
              <p className="mt-1 text-sm text-mute">Applies pending SQL files from <code className="text-xs">migrations/</code>. Already-applied files are skipped.</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${pendingCount ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>
              {mig?.error ? "Could not check" : mig ? (pendingCount ? `${pendingCount} pending` : "Up to date") : "Checking"}
            </span>
          </div>
          {mig?.error ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{mig.error}</p> : null}
          <p className="mt-3 text-sm text-mute">Applied: <strong className="text-ink">{mig?.appliedCount ?? "—"}</strong></p>
          {mig?.pending && mig.pending.length > 0 ? (
            <ul className="mt-2 max-h-32 overflow-auto rounded-lg bg-paper p-3 text-xs text-mute">
              {mig.pending.map((n) => <li key={n}>{n}</li>)}
            </ul>
          ) : null}
          <button type="button" disabled={busy} onClick={() => void runMigrations()} className={btnClass + " mt-4 w-full"}>
            {busy ? "Working…" : "Run database migrations"}
          </button>
        </section>

        <section className={card} aria-labelledby="setup-content">
          <h3 id="setup-content" className="text-base font-bold text-ink">Load demo content</h3>
          <p className="mt-1 text-sm text-mute">Adds sample stories and marketplace listings so the public pages are not empty. Use it on a new site.</p>
          <div className="mt-4 space-y-3 text-sm text-ink">
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1 h-4 w-4 rounded border-line text-claret" checked={includeArticles} onChange={(e) => setIncludeArticles(e.target.checked)} />
              <span>Editorial articles (money, tech, health, and more)</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1 h-4 w-4 rounded border-line text-claret" checked={includeServices} onChange={(e) => setIncludeServices(e.target.checked)} />
              <span>Marketplace: provider spaces and live services (repair, tutoring, design, fitness, cleaning)</span>
            </label>
            <label className="flex items-center gap-2">
              Maximum articles
              <input type="number" min={12} max={180} value={maxArticles} disabled={!includeArticles}
                onChange={(e) => setMaxArticles(Math.min(180, Math.max(12, Math.round(Number(e.target.value) || 12))))}
                className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm disabled:opacity-50" />
              <span className="text-xs text-mute">12 to 180</span>
            </label>
          </div>

          {nothingSelected ? <p className="mt-3 text-sm text-amber-800">Choose at least one kind of content.</p> : null}

          {!askLoad ? (
            <button type="button" disabled={busy || nothingSelected} onClick={() => setAskLoad(true)} className={btnClass + " mt-4 w-full"}>
              Load content onto the website…
            </button>
          ) : (
            <div className="mt-4 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200">
              <p className="text-sm text-amber-900">This adds demo content to the live site. Existing content with the same web address is updated.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => void runSetup()} className="rounded-lg bg-claret px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {busy ? "Loading…" : "Yes, load the content"}
                </button>
                <button type="button" className={btnLine} onClick={() => setAskLoad(false)}>Cancel</button>
              </div>
            </div>
          )}
        </section>
      </div>

      {log ? (
        <section className={card} aria-label="Setup log">
          <h3 className="text-sm font-bold text-ink">Last result</h3>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-paper p-3 text-xs text-ink">{log}</pre>
        </section>
      ) : null}
    </div>
  );
}

function TypographyTab() {
  const [form, setForm] = useState({
    bodyFont: "Source Sans 3",
    headingFont: "Fraunces",
    titleSizePx: 36,
    h2SizePx: 24,
    h3SizePx: 20,
    bodySizePx: 18,
    lineHeight: 1.65,
    paragraphSpacingPx: 16,
    headingSpacingPx: 20,
    letterSpacingEm: 0,
    cvBodyFont: "Calibri",
    cvHeadingFont: "Calibri",
    cvNameSizePx: 22,
    cvSectionSizePx: 12,
    cvBodySizePx: 10,
    cvLineHeight: 1.35,
    cvSectionSpacingPx: 10,
  });
  const [fonts, setFonts] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const { getTypographyFn, FONT_CHOICES } = await import("@/lib/news/typography-function");
        const s = await getTypographyFn();
        setForm({ ...form, ...s });
        setFonts([...FONT_CHOICES]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load typography");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const { saveTypographyFn } = await import("@/lib/news/typography-function");
      const res = await saveTypographyFn({ data: form });
      setNote("Typography saved. Refresh the public site to see article title, body, and subheading sizes.");
      if (res.settings) setForm({ ...form, ...res.settings });
      // live-apply on this page
      document.documentElement.setAttribute(
        "style",
        [
          `--font-sans: "${form.bodyFont}", "Segoe UI", Arial, sans-serif`,
          `--font-serif: "${form.headingFont}", Georgia, serif`,
          `--font-body: "${form.bodyFont}", "Segoe UI", Arial, sans-serif`,
          `--font-heading: "${form.headingFont}", Georgia, serif`,
          `--title-size: ${form.titleSizePx}px`,
          `--h2-size: ${form.h2SizePx}px`,
          `--h3-size: ${form.h3SizePx}px`,
          `--body-size: ${form.bodySizePx}px`,
          `--body-line-height: ${form.lineHeight}`,
          `--paragraph-spacing: ${form.paragraphSpacingPx}px`,
          `--heading-spacing: ${form.headingSpacingPx}px`,
          `--letter-spacing: ${form.letterSpacingEm}em`,
        ].join("; "),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const fontOptions = fonts.length
    ? fonts
    : ["Calibri", "Arial", "Georgia", "Times New Roman", "Source Sans 3", "Fraunces", "Roboto", "Open Sans"];

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="font-serif text-2xl">Theme fonts &amp; article typography</h2>
        <p className="mt-2 text-sm text-mute">
          Controls site body text, article titles, and subheadings (H2/H3 are detected automatically in article HTML).
          CV defaults apply to the online CV builder; each user can still override fonts on their CV.
        </p>
      </div>
      {error ? <p className="text-sm text-claret">{error}</p> : null}
      {note ? <p className="text-sm text-green-800">{note}</p> : null}

      <section className="space-y-3 border border-line bg-card p-4">
        <h3 className="font-semibold">Site &amp; articles</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Body / theme font
            <select className="mt-1 w-full border border-line px-2 py-2" value={form.bodyFont} onChange={(e) => set("bodyFont", e.target.value)}>
              {fontOptions.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Heading font (titles &amp; subheadings)
            <select className="mt-1 w-full border border-line px-2 py-2" value={form.headingFont} onChange={(e) => set("headingFont", e.target.value)}>
              {fontOptions.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Article title size (px)
            <input type="number" min={18} max={72} className="mt-1 w-full border border-line px-2 py-2" value={form.titleSizePx} onChange={(e) => set("titleSizePx", Number(e.target.value) || 36)} />
          </label>
          <label className="text-sm">
            Subheading H2 size (px)
            <input type="number" min={14} max={48} className="mt-1 w-full border border-line px-2 py-2" value={form.h2SizePx} onChange={(e) => set("h2SizePx", Number(e.target.value) || 24)} />
          </label>
          <label className="text-sm">
            Subheading H3 size (px)
            <input type="number" min={12} max={36} className="mt-1 w-full border border-line px-2 py-2" value={form.h3SizePx} onChange={(e) => set("h3SizePx", Number(e.target.value) || 20)} />
          </label>
          <label className="text-sm">
            Body content size (px)
            <input type="number" min={12} max={28} className="mt-1 w-full border border-line px-2 py-2" value={form.bodySizePx} onChange={(e) => set("bodySizePx", Number(e.target.value) || 18)} />
          </label>
          <label className="text-sm">
            Line height
            <input type="number" min={1.1} max={2.4} step={0.05} className="mt-1 w-full border border-line px-2 py-2" value={form.lineHeight} onChange={(e) => set("lineHeight", Number(e.target.value) || 1.65)} />
          </label>
          <label className="text-sm">
            Spacing between paragraphs (px)
            <input type="number" min={4} max={48} className="mt-1 w-full border border-line px-2 py-2" value={form.paragraphSpacingPx} onChange={(e) => set("paragraphSpacingPx", Number(e.target.value) || 16)} />
          </label>
          <label className="text-sm">
            Spacing around subheadings (px)
            <input type="number" min={4} max={48} className="mt-1 w-full border border-line px-2 py-2" value={form.headingSpacingPx} onChange={(e) => set("headingSpacingPx", Number(e.target.value) || 20)} />
          </label>
          <label className="text-sm">
            Letter spacing (em)
            <input type="number" min={-0.05} max={0.2} step={0.01} className="mt-1 w-full border border-line px-2 py-2" value={form.letterSpacingEm} onChange={(e) => set("letterSpacingEm", Number(e.target.value) || 0)} />
          </label>
        </div>
        <div className="story-body mt-4 rounded border border-line bg-paper p-4 text-sm">
          <h1 className="story-title">Sample article title</h1>
          <h2>Detected subheading (H2)</h2>
          <p>Body paragraph uses your body font, size, line height, and paragraph spacing. Subheadings are the H2/H3 tags in article HTML.</p>
          <h3>Smaller subheading (H3)</h3>
          <p>Another paragraph so spacing is visible.</p>
        </div>
      </section>

      <section className="space-y-3 border border-line bg-card p-4">
        <h3 className="font-semibold">CV builder defaults</h3>
        <p className="text-xs text-mute">Users creating CVs online can still change fonts per CV. These are the starting defaults.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            CV body font
            <select className="mt-1 w-full border border-line px-2 py-2" value={form.cvBodyFont} onChange={(e) => set("cvBodyFont", e.target.value)}>
              {fontOptions.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            CV heading font
            <select className="mt-1 w-full border border-line px-2 py-2" value={form.cvHeadingFont} onChange={(e) => set("cvHeadingFont", e.target.value)}>
              {fontOptions.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Name size (px)
            <input type="number" className="mt-1 w-full border border-line px-2 py-2" value={form.cvNameSizePx} onChange={(e) => set("cvNameSizePx", Number(e.target.value) || 22)} />
          </label>
          <label className="text-sm">
            Section size (px)
            <input type="number" className="mt-1 w-full border border-line px-2 py-2" value={form.cvSectionSizePx} onChange={(e) => set("cvSectionSizePx", Number(e.target.value) || 12)} />
          </label>
          <label className="text-sm">
            CV body size (px)
            <input type="number" className="mt-1 w-full border border-line px-2 py-2" value={form.cvBodySizePx} onChange={(e) => set("cvBodySizePx", Number(e.target.value) || 10)} />
          </label>
          <label className="text-sm">
            CV line height
            <input type="number" step={0.05} className="mt-1 w-full border border-line px-2 py-2" value={form.cvLineHeight} onChange={(e) => set("cvLineHeight", Number(e.target.value) || 1.35)} />
          </label>
          <label className="text-sm">
            CV section spacing (px)
            <input type="number" className="mt-1 w-full border border-line px-2 py-2" value={form.cvSectionSpacingPx} onChange={(e) => set("cvSectionSpacingPx", Number(e.target.value) || 10)} />
          </label>
        </div>
      </section>

      <button type="button" disabled={busy} onClick={() => void save()} className="bg-claret px-6 py-3 font-semibold text-white disabled:opacity-60">
        {busy ? "Saving…" : "Save typography"}
      </button>
    </div>
  );
}
