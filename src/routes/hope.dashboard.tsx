/**
 * Hope Stories contributor dashboard — separate from author & reporter desks.
 */
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { DashCard } from "@/components/dashboard-shell";
import { HopeStudioShell, type HopeTab } from "@/components/hope-studio-shell";
import {
  RoleActivityGrid,
  RoleEarningsPanel,
  RoleEnhancements,
  RoleQuickActions,
} from "@/components/role-dashboard-kit";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { myHopeDashboardFn, submitHopeVerificationFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { SignedIn, SignedOut, RedirectToSignIn } from "@/lib/auth/gates";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { readDashCache, writeDashCache, dashCacheKey } from "@/lib/client/dashboard-cache";

export const Route = createFileRoute("/hope/dashboard")({
  component: () => (
    <>
      <SignedOut>
        <RedirectToSignIn to="/login/hope" />
      </SignedOut>
      <SignedIn>
        <HopeDashboard />
      </SignedIn>
    </>
  ),
});

function HopeDashboard() {
  const [tab, setTab] = useState<HopeTab | "verify" | "grow">("overview");
  const [data, setData] = useState<any>(() => readDashCache(dashCacheKey("hope")) || null);
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [idUrl, setIdUrl] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setError("");
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      setError("Your Hope dashboard is taking longer than expected. Check your connection and try again.");
    }, 15000);
    void myHopeDashboardFn()
      .then((d) => {
        if (done) return;
        done = true;
        setData(d);
      })
      .catch((e) => {
        if (done) return;
        done = true;
        setError(e instanceof Error ? e.message : "Sign in required");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, [attempt]);

  if (error && !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{error}</p>
        <button type="button" className={btnClass + " mt-4"} onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </button>
        <Link to="/register/hope" className="mt-4 block text-claret underline">
          Register for Hope
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="mx-auto max-w-lg px-4 py-12 text-center text-mute">Loading Hope dashboard…</div>;
  }

  const stories = Array.isArray(data.stories) ? data.stories : data.posts || [];
  const earningsOn = Boolean(data.earningsAllowed || data.settings?.earningsEnabled);
  const currency = data.currency || "KES";

  const shellTab: HopeTab =
    tab === "verify" || tab === "grow" ? "profile" :
    tab === "stories" ? "stories" :
    (tab as HopeTab);

  function onShellTab(id: HopeTab) {
    if (id === "submit") {
      window.location.href = "/hope/new";
      return;
    }
    if (id === "guidelines") {
      window.location.href = "/hope/guidelines";
      return;
    }
    if (id === "media") setTab("stories");
    else if (id === "feedback") setTab("stories");
    else if (id === "withdraw") setTab("earnings");
    else if (id === "profile") setTab("verify");
    else setTab(id as any);
  }

  return (
    <HopeStudioShell
      active={shellTab}
      onTab={onShellTab}
      welcomeName={data.displayName || data.profile?.displayName || "Contributor"}
      verified={Boolean(data.verified)}
      statusLabel={data.verified ? "Verified" : data.verificationStatus || "Pending verification"}
    >
      <div className="space-y-6">
      <ContentMonitorPanel title="Hope content" contentType="hope" />
      <div className="flex flex-wrap gap-2">
        <Link to="/hope/new" className={btnClass + " bg-claret text-sm text-white no-underline"}>
          Share a hope story
        </Link>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}

      {tab === "overview" ? (
        <>
          <RoleActivityGrid
            items={[
              { label: "Views", value: data.stats?.views ?? 0 },
              { label: "Likes", value: data.stats?.likes ?? 0 },
              { label: "Comments", value: data.stats?.comments ?? 0 },
              { label: "Shares", value: data.stats?.shares ?? 0 },
            ]}
          />
          <ContentMonitorPanel title="Hope engagement" contentType="hope" />
          <DashCard title="Your Hope space">
            <p className="text-sm text-mute">
              Status:{" "}
              <strong>{data.verified ? "Verified" : data.verificationStatus || "Unverified"}</strong>
              {earningsOn ? " · Earnings allowed by LedgerlinePress" : " · Earnings not enabled yet"}
            </p>
            {data.banned ? <p className="mt-2 text-sm text-red-700">Account restricted on Hope Stories</p> : null}
            <div className="mt-4">
              <RoleQuickActions
                actions={[
                  { label: "New hope story", href: "/hope/new", primary: true },
                  { label: "Guidelines", href: "/hope/guidelines" },
                  { label: "Hope home", href: "/hope" },
                ]}
              />
            </div>
          </DashCard>
        </>
      ) : null}

      {tab === "stories" ? (
        <DashCard title="Your hope stories">
          {stories.length === 0 ? (
            <p className="text-sm text-mute">
              No stories yet.{" "}
              <Link to="/hope/new" className="text-claret underline">
                Share your first
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {stories.map((s: any) => (
                <li key={s.id || s.slug} className="py-3">
                  <p className="font-medium">{s.title || "Untitled"}</p>
                  <p className="text-[11px] text-mute">{s.status || "draft"}</p>
                </li>
              ))}
            </ul>
          )}
        </DashCard>
      ) : null}

      {tab === "earnings" ? (
        <RoleEarningsPanel
          enabled={earningsOn}
          currency={currency}
          balanceCents={Number(data.balanceCents || data.earningsCents || 0)}
          ledger={data.ledger || []}
          emptyHint="Hope earnings stay off until LedgerlinePress enables hope_earnings and allows your profile. You can still publish stories."
        />
      ) : null}

      {tab === "verify" ? (
        <DashCard title="Verification" description="Required for trusted Hope posting when the desk turns verification on.">
          <p className="text-sm text-mute">
            Current status: <strong>{data.verified ? "Verified" : data.verificationStatus || "none"}</strong>
          </p>
          {!data.verified ? (
            <form
              className="mt-4 space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                void submitHopeVerificationFn({
                  data: { fullName, idDocumentUrl: idUrl, proofNote: note },
                })
                  .then((r) => setMsg(r.message || "Submitted for review"))
                  .catch((err) => setError(err instanceof Error ? err.message : "Failed"));
              }}
            >
              <input
                className={inputClass + " w-full"}
                placeholder="Full legal name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <input
                className={inputClass + " w-full"}
                placeholder="ID / document image URL"
                value={idUrl}
                onChange={(e) => setIdUrl(e.target.value)}
              />
              <textarea
                className={areaClass + " w-full"}
                placeholder="How we can verify you"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button type="submit" className={btnClass + " bg-claret text-white"}>
                Submit verification
              </button>
            </form>
          ) : (
            <p className="mt-2 text-sm text-green-800">You are verified for Hope Stories.</p>
          )}
        </DashCard>
      ) : null}

      {tab === "grow" ? (
        <RoleEnhancements
          title="Strengthen your Hope presence"
          items={[
            { label: "Verified identity", done: Boolean(data.verified), href: undefined },
            { label: "Post at least one hope story", done: stories.length >= 1, href: "/hope/new" },
            { label: "Earnings enabled by LedgerlinePress", done: earningsOn },
            { label: "Read safety guidelines", done: false, href: "/hope/guidelines" },
          ]}
        />
      ) : null}

      </div>
    </HopeStudioShell>

  );
}
