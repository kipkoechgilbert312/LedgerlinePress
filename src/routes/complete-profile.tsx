import { useEffect, useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { btnClass, Field, inputClass, areaClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { completeProfileFn, profileGateFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/complete-profile")({
  head: () => ({ meta: [{ title: "Complete profile · Ledgerline" }, { name: "robots", content: "noindex" }] }),
  component: CompleteProfilePage,
});

function CompleteProfilePage() {
  const { user, isPending } = useCurrentUserState();
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [gate, setGate] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    void profileGateFn().then(setGate).catch(() => null);
  }, [user?.id]);

  if (isPending) return <main className="min-h-screen bg-paper" />;
  if (!user) return <Navigate to="/join" />;
  if (gate?.canPublish) return <Navigate to="/desk" />;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res = await completeProfileFn({
        data: { handle, displayName, shortBio, dateOfBirth: dob, phone, avatarUrl },
      });
      setMsg(res.message);
      setGate(await profileGateFn());
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-paper px-6 py-12">
      <Link to="/" className="text-sm font-semibold text-claret">
        Ledgerline
      </Link>
      <h1 className="mt-4 font-serif text-4xl">Complete your profile</h1>
      <p className="mt-2 text-sm text-mute">
        Your account stays inactive for posting until this is filled. You must be 18 or older. Profile photo is
        optional — if you skip it, no placeholder is shown publicly.
      </p>
      <form className="mt-8 space-y-4" onSubmit={(e) => void save(e)}>
        <Field label="Username (public)">
          <input className={inputClass} required value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="jaramogi" />
        </Field>
        <Field label="Display name (one name is fine)">
          <input className={inputClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>
        <Field label="Short bio">
          <textarea className={areaClass} required rows={4} value={shortBio} onChange={(e) => setShortBio(e.target.value)} />
        </Field>
        <Field label="Date of birth">
          <input className={inputClass} type="date" required value={dob} onChange={(e) => setDob(e.target.value)} />
        </Field>
        <Field label="Phone (optional, for login)">
          <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254…" />
        </Field>
        <Field label="Profile picture URL (optional)">
          <input className={inputClass} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" />
        </Field>
        <button type="submit" className={btnClass} disabled={busy}>
          {busy ? "Saving…" : "Save profile"}
        </button>
        {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="text-sm text-claret">{err}</p> : null}
        {gate?.accountStatus === "pending_review" ? (
          <p className="text-sm text-mute">Status: pending LedgerlinePress review. You will be emailed when you can start posting.</p>
        ) : null}
      </form>
    </main>
  );
}
