import { useEffect, useState } from "react";
import { communityMembersFn, myMemberConsentFn, setMemberConsentFn } from "@/lib/news/community-members-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

/** Opt in or withdraw. Shown only to signed-in members. */
export function MemberConsentToggle() {
  const { user } = useCurrentUserState();
  const [optedIn, setOptedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user) return;
    void myMemberConsentFn()
      .then((r: any) => setOptedIn(Boolean(r?.optedIn)))
      .catch(() => setOptedIn(false));
  }, [user?.id]);

  if (!user || optedIn === null) return null;

  async function change(next: boolean) {
    setBusy(true);
    setErr("");
    try {
      const r: any = await setMemberConsentFn({ data: { optIn: next } });
      setOptedIn(Boolean(r?.optedIn));
    } catch (e: any) {
      setErr(e?.message || "Could not save your choice.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      {optedIn ? (
        <>
          <p className="text-sm text-[#07152D]">You are listed in Meet Your Community. Your name and profile photo are shown.</p>
          <button type="button" disabled={busy} onClick={() => change(false)}
            className="mt-3 rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold text-[#07152D] disabled:opacity-60">
            Withdraw from the listing
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-[#07152D]">
            Join Meet Your Community. Only your name and profile photo are shown. Your email, phone number and other details are never shown.
            You can withdraw at any time, and you are removed from the listing straight away.
          </p>
          <button type="button" disabled={busy} onClick={() => change(true)}
            className="mt-3 rounded bg-[#07152D] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60">
            Show my name and photo
          </button>
        </>
      )}
      {err ? <p role="alert" className="mt-2 text-sm text-red-700">{err}</p> : null}
    </div>
  );
}

export function CommunityMembers() {
  const [members, setMembers] = useState<{ name: string; avatarUrl: string }[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    communityMembersFn()
      .then((r: any) => setMembers(Array.isArray(r) ? r : []))
      .catch(() => setMembers([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="space-y-6">
      <MemberConsentToggle />
      {loaded && !members.length ? <p className="text-sm text-slate-500">No members have joined yet.</p> : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {members.map((m, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            {m.avatarUrl ? (
              <img src={m.avatarUrl} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
                {m.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="min-w-0 truncate text-sm font-semibold text-[#07152D]">{m.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
