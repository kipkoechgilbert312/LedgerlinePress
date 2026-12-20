import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import {
  getElectionPollFn,
  listKenyaCountiesFn,
  voteElectionPollFn,
  startPollUnlockPaymentFn,
  unlockPollResultsFn,
} from "@/lib/news/election-polls-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import {
  getDeviceFingerprint,
  requestBiometricPresence,
} from "@/lib/client/device-fingerprint";
import { PollComments } from "@/components/poll-comments";
import { PageAd } from "@/components/page-ad";
import { HouseAdSlot } from "@/components/house-ad";

export const Route = createFileRoute("/polls/$id")({
  loader: async ({ params }) => {
    const [home, counties] = await Promise.all([
      getHome(),
      listKenyaCountiesFn().catch(() => ({ counties: [] })),
    ]);
    return {
      chrome: home.chrome,
      pollId: params.id,
      counties: counties.counties || [],
    };
  },
  head: () => ({
    meta: [{ title: "Poll · Ledgerline" }],
  }),
  component: PollDetailPage,
});

function CelebrationBanner({ winner }: { winner: any }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-rose-50 to-emerald-50 p-6 text-center">
      <div className="pointer-events-none absolute inset-0 text-4xl opacity-40 select-none" aria-hidden>
        <span className="absolute left-2 top-2">🌸</span>
        <span className="absolute right-4 top-3">🌺</span>
        <span className="absolute left-8 bottom-2">🌼</span>
        <span className="absolute right-6 bottom-4">🌻</span>
        <span className="absolute left-1/3 top-1">🌷</span>
        <span className="absolute right-1/3 bottom-1">💐</span>
        <span className="absolute left-1/2 top-4">🌹</span>
      </div>
      <p className="relative text-xs font-bold uppercase tracking-widest text-amber-800">
        Winner announced
      </p>
      {winner?.imageUrl ? (
        <img
          src={winner.imageUrl}
          alt={winner.label}
          className="relative mx-auto mt-3 h-28 w-28 rounded-full border-4 border-white object-cover shadow-lg"
        />
      ) : (
        <div className="relative mx-auto mt-3 flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-white text-4xl shadow-lg">
          🏆
        </div>
      )}
      <h2 className="relative mt-3 font-serif text-2xl text-ink">{winner?.label || "Winner"}</h2>
      {winner?.party ? (
        <p className="relative mt-1 text-sm text-mute">{winner.party}</p>
      ) : null}
      <p className="relative mt-2 text-sm text-emerald-800">🎉 Celebrations are on — flowers all around!</p>
    </div>
  );
}

function PollDetailPage() {
  const { chrome, pollId, counties } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [poll, setPoll] = useState<any>(null);
  const [county, setCounty] = useState("");
  const [voterPhone, setVoterPhone] = useState("");
  const [constituency, setConstituency] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [unlockId, setUnlockId] = useState("");
  const [unlockAmount, setUnlockAmount] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await getElectionPollFn({
        data: { id: pollId, userId: user?.id },
      });

      if (!res?.poll) {
        setErr("Poll not found or the poll server returned an empty response.");
        return;
      }

      setErr("");
      setPoll(res.poll);
    } catch (e: any) {
      setErr(e?.message || "Could not load poll");
    }
  }, [pollId, user?.id]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 12000);
    return () => clearInterval(t);
  }, [load]);

  async function onVote(optionId: string) {
    setErr("");
    setMsg("");
    if (!user) {
      setErr("Register or sign in to vote.");
      return;
    }
    if (!county) {
      setErr("Select your county.");
      return;
    }
    if (!constituency.trim()) {
      setErr("Enter your constituency.");
      return;
    }
    if (!voterPhone.replace(/\D/g, "").length || voterPhone.replace(/\D/g, "").length < 9) {
      setErr("Enter a valid phone number (prevents double voting).");
      return;
    }
    setBusy(true);
    try {
      // Biometric / fingerprint gate
      const bio = await requestBiometricPresence(pollId);
      if (!bio.ok) {
        setErr(bio.message || "Biometric verification failed.");
        setBusy(false);
        return;
      }
      const { hash, hint } = await getDeviceFingerprint(pollId);
      if (poll?.requireFingerprint && !hash) {
        setErr("Could not verify device. Try another browser.");
        setBusy(false);
        return;
      }
      const res = await voteElectionPollFn({
        data: {
          pollId,
          optionId,
          county,
          constituency: constituency.trim(),
          fingerprintHash: hash,
          voterPhone,
          deviceHint: hint + (bio.mode === "webauthn" ? " · biometric" : ""),
        },
      });
      setMsg(res.message);
      await load();
    } catch (e: any) {
      setErr(e?.message || "Vote failed");
    } finally {
      setBusy(false);
    }
  }

  async function startUnlock() {
    if (!user) {
      setErr("Sign in to unlock results.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await startPollUnlockPaymentFn({ data: { pollId } });
      if (res.alreadyPaid) {
        await unlockPollResultsFn({ data: { pollId, method: "already" } });
        setMsg("Results already unlocked.");
        await load();
      } else {
        setUnlockId(res.unlockId);
        setUnlockAmount(res.amountCents);
      }
    } catch (e: any) {
      setErr(e?.message || "Could not start unlock");
    } finally {
      setBusy(false);
    }
  }

  async function confirmUnlockPaid() {
    try {
      await unlockPollResultsFn({
        data: { pollId, method: "mpesa", paymentRef: unlockId },
      });
      setMsg("Results unlocked!");
      setUnlockId("");
      await load();
    } catch (e: any) {
      setErr(e?.message || "Unlock failed");
    }
  }

  if (!poll && !err) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-3xl px-3 py-16 text-center text-mute">Loading poll…</div>
      </SiteFrame>
    );
  }

  if (!poll) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-3xl px-3 py-16 text-center text-red-700">{err}</div>
      </SiteFrame>
    );
  }

  const voted = !!poll.hasVoted;
  const locked = !!poll.locked;
  const open = poll.status === "active";

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <Link to="/polls" className="text-sm text-teal-800 underline">
          ← All polls
        </Link>

        {poll.celebrating && poll.winner ? (
          <div className="mt-4">
            <CelebrationBanner winner={poll.winner} />
            <p className="mt-2 text-center text-xs text-mute">
              Celebrations are also running across the whole website.
              {poll.publicResultsReady
                ? " Full tallies are now public."
                : poll.publicResultsAt
                  ? ` Detailed results stay locked until ${new Date(poll.publicResultsAt).toLocaleString()} — unlock early on this page.`
                  : " Detailed results stay locked until the public release window."}
            </p>
          </div>
        ) : null}

        {poll.adsEnabled !== false ? (
          <div className="mt-4">
            <PageAd pageKey="poll_detail" />
            <HouseAdSlot placement="poll_detail" className="mt-2" />
          </div>
        ) : null}

        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-claret">
          {poll.status === "active" ? "Open for voting" : "Closed"}
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">{poll.title}</h1>
        <p className="mt-2 text-lg text-slate-800">{poll.question}</p>
        {poll.description ? (
          <p className="mt-2 text-sm text-mute">{poll.description}</p>
        ) : null}
        {poll.endsAt ? (
          <p className="mt-2 text-xs text-mute">
            Deadline: {new Date(poll.endsAt).toLocaleString()}
            {poll.totalVotes ? ` · ${poll.totalVotes.toLocaleString()} votes cast` : ""}
          </p>
        ) : null}

        {/* Geo + vote form */}
        {open && !voted ? (
          <div className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
            {!user ? (
              <p className="text-sm">
                <Link to="/join" className="font-medium text-teal-800 underline">
                  Register or sign in
                </Link>{" "}
                to vote. One account · one device fingerprint · one vote.
              </p>
            ) : (
              <>
                <p className="text-sm font-medium text-ink">Your location (required)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-mute">Phone number (required)</label>
                    <input
                      className={inputClass + " mt-1 w-full"}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={voterPhone}
                      onChange={(e) => setVoterPhone(e.target.value)}
                      placeholder="07XX XXX XXX"
                      required
                    />
                    <p className="mt-1 text-[11px] text-mute">Used to prevent double voting.</p>
                  </div>
                  <div>
                    <label className="text-xs text-mute">County</label>
                    <select
                      className={inputClass + " mt-1 w-full"}
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      required
                    >
                      <option value="">Select county</option>
                      {counties.map((c: any) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-mute">Constituency</label>
                    <input
                      className={inputClass + " mt-1 w-full"}
                      value={constituency}
                      onChange={(e) => setConstituency(e.target.value)}
                      placeholder="e.g. Westlands"
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-mute">
                  When you press Vote you will be asked for fingerprint / device verification to
                  prevent double voting across devices.
                </p>
              </>
            )}
          </div>
        ) : null}

        {voted ? (
          <p className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
            You voted{poll.myCounty ? ` from ${poll.myCounty}` : ""}
            {poll.myConstituency ? ` · ${poll.myConstituency}` : ""}. Voting is locked for this
            poll.
          </p>
        ) : null}

        {/* Candidates */}
        <ul className="mt-6 space-y-4">
          {(poll.options || []).map((o: any) => {
            const isMine = poll.myOptionId === o.id;
            const disabled = busy || !open || voted || !user;
            return (
              <li
                key={o.id}
                className={`rounded-xl border p-4 ${
                  isMine ? "border-claret bg-claret/5" : "border-line bg-card"
                }`}
              >
                <div className="flex gap-4">
                  {o.imageUrl ? (
                    <img
                      src={o.imageUrl}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-xl object-cover border border-line"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">
                      👤
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">{o.label}</p>
                        {o.party ? (
                          <p
                            className="mt-0.5 text-xs font-semibold uppercase tracking-wide"
                            style={{ color: o.partyColor || undefined }}
                          >
                            <span
                              className="mr-1 inline-block h-2 w-2 rounded-full align-middle"
                              style={{ background: o.partyColor || "#888" }}
                            />
                            {o.party}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className={btnClass + " text-sm"}
                        disabled={disabled}
                        onClick={() => void onVote(o.id)}
                      >
                        {voted
                          ? isMine
                            ? "Your choice"
                            : "Locked"
                          : open
                            ? "Vote for candidate"
                            : "Closed"}
                      </button>
                    </div>
                    {o.bio ? <p className="mt-1 text-xs text-mute">{o.bio}</p> : null}
                    {!locked && o.pct != null ? (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-mute">
                          <span>{o.pct}%</span>
                          <span>{Number(o.votes || 0).toLocaleString()} votes</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                          <div
                            className="h-full rounded-full bg-claret transition-all duration-700"
                            style={{ width: `${Math.min(100, o.pct)}%` }}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Results paywall */}
        {locked ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-serif text-xl text-ink">Unlock live results</h2>
            <p className="mt-1 text-sm text-slate-700">
              See percentages, ticking tallies, and votes by county & constituency. Token set by
              admin:{" "}
              <strong className="text-claret">
                KSh {((poll.resultsPriceCents || 0) / 100).toLocaleString()}
              </strong>
            </p>
            {!user ? (
              <p className="mt-3 text-sm">
                <Link to="/join" className="font-medium text-teal-800 underline">
                  Register
                </Link>{" "}
                to see the real results after payment.
              </p>
            ) : (
              <>
                <button
                  type="button"
                  className={btnClass + " mt-4"}
                  disabled={busy}
                  onClick={() => void startUnlock()}
                >
                  Unlock with M-Pesa
                </button>
                {unlockId && unlockAmount > 0 ? (
                  <div className="mt-4">
                    <PaymentOptionsPanel
                      featureKey="polls"
                      amountCents={unlockAmount}
                      refId={unlockId}
                      description={`Poll results · ${poll.title}`}
                    />
                    <button
                      type="button"
                      className="mt-3 text-sm text-teal-800 underline"
                      onClick={() => void confirmUnlockPaid()}
                    >
                      I have paid — show results
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <h2 className="font-serif text-xl text-ink">Live dashboard</h2>
            <p className="text-xs text-mute">Tallies refresh automatically every few seconds.</p>

            {(poll.byCounty || []).length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-ink">Votes by county</h3>
                <ul className="mt-2 space-y-1">
                  {poll.byCounty.map((r: any) => (
                    <li
                      key={r.county}
                      className="flex justify-between rounded border border-line px-3 py-1.5 text-sm"
                    >
                      <span>{r.county}</span>
                      <strong>{Number(r.votes).toLocaleString()}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {(poll.byConstituency || []).length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-ink">Votes by constituency</h3>
                <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                  {poll.byConstituency.map((r: any) => (
                    <li
                      key={`${r.county}-${r.constituency}`}
                      className="flex justify-between rounded border border-line px-3 py-1.5 text-sm"
                    >
                      <span>
                        {r.constituency}
                        <span className="text-mute"> · {r.county}</span>
                      </span>
                      <strong>{Number(r.votes).toLocaleString()}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        )}

        {msg ? <p className="mt-4 text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="mt-4 text-sm text-red-700">{err}</p> : null}

        <PollComments pollId={pollId} enabled={poll.commentsEnabled !== false} />
      </div>
    </SiteFrame>
  );
}
