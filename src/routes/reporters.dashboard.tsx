/**
 * Community Reporter dashboard — posts, engagement, earnings, profile, payments, admin chat.
 * Posts are approved by admin/editor. Premium / activation fee controlled by admin settings when present.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { ReporterStudioShell, type ReporterTab } from "@/components/reporter-studio-shell";
import { DashboardShell, DashCard, DashStat } from "@/components/dashboard-shell";
import { SessionLoading } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import {
  RoleEnhancements,
  RoleQuickActions,
  RoleEarningsPanel,
  moneyFmt,
} from "@/components/role-dashboard-kit";
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { ReporterSubmitForm } from "@/components/reporter-submit-form";

export const Route = createFileRoute("/reporters/dashboard")({
  head: () => ({
    meta: [
      { title: "Community reporter dashboard · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReporterDashboardPage,
});

function ReporterDashboardPage() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <SessionLoading label="Opening reporter dashboard…" />;
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-claret">Community reporter</p>
          <h1 className="mt-2 font-serif text-2xl text-ink">Sign in to your dashboard</h1>
          <p className="mt-2 text-sm text-mute">Manage posts, earnings, profile and payouts.</p>
          <a href="/login/reporter?redirect=/reporters/dashboard" className={btnClass + " mt-6 inline-block bg-claret text-white"}>
            Reporter sign in
          </a>
          <p className="mt-4 text-xs text-mute">
            New here?{" "}
            <a href="/register/reporter" className="font-semibold text-claret underline">
              Register as community reporter
            </a>
          </p>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame>
      <ReporterDashboard />
    </SiteFrame>
  );
}

function ReporterDashboard() {
  const [tab, setTab] = useState<ReporterTab | "posts" | "engagement" | "payments" | "messages" | "submit">("overview");
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Profile
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [socialX, setSocialX] = useState("");
  const [socialFb, setSocialFb] = useState("");
  const [socialIg, setSocialIg] = useState("");
  const [socialWeb, setSocialWeb] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);

  // Payments
  const [method, setMethod] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");
  const [country, setCountry] = useState("KE");
  const [methods, setMethods] = useState<any[]>([]);

  // Messages
  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [threads, setThreads] = useState<any[]>([]);

  const posts = data?.posts || data?.submissions || [];
  const approved = Boolean(data?.profile?.community_reporter_approved || data?.profile?.approved);
  const settings = data?.settings || {};
  const rewardsOn = settings.rewardsEnabled !== false;
  const currency = settings.currency || data?.currency || "KES";
  const rewardTotal = posts.reduce(
    (n: number, p: any) => n + (Number(p.reward_cents || p.rewardCents) || 0),
    0,
  );
  const published = posts.filter((p: any) => String(p.status).toLowerCase() === "published");
  const pending = posts.filter((p: any) =>
    ["pending", "review", "submitted"].includes(String(p.status).toLowerCase()),
  );
  const premiumOn = Boolean(settings.premiumDashboardEnabled);
  const activationFee = Number(settings.activationFeeCents || 0);
  const activationPaid = Boolean(data?.profile?.activationPaid || data?.profile?.activation_paid);

  async function load() {
    try {
      const { myReporterDashboardFn } = await import("@/lib/news/api-functions");
      const d = await myReporterDashboardFn();
      setData(d);
      setMsg("");
      const p = d?.profile;
      if (p) {
        setDisplayName(p.displayName || p.display_name || "");
        setHandle(p.handle || "");
        setEmail(p.email || "");
        setBio(p.bio || "");
        setAvatarUrl(p.avatarUrl || p.avatar_url || "");
        setSocialX(p.socialX || p.social_x || "");
        setSocialFb(p.socialFb || p.social_fb || "");
        setSocialIg(p.socialIg || p.social_ig || "");
        setSocialWeb(p.socialWeb || p.social_web || "");
      }
      try {
        const { myPaymentMethodsFn } = await import("@/lib/news/api-functions");
        const mine = await myPaymentMethodsFn().catch(() => null);
        if (mine) {
          setCountry(mine.country || "KE");
          setMethods(mine.methods || []);
          if (mine.methods?.[0]) setMethod(mine.methods[0].code);
        }
      } catch {
        /* */
      }
      try {
        const { listMyThreadsFn } = await import("@/lib/news/api-functions");
        const r = await listMyThreadsFn();
        setThreads(r.threads || []);
      } catch {
        setThreads([]);
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load dashboard");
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
      await updateMyAuthorProfileFn({
        data: {
          displayName,
          handle,
          email,
          avatarUrl,
          bio: [
            bio,
            socialX ? `X: ${socialX}` : "",
            socialFb ? `FB: ${socialFb}` : "",
            socialIg ? `IG: ${socialIg}` : "",
            socialWeb ? `Web: ${socialWeb}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
      });
      setMsg("Profile updated.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not update profile");
    } finally {
      setProfileBusy(false);
    }
  }

  async function savePayment(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const { paymentFn } = await import("@/lib/news/api-functions");
      await paymentFn({
        data: {
          method: method as any,
          phone,
          accountName,
          bankName,
          accountNumber,
          branch: "",
          paypalEmail,
        },
      });
      setMsg("Payment method saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save payment method");
    } finally {
      setBusy(false);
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
          subject: msgSubject || "Message from community reporter",
          body: msgBody,
        },
      });
      setMsg("Message sent to LedgerlinePress admin.");
      setMsgBody("");
      setMsgSubject("");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setBusy(false);
    }
  }

  function sharePost(p: any) {
    const title = p.title || "Community report";
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/reporters`
        : "/reporters";
    if (typeof navigator !== "undefined" && navigator.share) {
      void navigator.share({ title, url }).catch(() => {
        void navigator.clipboard?.writeText(`${title} — ${url}`);
        setMsg("Link copied.");
      });
    } else {
      void navigator.clipboard?.writeText(`${title} — ${url}`);
      setMsg("Link copied to clipboard.");
    }
  }

  if (!data && !msg) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-serif text-3xl text-ink">Reporter dashboard</h1>
        <p className="mt-2 text-sm text-mute">Loading your workspace…</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
          <div className="h-24 animate-pulse rounded-xl border border-line bg-card" />
        </div>
      </div>
    );
  }

  const shellTab: ReporterTab =
    tab === "posts" ? "submissions" :
    tab === "messages" ? "feedback" :
    tab === "payments" ? "withdraw" :
    tab === "engagement" ? "overview" :
    (tab as ReporterTab);

  function onShellTab(id: ReporterTab) {
    if (id === "submit") {
      setTab("submit");
      return;
    }
    if (id === "submissions") setTab("posts");
    else if (id === "feedback") setTab("messages");
    else if (id === "withdraw") setTab("payments");
    else if (id === "guidelines") setTab("profile");
    else setTab(id as any);
  }

  return (
    <ReporterStudioShell
      active={shellTab}
      onTab={onShellTab}
      welcomeName={displayName || data?.profile?.displayName || "Reporter"}
      verified={approved}
      statusLabel={approved ? "Verified" : "Pending verification"}
    >
      {msg ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">{msg}</p>
      ) : null}

      {!approved ? (
        <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-mute">
          Your community reporter access is pending full approval. You can still submit updates; publishing is decided by the desk.
        </p>
      ) : null}

      {premiumOn && activationFee > 0 && !activationPaid ? (
        <DashCard
          title="Account activation"
          description="Admin has enabled a one-time activation fee for the premium reporter dashboard."
        >
          <p className="text-sm text-mute">
            Activation fee: <strong>{moneyFmt(activationFee, currency)}</strong>. Set your preferred payment method
            under Payments, then complete payment when the desk publishes the activation checkout.
          </p>
          <button type="button" className={btnClass + " mt-3 text-sm"} onClick={() => setTab("payments")}>
            Set payment method
          </button>
        </DashCard>
      ) : null}

      {tab === "submit" ? (
        <ReporterSubmitForm
            onSubmitted={() => {
              setMsg("Update submitted for review.");
              setTab("posts");
              void load();
            }}
        />
      ) : null}

      {tab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DashStat label="Posts" value={posts.length} />
            <DashStat label="Published" value={published.length} />
            <DashStat label="Pending review" value={pending.length} />
            <DashStat
              label="Rewards"
              value={rewardsOn ? moneyFmt(rewardTotal, currency) : "Off"}
              hint={rewardsOn ? "From approved work" : "Admin controls rewards"}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/reporters/new" className={btnClass + " bg-claret text-sm text-white"}>
              New local update
            </Link>
            <Link to="/reporters" className={btnClass + " text-sm"}>
              Public network
            </Link>
            <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("profile")}>
              Edit profile
            </button>
            <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("payments")}>
              Payout method
            </button>
          </div>
          <RoleEnhancements
            title="Grow as a reporter"
            items={[
              {
                label: "Complete your display name",
                done: Boolean(displayName),
              },
              { label: "Full reporter approval", done: approved, hint: "Admin / editor review" },
              { label: "Submit at least 3 updates", done: posts.length >= 3, href: "/reporters/new" },
              { label: "Add a payout method", done: Boolean(methods.length || phone || accountNumber) },
              { label: "Rewards enabled by admin", done: rewardsOn },
            ]}
          />
          <DashCard title="Recent posts" description="Latest submissions and their review status.">
            {posts.length === 0 ? (
              <p className="text-sm text-mute">
                No posts yet.{" "}
                <Link to="/reporters/new" className="text-claret underline">
                  Submit your first update
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {posts.slice(0, 5).map((p: any) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span className="font-medium text-ink">{p.title}</span>
                    <span className="text-xs uppercase tracking-wide text-mute">{p.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </DashCard>
        </>
      ) : null}

      {tab === "posts" ? (
        <DashCard title="Your posts" description="Admin or editor approval is required before public publish.">
          {posts.length === 0 ? (
            <p className="text-sm text-mute">
              Nothing filed yet.{" "}
              <Link to="/reporters/new" className="text-claret underline">
                Write an update
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {posts.map((p: any) => (
                <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-ink">{p.title}</p>
                    <p className="text-xs text-mute">
                      {String(p.created_at || p.createdAt || "").slice(0, 10)}
                      {p.category ? ` · ${p.category}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase " +
                        (String(p.status).toLowerCase() === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : String(p.status).toLowerCase() === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-900")
                      }
                    >
                      {p.status || "pending"}
                    </span>
                    {String(p.status).toLowerCase() === "published" ? (
                      <button type="button" className={btnLine + " text-xs"} onClick={() => sharePost(p)}>
                        Share
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DashCard>
      ) : null}

      {tab === "engagement" ? (
        <ContentMonitorPanel title="Engagement on your work" defaultDays={14} />
      ) : null}

      {tab === "earnings" ? (
        <RoleEarningsPanel
          enabled={rewardsOn}
          currency={currency}
          balanceCents={rewardTotal}
          ledger={posts
            .filter((p: any) => Number(p.reward_cents || p.rewardCents) > 0)
            .map((p: any) => ({
              id: p.id,
              kind: "reporter reward",
              amount: Number(p.reward_cents || p.rewardCents) || 0,
              title: p.title,
              createdOn: String(p.published_at || p.publishedAt || p.created_at || "").slice(0, 10),
            }))}
          emptyHint="Community reporter rewards stay off until LedgerlinePress admin enables them."
        />
      ) : null}

      {tab === "payments" ? (
        <DashCard
          title="Payout method"
          description="Choose how LedgerlinePress should pay you when rewards are approved. Activation fees (if enabled by admin) use the same preferred method."
        >
          <form className="space-y-3" onSubmit={savePayment}>
            <Field label="Country">
              <select className={inputClass} value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="KE">Kenya</option>
                <option value="UG">Uganda</option>
                <option value="TZ">Tanzania</option>
                <option value="NG">Nigeria</option>
                <option value="GH">Ghana</option>
                <option value="US">United States</option>
                <option value="GB">United Kingdom</option>
                <option value="OTHER">Other</option>
              </select>
            </Field>
            <Field label="Method">
              <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="mpesa">M-Pesa</option>
                <option value="bank">Bank transfer</option>
                <option value="paypal">PayPal</option>
                {(methods || []).map((m: any) => (
                  <option key={m.code || m.id} value={m.code || m.id}>
                    {m.label || m.name || m.code}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Account name">
              <input className={inputClass} value={accountName} onChange={(e) => setAccountName(e.target.value)} />
            </Field>
            <Field label="Phone (M-Pesa / mobile money)">
              <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Bank name">
              <input className={inputClass} value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </Field>
            <Field label="Account number">
              <input className={inputClass} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </Field>
            <Field label="PayPal email">
              <input className={inputClass} type="email" value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} />
            </Field>
            <button type="submit" className={btnClass + " bg-claret text-white"} disabled={busy}>
              {busy ? "Saving…" : "Save payment method"}
            </button>
          </form>
        </DashCard>
      ) : null}

      {tab === "profile" ? (
        <DashCard title="Your profile" description="Name, username, email and social pages shown with your work.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Display name">
              <input className={inputClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="Username">
              <input className={inputClass} value={handle} onChange={(e) => setHandle(e.target.value)} />
            </Field>
            <Field label="Email">
              <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Avatar URL">
              <input className={inputClass} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
            </Field>
            <Field label="X / Twitter">
              <input className={inputClass} value={socialX} onChange={(e) => setSocialX(e.target.value)} placeholder="https://x.com/…" />
            </Field>
            <Field label="Facebook">
              <input className={inputClass} value={socialFb} onChange={(e) => setSocialFb(e.target.value)} />
            </Field>
            <Field label="Instagram">
              <input className={inputClass} value={socialIg} onChange={(e) => setSocialIg(e.target.value)} />
            </Field>
            <Field label="Website">
              <input className={inputClass} value={socialWeb} onChange={(e) => setSocialWeb(e.target.value)} />
            </Field>
          </div>
          <Field label="Bio">
            <textarea className={areaClass} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
          </Field>
          <button
            type="button"
            className={btnClass + " mt-3 bg-claret text-white"}
            disabled={profileBusy}
            onClick={() => void saveProfile()}
          >
            {profileBusy ? "Saving…" : "Save profile"}
          </button>
        </DashCard>
      ) : null}

      {tab === "messages" ? (
        <div className="space-y-4">
          <DashCard title="Message admin" description="Send a note to the LedgerlinePress desk.">
            <form className="space-y-3" onSubmit={sendAdminMessage}>
              <Field label="Subject">
                <input className={inputClass} value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} />
              </Field>
              <Field label="Message">
                <textarea className={areaClass} rows={4} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} required />
              </Field>
              <button type="submit" className={btnClass + " bg-claret text-white"} disabled={busy || !msgBody.trim()}>
                {busy ? "Sending…" : "Send message"}
              </button>
            </form>
          </DashCard>
          {threads.length ? (
            <DashCard title="Recent threads">
              <ul className="divide-y divide-line text-sm">
                {threads.slice(0, 10).map((t: any) => (
                  <li key={t.id || t.subject} className="py-2">
                    <p className="font-medium">{t.subject || "Thread"}</p>
                    <p className="text-xs text-mute">{String(t.updatedAt || t.createdAt || "").slice(0, 16)}</p>
                  </li>
                ))}
              </ul>
            </DashCard>
          ) : null}
        </div>
      ) : null}
    </ReporterStudioShell>
  );
}
