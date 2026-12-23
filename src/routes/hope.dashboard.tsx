/**
 * Hope Stories contributor dashboard — separate from author & reporter desks.
 */
import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { DashCard, DashStat } from "@/components/dashboard-shell";
import { PayoutMethodCard, usePayout } from "@/components/payout-method-card";
import { useDashData } from "@/lib/client/use-dash-data";
import { HopeStudioShell, type HopeTab } from "@/components/hope-studio-shell";
import {
  RoleEarningsPanel,
  RoleEnhancements,
} from "@/components/role-dashboard-kit";
import { HopeRetentionPanel } from "@/components/hope-retention-panel";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { myHopeDashboardFn, submitHopeVerificationFn } from "@/lib/news/api-functions";
import { SignedIn, SignedOut, RedirectToSignIn } from "@/lib/auth/gates";
import { btnClass, inputClass, areaClass } from "@/components/ui";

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
  const { data: loaded, error: loadError, reload } = useDashData<any>("hope", () => myHopeDashboardFn());
  const payout = usePayout();
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [idUrl, setIdUrl] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  const data = loaded || {};
  const ready = Boolean(loaded);
  const stories = Array.isArray(data.stories) ? data.stories : data.posts || [];
  const earningsOn = Boolean(data.earningsAllowed || data.settings?.earningsEnabled);
  const currency = data.currency || "KES";

  const shellTab: HopeTab =
    tab === "verify" ? "profile" :
    tab === "grow" ? "withdraw" :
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
    else if (id === "withdraw") setTab("grow");
    else if (id === "profile") setTab("verify");
    else setTab(id as any);
  }

  return (
    <HopeStudioShell
      active={shellTab}
      onTab={onShellTab}
      welcomeName={data.displayName || data.profile?.displayName || data.profile?.name || data.handle || "Contributor"}
      verified={Boolean(data.verified)}
      statusLabel={!ready ? "Member" : data.verified ? "Verified" : data.verificationStatus || "Pending verification"}
    >
      <div className="space-y-4">
      {msg ? <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">{msg}</p> : null}
      {error || loadError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error || loadError}{" "}
          {loadError ? (
            <button type="button" className="font-semibold underline" onClick={() => void reload()}>
              Retry
            </button>
          ) : null}{" "}
          <Link to="/register/hope" className="underline">
            Register for Hope
          </Link>
        </p>
      ) : null}
      {data.banned ? <p className="text-sm text-red-700">Account restricted on Hope Stories</p> : null}

      {tab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DashStat label="Stories" value={ready ? stories.length : "—"} />
            <DashStat label="Views" value={data.stats?.views ?? "—"} />
            <DashStat label="Likes" value={data.stats?.likes ?? "—"} />
            <DashStat
              label="Comments"
              value={data.stats?.comments ?? "—"}
              hint={ready ? `Shares ${data.stats?.shares ?? 0}` : undefined}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/hope/new" className={btnClass + " bg-claret text-sm text-white"}>
              New hope story
            </Link>
            <Link to="/hope" className={btnClass + " text-sm"}>
              Hope home
            </Link>
            <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("verify")}>
              Verification
            </button>
            <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("grow")}>
              Payout method
            </button>
          </div>
          <RoleEnhancements
            title="Strengthen your Hope presence"
            items={[
              { label: "Verified identity", done: Boolean(data.verified) },
              { label: "Post at least one hope story", done: stories.length >= 1, href: "/hope/new" },
              { label: "Add a payout method", done: payout.saved },
              { label: "Earnings enabled by LedgerlinePress", done: earningsOn },
            ]}
          />
          <DashCard title="Recent stories" description="Latest submissions and their review status.">
            {stories.length === 0 ? (
              <p className="text-sm text-mute">{ready ? "No stories yet." : ""}</p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {stories.slice(0, 5).map((s: any) => (
                  <li key={s.id || s.slug} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span className="font-medium text-ink">{s.title || "Untitled"}</span>
                    <span className="text-xs uppercase tracking-wide text-mute">{s.status || "draft"}</span>
                  </li>
                ))}
              </ul>
            )}
          </DashCard>
          <HopeRetentionPanel mode="contributor" />
          <ContentMonitorPanel title="Hope engagement" contentType="hope" />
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

      {tab === "grow" ? <PayoutMethodCard payout={payout} /> : null}

      </div>
    </HopeStudioShell>

  );
}
