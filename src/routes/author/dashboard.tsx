/**
 * Elegant Authors dashboard — earnings, payouts, payment methods (all gateways), stories.
 */
import { useEffect, useState } from "react";
import { useDashData } from "@/lib/client/use-dash-data";
import { PayoutMethodCard, usePayout } from "@/components/payout-method-card";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AuthorStudioShell,
  StudioStat,
  PortfolioTabs,
  PortfolioRow,
  TaskCard,
  ComposePromoCard,
  EditorialKanban,
  type StudioTab,
} from "@/components/author-studio-shell";
import { DashboardShell, DashCard, DashStat } from "@/components/dashboard-shell";
import { RequireAuth, SignedIn, SignedOut, RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { serviceKeyFromAuthEmail, isServiceAuthEmail } from "@/lib/auth/service-identity";
import { navigateToResolvedDashboard } from "@/lib/auth/resolve-dashboard";
import { loadAuthorDashboardFn, loadDeskFn } from "@/lib/news/api-functions";
import { btnClass, inputClass, Field } from "@/components/ui";
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { AuthorFranchisePanel } from "@/components/author-franchise-panel";
import { useFranchisePolicy } from "@/components/franchise-policy";
import { RoleEnhancements } from "@/components/role-dashboard-kit";

export const Route = createFileRoute("/author/dashboard")({
  head: () => ({
    meta: [
      { title: "Author dashboard · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthorDashboardPage,
});

/**
 * Soft auth gate — never bounce authors to homepage.
 * Pending session: show shell. Signed out: stay here with sign-in CTA.
 * Signed in: render full AuthorDashboard (does not require desk/admin role).
 */
function AuthorDashboardPage() {
  const { user, isPending } = useCurrentUserState();
  // Staff never paint author studio — resolve once to /desk
  useEffect(() => {
    if (!user?.id) return;
    void navigateToResolvedDashboard({ fallbackPath: "/author/dashboard", stayIfThere: true });
  }, [user?.id]);

  if (!isPending && !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f6f9] px-4">
        <div className="max-w-md text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-claret">Author</p>
          <h1 className="mt-2 font-serif text-2xl text-ink">Sign in to your author dashboard</h1>
          <p className="mt-2 text-sm text-mute">
            Use your author account to manage stories, earnings, and payouts.
          </p>
          <a
            href="/login/author?redirect=/author/dashboard"
            className={btnClass + " mt-6 inline-block bg-claret text-white"}
          >
            Author sign in
          </a>
          <p className="mt-4 text-xs text-mute">
            Not an author yet?{" "}
            <a href="/register/author" className="font-semibold text-claret underline">
              Register as author
            </a>
          </p>
        </div>
      </main>
    );
  }

  const authEmail = String((user as any)?.primaryEmail || (user as any)?.email || "");
  if (isServiceAuthEmail(authEmail)) {
    const key = serviceKeyFromAuthEmail(authEmail);
    if (key && key !== "author") {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#f4f6f9] px-4">
          <div className="max-w-md text-center">
            <h1 className="font-serif text-2xl text-ink">Author studio only</h1>
            <p className="mt-2 text-sm text-mute">
              This account belongs to another service. Use the matching sign-in page.
            </p>
            {key === "events" ? (
              <a href="/login/events" className={btnClass + " mt-6 inline-block bg-claret text-white"}>
                EventsHub sign in
              </a>
            ) : null}
          </div>
        </main>
      );
    }
  }

  return <AuthorDashboard />;
}

function money(cents: number, currency = "KES") {
  return `${(Number(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}


function AuthorTopicsCard({
  initial,
  onMsg,
}: {
  currency?: string;
  initial?: {
    topics?: string[];
    canEdit?: boolean;
    nextEditAt?: string | null;
    maxAuthorTopics?: number;
    topicEditDays?: number;
    allowedCategories?: string[];
  } | null;
  onMsg: (m: string) => void;
}) {
  // Topics come from the admin settings (see getTopicEditorSettings); no hardcoded list.
  const ALL: string[] = [];
  const [topics, setTopics] = useState<string[]>(initial?.topics || []);
  const [allowed, setAllowed] = useState<string[]>(
    initial?.allowedCategories?.length ? initial.allowedCategories : ALL,
  );
  const [max, setMax] = useState(Number(initial?.maxAuthorTopics) || 4);
  const [canEdit, setCanEdit] = useState(initial?.canEdit !== false);
  const [nextEditAt, setNextEditAt] = useState<string | null>(initial?.nextEditAt || null);
  const [editDays, setEditDays] = useState(Number(initial?.topicEditDays) || 30);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(Boolean(initial));

  useEffect(() => {
    if (initial) {
      setTopics(initial.topics || []);
      setMax(Number(initial.maxAuthorTopics) || 4);
      setCanEdit(initial.canEdit !== false);
      setNextEditAt(initial.nextEditAt || null);
      setEditDays(Number(initial.topicEditDays) || 30);
      if (initial.allowedCategories?.length) setAllowed(initial.allowedCategories);
      setLoaded(true);
      return;
    }
    void (async () => {
      try {
        const { myAuthorTopicsFn } = await import("@/lib/news/api-functions");
        const data = await myAuthorTopicsFn();
        setTopics(data.topics || []);
        setCanEdit(data.canEdit);
        setNextEditAt(data.nextEditAt);
        setMax(data.settings?.maxAuthorTopics || 4);
        setEditDays(data.settings?.topicEditDays || 30);
        const a = data.settings?.allowedCategories || [];
        setAllowed(a.length ? a : ALL);
      } catch {
        /* optional */
      } finally {
        setLoaded(true);
      }
    })();
  }, [initial]);

  function toggle(t: string) {
    if (!canEdit) return;
    setTopics((prev) => {
      if (prev.includes(t)) return prev.filter((x) => x !== t);
      if (max < 50 && prev.length >= max) return prev;
      return [...prev, t];
    });
  }

  async function save() {
    setBusy(true);
    onMsg("");
    try {
      const { setAuthorTopicsFn } = await import("@/lib/news/api-functions");
      await setAuthorTopicsFn({ data: { topics } });
      onMsg("Topics saved. You can change them again after the lock period set by admin.");
      setCanEdit(false);
    } catch (e) {
      onMsg(e instanceof Error ? e.message : "Could not save topics");
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">Your writing topics</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Choose up to <strong>{max}</strong> topic{max === 1 ? "" : "s"} (set by admin). You can update this
            selection about every <strong>{editDays}</strong> day{editDays === 1 ? "" : "s"}.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
          {topics.length} / {max} selected
        </span>
      </div>
      {!canEdit && nextEditAt ? (
        <p className="mt-2 text-sm text-amber-800">
          Next change allowed after {String(nextEditAt).slice(0, 10)}.
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {allowed.map((t) => {
          const on = topics.includes(t);
          return (
            <button
              key={t}
              type="button"
              disabled={!canEdit}
              className={
                "rounded-full border px-3 py-1.5 text-sm capitalize transition " +
                (on
                  ? "border-claret bg-claret/10 font-semibold text-claret"
                  : "border-slate-200 text-slate-600 hover:border-slate-300") +
                (!canEdit ? " opacity-60" : "")
              }
              onClick={() => toggle(t)}
            >
              {t}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={btnClass + " mt-4 bg-claret text-sm text-white"}
        disabled={!canEdit || busy}
        onClick={() => void save()}
      >
        {busy ? "Saving…" : "Save topics"}
      </button>
    </div>
  );
}


function AuthorDashboard() {
  const [tab, setTab] = useState<StudioTab | "stories" | "monitor">("overview");
  const fp = useFranchisePolicy();
  const franchiseVisible = fp.loaded && (fp.showRates || fp.canCreate);
  const [portfolioFilter, setPortfolioFilter] = useState<"published" | "review" | "draft" | "rejected">("review");
  const { data, error: loadError, reload } = useDashData<any>(
    "author",
    () => loadAuthorDashboardFn().catch(() => loadDeskFn()),
    // Never keep payout details in browser storage.
    (d) => ({ ...d, profile: d?.profile ? { ...d.profile, payment: null } : d?.profile }),
  );
  const payout = usePayout();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Profile
  const [profile, setProfile] = useState<any>(null);
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);

  // Admin messages
  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [threads, setThreads] = useState<any[]>([]);

  // Author-only invites (cannot assign staff roles)
  const [inviteCode, setInviteCode] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [authorInvites, setAuthorInvites] = useState<{ code: string; role: string; used?: boolean }[]>([]);

  async function createAuthorInvite() {
    setInviteBusy(true);
    setMsg("");
    try {
      const { inviteFn } = await import("@/lib/news/api-functions");
      const res: any = await inviteFn({ data: "author" });
      if (res?.ok === false) throw new Error(res.error || "Could not create invite");
      const code = String(res?.code || "");
      setInviteCode(code);
      if (code) {
        setAuthorInvites((prev) => [{ code, role: "author", used: false }, ...prev]);
      }
      setMsg(code ? `Author invite code ${code} — share /register/author?invite=${code}` : res?.message || "Invite created.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not create author invite");
    } finally {
      setInviteBusy(false);
    }
  }

  async function loadProfile() {
    try {
      const { getMyAuthorProfileFn } = await import("@/lib/news/api-functions");
      const p = await getMyAuthorProfileFn();
      setProfile(p);
      setDisplayName(p.displayName || "");
      setHandle(p.handle || "");
      setEmail(p.email || "");
      setBio(p.bio || "");
      setAvatarUrl(p.avatarUrl || "");
    } catch (e) {
      /* optional */
    }
  }

  async function loadMessages() {
    try {
      const { listMyThreadsFn } = await import("@/lib/news/api-functions");
      const r = await listMyThreadsFn();
      setThreads(r.threads || []);
    } catch {
      setThreads([]);
    }
  }

  useEffect(() => {
    // Runs beside the data request so neither waits for the other.
    void import("@/lib/news/api-functions")
      .then(({ ensureProfileFn }) =>
        ensureProfileFn({ data: { referralCode: "", inviteCode: "", preferredRole: "author" } }),
      )
      .catch(() => null);
    void loadProfile();
    void loadMessages();
  }, []);

  async function saveProfile() {
    setProfileBusy(true);
    setMsg("");
    try {
      const { updateMyAuthorProfileFn } = await import("@/lib/news/api-functions");
      const res = await updateMyAuthorProfileFn({
        data: {
          displayName,
          handle,
          email,
          avatarUrl,
          bio,
        },
      });
      setMsg(res.message || "Profile updated.");
      await loadProfile();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not update profile");
    } finally {
      setProfileBusy(false);
    }
  }

  async function sendAdminMessage(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const { sendMessageFn } = await import("@/lib/news/api-functions");
      await sendMessageFn({
        data: {
          subject: msgSubject || "Message to admin",
          body: msgBody,
        },
      });
      setMsg("Message sent to LedgerlinePress admin.");
      setMsgBody("");
      setMsgSubject("");
      await loadMessages();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setBusy(false);
    }
  }

  const currency = data?.chrome?.rates?.currency || "KES";
  const balance = data?.balance ?? 0;
  const minPayout = data?.chrome?.rates?.minPayout ?? 0;
  const stories = data?.stories || data?.articles || [];
  const earnings = data?.earnings || data?.ledger || [];
  const payouts = data?.payouts || [];

  // Aggregate engagement from story list when available
  const storyList = Array.isArray(stories) ? stories : [];
  const totalViews = storyList.reduce((a: number, s: any) => a + Number(s.views || s.viewCount || 0), 0);
  const totalLikes = storyList.reduce((a: number, s: any) => a + Number(s.likes || s.likeCount || 0), 0);
  const publishedStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    return st === "published" || st === "approved" || st === "live";
  });
  const reviewStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    // pending/submitted after author submit; revision is editor-requested rewrite still in pipeline
    return (
      st === "pending" ||
      st === "review" ||
      st === "submitted" ||
      st === "under_review" ||
      st === "revision"
    );
  });
  const draftStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    return st === "draft" || st === "local" || st === "";
  });
  const rejectedStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    // Hard rejects stay locked; soft_rejected / revision appear under review for rewrite
    return st === "rejected" || st === "declined";
  });
  const portfolioStories =
    portfolioFilter === "published"
      ? publishedStories
      : portfolioFilter === "review"
        ? reviewStories
        : portfolioFilter === "rejected"
          ? rejectedStories
          : draftStories.length
            ? draftStories
            : storyList.filter(
                (s: any) =>
                  !publishedStories.includes(s) &&
                  !reviewStories.includes(s) &&
                  !rejectedStories.includes(s),
              );
  const referralRewardCents = Number(
    data?.referralRewardCents ?? data?.chrome?.rates?.referral ?? 0,
  );
  const postRewardCents = Number(data?.postRewardCents ?? data?.chrome?.rates?.post ?? 0);
  const referralEarned = Number(data?.referralEarned || 0);
  const referralsList = Array.isArray(data?.referrals) ? data.referrals : [];

  const studioTab: StudioTab =
    tab === "stories" ? "portfolio" : tab === "monitor" ? "analytics" : (tab as StudioTab);

  return (
    <AuthorStudioShell
      active={studioTab}
      welcomeName={data?.profile?.displayName || data?.profile?.name || "Author"}
      verified={Boolean(
        data?.profile?.verified ||
          data?.profile?.journalistVerified ||
          data?.profile?.emailVerified ||
          data?.profile?.email_verified ||
          data?.profile?.applicationStatus === "approved" ||
          data?.profile?.application_status === "approved" ||
          String(data?.profile?.verificationStatus || "").toLowerCase() === "verified" ||
          String(data?.profile?.status || "").toLowerCase() === "verified",
      )}
      onTab={(id) => {
        if (id === "portfolio") setTab("stories");
        else setTab(id as any);
      }}
    >
      {msg || loadError ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">
          <span>{msg || loadError}</span>
          {loadError ? (
            <button type="button" className="font-semibold underline" onClick={() => void reload()}>
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-claret p-5 text-white shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Author studio</p>
            <h2 className="mt-1 font-serif text-2xl tracking-tight">
              {data?.profile?.displayName || data?.profile?.name || "Your newsroom desk"}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-white/80">
              Track submissions, review status, earnings, and referrals in one place.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/author/compose" className={btnClass + " bg-white text-sm text-slate-900"}>
                Write a story
              </Link>
              {fp.loaded && fp.canCreate ? (
                <Link to="/author/compose" search={{ format: "franchise" }} className={btnClass + " bg-rose-200 text-sm text-slate-900"}>
                  ◆ Write a franchise story
                </Link>
              ) : null}
              <Link
                to="/author/compose"
                search={{ format: "recipe" }}
                className={btnClass + " bg-amber-400 text-sm text-slate-900"}
              >
                🍳 Add recipe
              </Link>
              <button type="button" className={btnClass + " border border-white/30 bg-white/10 text-sm text-white"} onClick={() => setTab("stories")}>
                My articles
              </button>
              <button type="button" className={btnClass + " border border-white/30 bg-white/10 text-sm text-white"} onClick={() => setTab("earnings")}>
                Earnings
              </button>
              {franchiseVisible ? (
                <button type="button" className={btnClass + " border border-white/30 bg-white/10 text-sm text-white"} onClick={() => setTab("franchise")}>
                  Franchise performance
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <DashStat label="All stories" value={data ? storyList.length : "—"} />
            <DashStat label="Published" value={data ? publishedStories.length : "—"} />
            <DashStat label="Under review" value={data ? reviewStories.length : "—"} />
            <DashStat label="Drafts" value={data ? draftStories.length : "—"} />
            <DashStat label="Rejected" value={data ? rejectedStories.length : "—"} />
            <DashStat label="Balance" value={data ? money(balance, currency) : "—"} hint={`Views ${totalViews.toLocaleString()}`} />
          </div>

          {data?.chrome?.rates?.authorDailyArticleLimit > 0 ? (
            <p className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Daily submission limit: <strong>{data.chrome.rates.authorDailyArticleLimit}</strong> articles per day
              (configured by admin).
            </p>
          ) : null}

          <RoleEnhancements
            title="Grow as an author"
            items={[
              { label: "Publish your first story", done: publishedStories.length > 0, href: "/author/compose" },
              { label: "Add a payout method", done: payout.saved },
              { label: "Reach minimum payout balance", done: balance >= minPayout && minPayout > 0 },
              { label: "Invite an author and earn the referral reward", done: referralEarned > 0 || referralsList.length > 0 },
            ]}
          />

          {/* Daily publish quota */}
          {data?.authorDaily && Number(data.authorDaily.limit) > 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Daily publish allowance</h3>
                  <p className="text-xs text-slate-500">
                    Admin allows up to <strong>{data.authorDaily.limit}</strong> new article
                    {Number(data.authorDaily.limit) === 1 ? "" : "s"} per day.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900">
                    {data.authorDaily.used}
                    <span className="text-base font-semibold text-slate-400"> / {data.authorDaily.limit}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {data.authorDaily.remaining != null
                      ? `${data.authorDaily.remaining} remaining today`
                      : "Unlimited"}
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-claret transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (Number(data.authorDaily.used) / Math.max(1, Number(data.authorDaily.limit))) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* How you earn — rates table (admin can hide) */}
          {data && data.showAuthorRatesTable !== false ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4">
                <h3 className="text-base font-bold text-slate-900">Earnings rates</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[28rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-3 font-semibold">Activity</th>
                      <th className="px-5 py-3 font-semibold">When you earn</th>
                      <th className="px-5 py-3 font-semibold text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      {
                        label: "Approved story",
                        when: "Editor approves your submitted article",
                        cents: Number(data?.chrome?.rates?.post ?? data?.postRewardCents ?? 0),
                      },
                      {
                        label: "Unique read",
                        when: "A reader views your published story (unique)",
                        cents: Number(data?.chrome?.rates?.view ?? 0),
                      },
                      {
                        label: "Like",
                        when: "Someone likes your published story",
                        cents: Number(data?.chrome?.rates?.like ?? 0),
                      },
                      {
                        label: "Share",
                        when: "Your story is shared",
                        cents: Number(data?.chrome?.rates?.share ?? 0),
                      },
                      {
                        label: "Comment",
                        when: "A comment is posted on your story",
                        cents: Number(data?.chrome?.rates?.comment ?? 0),
                      },
                      {
                        label: "Referral",
                        when: "Someone you invited joins and gets their first story approved",
                        cents: Number(
                          data?.referralRewardCents ?? data?.chrome?.rates?.referral ?? 0,
                        ),
                      },
                    ].map((row) => (
                      <tr key={row.label} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-medium text-slate-900">{row.label}</td>
                        <td className="px-5 py-3 text-slate-500">{row.when}</td>
                        <td className="px-5 py-3 text-right font-semibold tabular-nums text-emerald-800">
                          {money(row.cents, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-200 bg-slate-50/50">
                      <td className="px-5 py-3 text-slate-600" colSpan={2}>
                        Minimum balance before payout
                      </td>
                      <td className="px-5 py-3 text-right font-bold tabular-nums text-slate-900">
                        {money(Number(data?.chrome?.rates?.minPayout ?? minPayout ?? 0), currency)}
                      </td>
                    </tr>
                    {Number(data?.chrome?.rates?.payoutDay) > 0 ? (
                      <tr className="bg-slate-50/50">
                        <td className="px-5 py-2 text-xs text-slate-500" colSpan={3}>
                          Scheduled payout day: {data.chrome.rates.payoutDay} of each month
                          {data.chrome.rates.autoPayout ? " · auto-approve enabled" : ""}
                        </td>
                      </tr>
                    ) : null}
                  </tfoot>
                </table>
              </div>
            </div>
          ) : null}

          {/* Monthly topic selection */}
          <AuthorTopicsCard currency={currency} initial={data?.authorTopics} onMsg={setMsg} />

          <div className="grid gap-4 lg:grid-cols-2">
            <DashCard title="Recent posts" description="Latest submissions and their review status.">
              {storyList.length === 0 ? (
                <p className="text-sm text-mute">{data ? "No stories yet — write your first one." : "Loading…"}</p>
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {storyList.slice(0, 6).map((s: any) => {
                    const st = String(s.status || s.state || "draft").toLowerCase();
                    const photoList: any[] = Array.isArray(s.photos)
                      ? s.photos
                      : (() => {
                          try {
                            const v = JSON.parse(String(s.photos || "[]"));
                            return Array.isArray(v) ? v : [];
                          } catch {
                            return [];
                          }
                        })();
                    const thumb =
                      s.thumb || s.imageUrl || s.share_image || s.image_url || s.coverUrl || photoList[0] || "";
                    return (
                      <li key={s.id || s.slug} className="flex items-center gap-3 py-2.5">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-slate-100">
                          {thumb ? (
                            <img src={String(thumb)} alt="" loading="lazy" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              No photo
                            </div>
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 font-medium text-ink line-clamp-2">{s.title || "Untitled"}</span>
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-mute">
                          {st === "approved" || st === "published" || st === "live"
                            ? "Published"
                            : st === "pending" || st === "under_review" || st === "submitted" || st === "review"
                              ? "Under review"
                              : st === "revision"
                                ? "Revision"
                                : st === "rejected" || st === "declined"
                                  ? "Rejected"
                                  : "Draft"}
                        </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </DashCard>

            <DashCard
              title="Referral rewards"
              description="Earn when someone you invite joins as an author and gets their first story approved."
            >
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Your reward per qualified referral</p>
                <p className="mt-1 font-serif text-2xl text-emerald-950">
                  {referralRewardCents > 0 ? money(referralRewardCents, currency) : "Set by admin"}
                </p>
                <p className="mt-2 text-sm text-emerald-900/90">
                  Credit is added after the referred author joins and their <strong>first content is approved</strong>.
                  {postRewardCents > 0 ? (
                    <> The new author also earns {money(postRewardCents, currency)} for that approved story.</>
                  ) : null}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={btnClass + " text-xs bg-claret text-paper"}
                  disabled={inviteBusy}
                  onClick={() => void createAuthorInvite()}
                >
                  {inviteBusy ? "Creating…" : "Create author invite code"}
                </button>
                {data?.profile?.referralCode ? (
                  <p className="text-xs text-mute">
                    Referral link:{" "}
                    <span className="font-mono text-ink">
                      /register/author?ref={String(data.profile.referralCode)}
                    </span>
                  </p>
                ) : null}
              </div>
              {inviteCode ? (
                <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                  Code <strong className="font-mono">{inviteCode}</strong> — share{" "}
                  <span className="font-mono">/register/author?invite={inviteCode}</span>
                </p>
              ) : null}
              {authorInvites.length ? (
                <ul className="mt-3 space-y-1 text-sm text-mute">
                  {authorInvites.map((inv) => (
                    <li key={inv.code}>
                      <span className="font-mono text-ink">{inv.code}</span> · author · {inv.used ? "used" : "open"}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-line bg-paper px-3 py-2">
                  <p className="text-xs text-mute">Referral earnings</p>
                  <p className="font-semibold text-ink">{money(referralEarned, currency)}</p>
                </div>
                <div className="rounded-lg border border-line bg-paper px-3 py-2">
                  <p className="text-xs text-mute">People referred</p>
                  <p className="font-semibold text-ink">{referralsList.length}</p>
                </div>
              </div>
              {referralsList.length ? (
                <ul className="mt-3 max-h-40 space-y-1 overflow-auto text-sm text-mute">
                  {referralsList.slice(0, 10).map((r: any) => (
                    <li key={r.userId || r.handle}>
                      <span className="text-ink">{r.displayName || r.handle || "Author"}</span>
                      {r.joinedOn ? ` · joined ${r.joinedOn}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-mute">
                  Share your invite or referral link. Amounts are configured by admin in rates (referral reward).
                </p>
              )}
            </DashCard>
          </div>
        </div>
      ) : null}


      {tab === "profile" ? (
        <DashCard title="Your profile" description="Update your photo, name, username, and email. These appear on your stories and bylines.">
          <div className="flex flex-wrap items-start gap-6">
            <div className="flex flex-col items-center gap-2">
              <div className="h-24 w-24 overflow-hidden rounded-full border border-line bg-sand">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl text-mute">
                    {(displayName || "?")[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <label className="cursor-pointer text-xs font-semibold text-claret underline">
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    void (async () => {
                      setProfileBusy(true);
                      setMsg("");
                      try {
                        const dataUrl = await new Promise<string>((resolve, reject) => {
                          const reader = new FileReader();
                          reader.onload = () => resolve(String(reader.result));
                          reader.onerror = () => reject(new Error("Read failed"));
                          reader.readAsDataURL(file);
                        });
                        const { uploadImageFn } = await import("@/lib/news/api-functions");
                        const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
                        const result = await uploadImageFn({
                          data: {
                            fileName: file.name || "avatar.jpg",
                            contentType: file.type || "image/jpeg",
                            base64Data,
                          },
                        });
                        if (!(result as any)?.url) throw new Error("Upload failed");
                        setAvatarUrl((result as any).url);
                      } catch (err) {
                        setMsg(err instanceof Error ? err.message : "Upload failed");
                      } finally {
                        setProfileBusy(false);
                      }
                    })();
                  }}
                />
              </label>
              <Field label="Or paste image URL">
                <input className={inputClass} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" />
              </Field>
            </div>
            <div className="min-w-[16rem] flex-1 space-y-3">
              <Field label="Display name">
                <input className={inputClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </Field>
              <Field label="Username">
                <input className={inputClass} value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="letters_numbers" />
              </Field>
              <Field label="Email">
                <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label="Short bio">
                <textarea className={inputClass} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </Field>
              <button type="button" className={btnClass} disabled={profileBusy} onClick={() => void saveProfile()}>
                {profileBusy ? "Saving…" : "Save profile"}
              </button>
            </div>
          </div>
        </DashCard>
      ) : null}

      {tab === "messages" ? (
        <DashCard
          title="Chat with admin"
          description="This message box is only for LedgerlinePress admin / desk staff — not for messaging other authors."
        >
          <form onSubmit={sendAdminMessage} className="space-y-3">
            <Field label="Subject">
              <input className={inputClass} value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} placeholder="Payout question, story issue…" />
            </Field>
            <Field label="Message">
              <textarea className={inputClass} rows={5} required value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Write to admin…" />
            </Field>
            <button type="submit" className={btnClass} disabled={busy || !msgBody.trim()}>
              {busy ? "Sending…" : "Send to admin"}
            </button>
          </form>
          {threads.length ? (
            <ul className="mt-6 divide-y divide-line text-sm">
              {threads.map((th: any) => (
                <li key={th.id} className="py-2">
                  <span className="font-medium">{th.subject || "Thread"}</span>
                  <span className="ml-2 text-xs text-mute">
                    {th.created_at ? String(th.created_at).slice(0, 10) : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-mute">No threads yet. Send a message to start a conversation with admin.</p>
          )}
          <p className="mt-4 text-xs text-mute">
            Also available at <a className="text-claret underline" href="/messages">/messages</a>.
          </p>
        </DashCard>
      ) : null}

{tab === "stories" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">My articles</h2>
                <p className="text-xs text-slate-500">
                  Published work, items under review, drafts, and rejections — with earnings on approved stories.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/author/compose" search={{ format: "recipe" }} className={btnClass + " bg-amber-500 text-sm text-white"}>
                  🍳 Add recipe
                </Link>
                <Link to="/author/compose" className={btnClass + " bg-claret text-sm text-white"}>
                  Compose new
                </Link>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Published</p>
                <p className="text-lg font-bold text-slate-900">{publishedStories.length}</p>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">Under review</p>
                <p className="text-lg font-bold text-amber-950">{reviewStories.length}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Drafts</p>
                <p className="text-lg font-bold text-slate-900">{draftStories.length}</p>
              </div>
              <div className="rounded-xl border border-rose-100 bg-rose-50/60 px-3 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-800">Rejected</p>
                <p className="text-lg font-bold text-rose-950">{rejectedStories.length}</p>
              </div>
            </div>
            <div className="mt-4">
              <PortfolioTabs
                value={portfolioFilter}
                onChange={setPortfolioFilter}
                counts={{
                  published: publishedStories.length,
                  review: reviewStories.length,
                  draft: draftStories.length,
                  rejected: rejectedStories.length,
                }}
              />
            </div>
            <div className="mt-3 space-y-2">
              {portfolioStories.slice(0, 40).map((s: any) => {
                const st = String(s.status || s.state || "").toLowerCase();
                const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
                // Hard rejected: locked — no edit/delete. Revision / soft / draft / pending: editable.
                const locked = st === "rejected" || st === "declined";
                const canReedit =
                  !locked &&
                  ["revision", "soft_rejected", "draft", "local", "pending", "submitted", "under_review", "review", ""].includes(st);
                const earnedCents = Number(s.earned || 0);
                const isPublished = st === "published" || st === "approved" || st === "live";
                const thumb =
                  s.coverUrl ||
                  s.cover_url ||
                  s.imageUrl ||
                  s.image ||
                  (Array.isArray(s.photos) ? s.photos[0] : null) ||
                  "";
                return (
                  <PortfolioRow
                    key={s.id || s.slug}
                    title={s.title || s.slug || "Untitled"}
                    date={String(
                      s.updatedOn ||
                        s.publishedOn ||
                        s.published_on ||
                        s.createdAt ||
                        s.created_at ||
                        "",
                    )
                      .slice(0, 16)
                      .replace("T", " ")}
                    thumb={thumb || undefined}
                    views={Number(s.views || s.viewCount || 0)}
                    likes={Number(s.likes || s.likeCount || 0)}
                    comments={Number(s.comments || s.commentCount || 0)}
                    status={st}
                    rejectionNote={note}
                    storyId={s.id}
                    canReedit={canReedit}
                    locked={locked}
                    earnedLabel={isPublished || earnedCents > 0 ? money(earnedCents, currency) : undefined}
                  />
                );
              })}
              {!portfolioStories.length ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  {portfolioFilter === "review"
                    ? "Nothing under review right now. Submitted stories appear here until an editor decides."
                    : portfolioFilter === "published"
                      ? "No published articles yet."
                      : portfolioFilter === "rejected"
                        ? "No rejected articles."
                        : "No drafts yet."}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "compose" ? <ComposePromoCard /> : null}

      {tab === "feed" ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Editorial feed</h2>
            <p className="text-sm text-slate-500">Your pipeline — pending, in review, and approved.</p>
          </div>
          <EditorialKanban pending={draftStories} review={reviewStories} approved={publishedStories} rejected={rejectedStories} />
        </div>
      ) : null}

      {tab === "analytics" || tab === "monitor" ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Author analytics</h2>
            <p className="text-sm text-slate-500">Performance from your published work (live desk data).</p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StudioStat label="Published" value={publishedStories.length} tone="blue" />
            <StudioStat label="Views" value={totalViews} tone="green" />
            <StudioStat label="Likes" value={totalLikes} tone="amber" />
            <StudioStat label="In review" value={reviewStories.length} tone="rose" />
          </div>
          <ContentMonitorPanel title="Engagement trend" defaultDays={30} />
        </div>
      ) : null}

      {tab === "tasks" ? (
        <div className="space-y-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Writing for monetization</h2>
            <p className="text-sm text-slate-600">Topics and commissions when LedgerlinePress enables task campaigns.</p>
          </div>
          {(Array.isArray(data?.tasks) && data.tasks.length
            ? data.tasks
            : Array.isArray(data?.topics)
              ? data.topics
              : []
          ).map((task: any, i: number) => (
            <TaskCard
              key={task.id || i}
              title={task.title || task.name || "Topic"}
              articles={Number(task.articleCount || task.target || task.quota || 0)}
              commission={String(task.commission || task.rate || "Set by admin")}
              remaining={task.deadline || task.remaining}
            />
          ))}
          {!(data?.tasks?.length || data?.topics?.length) ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
              No open writing tasks right now. Check back when the desk publishes topic campaigns.
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "franchise" && franchiseVisible ? <AuthorFranchisePanel /> : null}

      {tab === "earnings" ? (
        <DashCard title="Earnings ledger" description="Reads, referrals, and story rewards credited to you.">
          <ul className="divide-y divide-line">
            {(Array.isArray(earnings) ? earnings : []).slice(0, 40).map((row: any, i: number) => (
              <li key={row.id || i} className="flex justify-between gap-3 py-2 text-sm">
                <span className="text-mute">
                  {row.createdOn || row.created_at || ""} · {row.label || row.type || "credit"}
                </span>
                <span className="tabular-nums font-medium text-claret">
                  {money(row.amount ?? row.cents ?? 0, currency)}
                </span>
              </li>
            ))}
            {!earnings?.length ? (
              <li className="py-4 text-sm text-mute">No ledger rows yet. Approved stories and referrals appear here.</li>
            ) : null}
          </ul>
        </DashCard>
      ) : null}

      {tab === "payments" ? <PayoutMethodCard payout={payout} /> : null}

      {tab === "payouts" ? (
        <DashCard
          title="Payout history"
          description={`Balance ${money(balance, currency)}. Minimum ${money(minPayout, currency)}. Payouts use your saved method when the batch runs.`}
        >
          <ul className="divide-y divide-line">
            {payouts.map((row: any) => (
              <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>
                  {row.createdOn || row.created_at} · {row.method} ·{" "}
                  <span className="font-medium">{row.status}</span>
                </span>
                <span className="tabular-nums text-claret">{money(row.amount, currency)}</span>
              </li>
            ))}
            {!payouts.length ? <li className="py-4 text-sm text-mute">No payout yet.</li> : null}
          </ul>
        </DashCard>
      ) : null}
    </AuthorStudioShell>
  );
}
