/**
 * Elegant Authors dashboard — earnings, payouts, payment methods (all gateways), stories.
 */
import { useEffect, useState } from "react";
import { readDashCache, writeDashCache, dashCacheKey } from "@/lib/client/dashboard-cache";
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
import { RequireAuth, SignedIn, SignedOut, RedirectToSignIn, SessionLoading } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { serviceKeyFromAuthEmail, isServiceAuthEmail } from "@/lib/auth/service-identity";
import {
  loadDeskFn,
  paymentFn,
  myPaymentMethodsFn,
  setMyCountryFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, Field } from "@/components/ui";
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { RoleEnhancements, RoleQuickActions } from "@/components/role-dashboard-kit";
import { StudioPageHeader, StudioStatTile } from "@/components/studio-ui";

export const Route = createFileRoute("/author/dashboard")({
  head: () => ({
    meta: [
      { title: "Author dashboard · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthorDashboardPage,
});

/** Roles that may open the author workspace. Anyone else is redirected to their own dashboard. */
const AUTHOR_WORKSPACE_ROLES = new Set(["author", "columnist", "specialist", "recipe_chef", "editor", "admin", "super_admin", "superadmin"]);

/**
 * Soft auth gate — never bounce authors to homepage.
 * Pending session: show shell. Signed out: stay here with sign-in CTA.
 * Signed in: render full AuthorDashboard (does not require desk/admin role).
 */
function AuthorDashboardPage() {
  const { user, isPending } = useCurrentUserState();
  const [waited, setWaited] = useState(false);

  // All hooks must run every render (React #310 — no hooks after conditional returns).
  useEffect(() => {
    if (!isPending) return;
    const t = window.setTimeout(() => setWaited(true), 2500);
    return () => window.clearTimeout(t);
  }, [isPending]);


  // Cap session spinner — never block for minutes
  if (isPending && !waited) {
    return <SessionLoading label="Opening your dashboard…" />;
  }

  if (!user) {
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

function AuthorDashboard() {
  const [tab, setTab] = useState<StudioTab | "stories" | "monitor">("overview");
  const [portfolioFilter, setPortfolioFilter] = useState<"published" | "review" | "draft" | "rejected">("review");
  const [data, setData] = useState<any>(null);
  const [notAuthor, setNotAuthor] = useState(false);
  const [methods, setMethods] = useState<any[]>([]);
  const [country, setCountry] = useState("KE");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Payment form
  const [method, setMethod] = useState("mpesa");
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [branch, setBranch] = useState("");
  const [phone, setPhone] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");
  const [swift, setSwift] = useState("");
  const [extra, setExtra] = useState("");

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

  async function load() {
    try {
      void import("@/lib/news/api-functions")
        .then(({ ensureProfileFn }) =>
          ensureProfileFn({
            data: { referralCode: "", inviteCode: "", preferredRole: "author" },
          }),
        )
        .catch(() => null);

      // Fast author payload (not full admin desk). Hard client timeout so UI never spins for hours.
      const { loadAuthorDashboardFn } = await import("@/lib/news/api-functions");
      const deskPromise = loadAuthorDashboardFn().catch(() => loadDeskFn());
      const timeoutPromise = new Promise<never>((_, rej) =>
        window.setTimeout(() => rej(new Error("Dashboard is taking too long. Tap Retry or Write a story.")), 12_000),
      );
      const d: any = await Promise.race([deskPromise, timeoutPromise]);
      const role = String(d?.profile?.role || "").toLowerCase();
      if (!AUTHOR_WORKSPACE_ROLES.has(role)) {
        // Not an author account. Show it instead of redirecting: automatic redirects here looped.
        setNotAuthor(true);
        setData(null);
        return;
      }
      setData(d);
      setMsg("");
      try {
        const uid = d?.profile?.userId || d?.profile?.id || "me";
        writeDashCache(dashCacheKey("author", uid), d);
      } catch { /* */ }
      const pay = d?.profile?.payment;
      if (pay) {
        setMethod(pay.method || "mpesa");
        setAccountName(pay.accountName || "");
        setBankName(pay.bankName || "");
        setAccountNumber(pay.accountNumber || "");
        setBranch(pay.branch || "");
        setPhone(pay.phone || "");
        setPaypalEmail(pay.paypalEmail || "");
      }
      void Promise.all([
        myPaymentMethodsFn()
          .then((mine) => {
            if (!mine) return;
            setCountry(mine.country || "KE");
            setMethods(mine.methods || []);
            if (mine.methods?.[0] && !pay?.method) setMethod(mine.methods[0].code);
          })
          .catch(() => null),
        loadProfile(),
        loadMessages(),
      ]);
    } catch (e) {
      const m = e instanceof Error ? e.message : "Could not load author dashboard";
      setMsg(m);
    }
  }

  useEffect(() => {
    void load();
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

  if (notAuthor) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7fb] px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="font-serif text-2xl text-ink">This is not an author account</h1>
          <p className="mt-2 text-sm text-mute">Your account does not have author access yet. You can open your own dashboard or apply to write.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <a href="/my-dashboard" className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white">My dashboard</a>
            <a href="/register/author" className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Apply to write</a>
          </div>
        </div>
      </main>
    );
  }

  if (!data && !msg) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-serif text-3xl text-ink">Author dashboard</h1>
        <p className="mt-2 text-sm text-mute">Loading your workspace…</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/author/compose" className={btnClass}>Write a story</Link>
          <button type="button" className={btnClass + " border bg-transparent"} onClick={() => void load()}>
            Retry
          </button>
          <Link to="/" className={btnClass + " bg-transparent border"}>Home</Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
        </div>
        <p className="mt-4 text-xs text-mute">If this stays blank, use Retry or Write a story — your session is already active.</p>
      </div>
    );
  }

  // If load failed, still show a usable dashboard shell (not a dead page)
  if (!data && msg) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <h1 className="font-serif text-3xl text-ink">Author dashboard</h1>
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{msg}</p>
        <p className="text-sm text-mute">You are signed in. Use the tools below while we reconnect data.</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/author/compose" className={btnClass}>Write a story</Link>
          <button type="button" className={btnClass + " bg-transparent border"} onClick={() => void load()}>
            Retry load
          </button>
          <Link to="/" className={btnClass + " bg-transparent border"}>Home</Link>
        </div>
      </div>
    );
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
    return st === "pending" || st === "review" || st === "submitted" || st === "under_review";
  });
  const draftStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    return st === "draft" || st === "local" || st === "";
  });
  const rejectedStories = storyList.filter((s: any) => {
    const st = String(s.status || s.state || "").toLowerCase();
    return st === "rejected" || st === "declined" || st === "soft_rejected";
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
      roleLabel={String(data?.profile?.role || "author")}
      onTab={(id) => {
        if (id === "portfolio") setTab("stories");
        else setTab(id as any);
      }}
    >
      {msg ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">{msg}</p>
      ) : null}

      {tab === "overview" ? (
        <>
          <StudioPageHeader
            eyebrow="Author studio"
            title="Your newsroom"
            description="Write, track performance and claim rewards when they are enabled. Newsroom authors only."
            actions={
              <>
                <button type="button" className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800" onClick={() => setTab("compose" as any)}>Submit news</button>
                <button type="button" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" onClick={() => setTab("stories")}>My articles</button>
                <button type="button" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" onClick={() => setTab("monitor" as any)}>Analytics</button>
                <a href="/author/statements" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Statements</a>
              </>
            }
          />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StudioStatTile label="Stories" value={storyList.length} tone="default" />
            <StudioStatTile label="Views" value={totalViews.toLocaleString()} tone="green" />
            <StudioStatTile label="Published" value={publishedStories.length} tone="indigo" />
            <StudioStatTile label="Balance" value={money(balance, currency)} tone="amber" />
          </div>
          {(data?.chrome?.rates?.authorDailyArticleLimit > 0) ? (
            <p className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Daily submission limit: <strong>{data.chrome.rates.authorDailyArticleLimit}</strong> articles per day
              (set by admin). Staff accounts are unlimited.
            </p>
          ) : null}
          <h3 className="pt-2 text-[15px] font-semibold text-slate-900">Editorial feed center</h3>
          <EditorialKanban pending={draftStories} review={reviewStories} approved={publishedStories} rejected={rejectedStories} />
          <ComposePromoCard />
          <ContentMonitorPanel title="Last 7 days" defaultDays={7} />
          <RoleEnhancements
            title="Grow as an author"
            items={[
              { label: "Publish your first story", done: Array.isArray(stories) && stories.length > 0, href: "/author/compose" },
              { label: "Add a payout method", done: Boolean(data?.profile?.payment?.method || methods.length), href: undefined },
              { label: "Reach minimum payout balance", done: balance >= minPayout && minPayout > 0 },
              { label: "Earnings rates set by LedgerlinePress", done: true, hint: "Admin controls currency, rates, and payout day" },
            ]}
          />
          <div className="mt-2">
            <RoleQuickActions
              actions={[
                { label: "Write a story", href: "/author/compose", primary: true },
                { label: "Edit profile", href: undefined },
                { label: "Message admin", href: "/messages" },
              ]}
            />
          </div>
          <DashCard
            title="Invite authors"
            description="Share an author invite code. When someone joins with your code and starts posting, you can earn referral rewards set by LedgerlinePress admin. You cannot assign admin or staff roles."
          >
            <div className="flex flex-wrap items-center gap-2">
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
            ) : (
              <p className="mt-2 text-xs text-mute">
                Invite codes only register new <strong>authors</strong>. Role changes for staff remain admin-only.
              </p>
            )}
            {(data?.referralEarned || data?.referrals?.length) ? (
              <p className="mt-3 text-sm">
                Referral earnings:{" "}
                <strong>{money(Number(data?.referralEarned || 0), currency)}</strong>
                {Array.isArray(data?.referrals) ? ` · ${data.referrals.length} referral(s)` : ""}
              </p>
            ) : null}
          </DashCard>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DashStat label="Balance" value={money(balance, currency)} hint="Available" />
            <DashStat label="Min payout" value={money(minPayout, currency)} />
            <DashStat label="Stories" value={Array.isArray(stories) ? stories.length : "—"} />
            <DashStat
              label="Payout day"
              value={String(data?.chrome?.rates?.payoutDay ?? "—")}
              hint={data?.chrome?.rates?.autoPayout ? "Auto approval on" : "Admin approves"}
            />
          </div>
          <DashCard title="Quick actions" description="Jump to the tools you use most.">
            <div className="flex flex-wrap gap-2">
              <Link to="/author/compose" className={btnClass + " text-xs"}>
                Write a story
              </Link>
              <button type="button" className={btnClass + " text-xs"} onClick={() => setTab("payments")}>
                Set payout method
              </button>
              <button type="button" className={btnClass + " text-xs"} onClick={() => setTab("earnings")}>
                View earnings
              </button>
              <button type="button" className={btnClass + " text-xs"} onClick={() => setTab("profile")}>
                Edit profile
              </button>
              <button type="button" className={btnClass + " text-xs"} onClick={() => setTab("messages")}>
                Message admin
              </button>
            </div>
          </DashCard>
        </>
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
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <StudioPageHeader eyebrow="Your work" title="My articles" description="Published, under review, and draft work." />
          <div className="mt-3">
            <PortfolioTabs value={portfolioFilter} onChange={setPortfolioFilter} />
          </div>
          <div className="mt-2">
            {portfolioStories.slice(0, 30).map((s: any) => {
              const st = String(s.status || s.state || "").toLowerCase();
              const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
              const canReedit = ["rejected", "declined", "soft_rejected", "draft", "local", "pending"].includes(st);
              return (
              <PortfolioRow
                key={s.id || s.slug}
                title={s.title || s.slug || "Untitled"}
                date={String(s.publishedOn || s.published_on || s.createdAt || s.created_at || "").slice(0, 16).replace("T", " ")}
                thumb={s.coverUrl || s.cover_url || s.imageUrl || s.image}
                views={Number(s.views || s.viewCount || 0)}
                likes={Number(s.likes || s.likeCount || 0)}
                comments={Number(s.comments || s.commentCount || 0)}
                status={st}
                rejectionNote={note}
                storyId={s.id}
                canReedit={canReedit}
              />
            );
            })}
            {!portfolioStories.length ? (
              <p className="py-8 text-center text-sm text-slate-500">No items in this list yet.</p>
            ) : null}
          </div>
          <Link to="/author/compose" className="mt-3 inline-flex text-sm font-semibold text-emerald-700 no-underline">
            Compose new →
          </Link>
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

      {tab === "payments" ? (
        <DashCard
          title="Payout method"
          description="Choose any method enabled for your country. LedgerlinePress uses the keys configured in Desk → Payments."
        >
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              setMsg("");
              void paymentFn({
                data: {
                  method,
                  accountName,
                  bankName,
                  accountNumber,
                  branch,
                  phone,
                  paypalEmail,
                  swift,
                  notes: extra,
                } as any,
              })
                .then((r) => {
                  setMsg(typeof r === "string" ? r : "Payment details saved.");
                  return load();
                })
                .catch((err) => setMsg(err instanceof Error ? err.message : "Save failed"))
                .finally(() => setBusy(false));
            }}
          >
            <Field label="Country (ISO)">
              <div className="flex flex-wrap gap-2">
                <input
                  className={inputClass}
                  value={country}
                  maxLength={2}
                  onChange={(e) => setCountry(e.target.value.toUpperCase())}
                />
                <button
                  type="button"
                  className={btnClass + " text-xs"}
                  onClick={() => {
                    void setMyCountryFn({ data: { country } })
                      .then(() => myPaymentMethodsFn())
                      .then((mine) => {
                        setMethods(mine.methods || []);
                        setMsg(`Methods for ${mine.country} loaded.`);
                      })
                      .catch((err) => setMsg(err instanceof Error ? err.message : "Country update failed"));
                  }}
                >
                  Load methods
                </button>
              </div>
            </Field>

            <div>
              <p className="mb-2 text-xs font-semibold">Available methods</p>
              <div className="flex flex-wrap gap-2">
                {(methods.length
                  ? methods
                  : [
                      { code: "mpesa", name: "M-Pesa" },
                      { code: "bank", name: "Bank" },
                      { code: "paypal", name: "PayPal" },
                    ]
                ).map((m: any) => (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setMethod(m.code)}
                    className={
                      "rounded-full border px-3 py-1.5 text-xs font-semibold " +
                      (method === m.code ? "border-claret bg-claret text-paper" : "border-line bg-paper")
                    }
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Account name">
              <input className={inputClass} value={accountName} onChange={(e) => setAccountName(e.target.value)} required />
            </Field>
            {method === "mpesa" || method === "airtel_money" || method === "mtn_momo" ? (
              <Field label="Mobile wallet phone">
                <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="2547…" required />
              </Field>
            ) : null}
            {method === "bank" ? (
              <>
                <Field label="Bank name">
                  <input className={inputClass} value={bankName} onChange={(e) => setBankName(e.target.value)} />
                </Field>
                <Field label="Account number">
                  <input className={inputClass} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
                </Field>
                <Field label="Branch">
                  <input className={inputClass} value={branch} onChange={(e) => setBranch(e.target.value)} />
                </Field>
                <Field label="SWIFT / BIC (optional)">
                  <input className={inputClass} value={swift} onChange={(e) => setSwift(e.target.value)} />
                </Field>
              </>
            ) : null}
            {method === "paypal" ? (
              <Field label="PayPal email">
                <input className={inputClass} type="email" value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} />
              </Field>
            ) : null}
            {method === "stripe" || method === "wise" || method === "usdt" || method === "flutterwave" || method === "paystack" ? (
              <Field label="Account / wallet / connected id">
                <input
                  className={inputClass}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder={method === "usdt" ? "USDT wallet address" : "Account or recipient id"}
                />
              </Field>
            ) : null}
            <Field label="Notes (optional)">
              <input className={inputClass} value={extra} onChange={(e) => setExtra(e.target.value)} />
            </Field>
            <button type="submit" className={btnClass + " bg-claret text-paper"} disabled={busy}>
              {busy ? "Saving…" : "Save payment details"}
            </button>
          </form>
        </DashCard>
      ) : null}

      {tab === "monitor" ? (
        <ContentMonitorPanel title="Your content engagement" contentType="article" />
      ) : null}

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
