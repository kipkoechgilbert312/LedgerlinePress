/**
 * Admin desk profile — change display name, email, and password.
 */
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass } from "@/components/ui";

export function AdminProfilePanel({
  displayName: initialName,
  handle: initialHandle,
}: {
  displayName?: string;
  handle?: string;
}) {
  const { user, isPending } = useCurrentUserState();
  const [name, setName] = useState(initialName || "");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const e = (user as any)?.email || "";
    setEmail(e);
    setNewEmail(e);
    if (!name && ((user as any)?.name || (user as any)?.displayName)) {
      setName((user as any)?.name || (user as any)?.displayName || "");
    }
  }, [user, name]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      // Prefer Better Auth updateUser when available
      const anyClient = authClient as any;
      if (typeof anyClient.updateUser === "function") {
        const r = await anyClient.updateUser({ name: name.trim().slice(0, 80) });
        if (r?.error) throw new Error(r.error.message || "Could not update name");
      } else {
        const { ensureProfileFn } = await import("@/lib/news/api-functions");
        // display name via dedicated server if present
        try {
          const { updateMyProfileFn } = await import("@/lib/news/api-functions");
          if (typeof updateMyProfileFn === "function") {
            await updateMyProfileFn({ data: { displayName: name.trim().slice(0, 80) } } as any);
          }
        } catch {
          await ensureProfileFn({ data: {} } as any);
        }
      }
      // Always persist display_name on profile
      // The display name must be stored; a failure is shown, never reported as saved.
      const { updateAdminProfileFn } = await import("@/lib/news/admin-profile-function");
      await updateAdminProfileFn({ data: { displayName: name.trim().slice(0, 80) } } as any);
      setMsg("Display name updated.");
    } catch (ex: any) {
      setErr(ex?.message || "Could not update name");
    } finally {
      setBusy(false);
    }
  }

  async function changeEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const next = newEmail.trim().toLowerCase();
      if (!next || !next.includes("@")) throw new Error("Enter a valid email address.");
      if (next === email.toLowerCase()) throw new Error("That is already your email.");
      if (!emailPassword) throw new Error("Enter your current password to change email.");

      const anyClient = authClient as any;
      if (typeof anyClient.changeEmail === "function") {
        const r = await anyClient.changeEmail({
          newEmail: next,
          callbackURL: typeof window !== "undefined" ? window.location.origin + "/desk" : "/desk",
        });
        if (r?.error) throw new Error(r.error.message || "Could not change email");
        setMsg("Email change requested. Check your inbox if verification is required.");
      } else {
        const { updateAdminProfileFn } = await import("@/lib/news/admin-profile-function");
        await updateAdminProfileFn({
          data: { newEmail: next, currentPassword: emailPassword },
        } as any);
        setEmail(next);
        setMsg("Email updated.");
      }
    } catch (ex: any) {
      setErr(ex?.message || "Could not change email");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      if (!currentPassword) throw new Error("Enter your current password.");
      if (newPassword.length < 8) throw new Error("New password must be at least 8 characters.");
      if (newPassword !== confirmPassword) throw new Error("New passwords do not match.");

      const anyClient = authClient as any;
      if (typeof anyClient.changePassword === "function") {
        const r = await anyClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: true,
        });
        if (r?.error) throw new Error(r.error.message || "Could not change password");
        setMsg("Password updated. Other sessions were signed out.");
      } else {
        const { updateAdminProfileFn } = await import("@/lib/news/admin-profile-function");
        await updateAdminProfileFn({
          data: { currentPassword, newPassword },
        } as any);
        setMsg("Password updated.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (ex: any) {
      setErr(ex?.message || "Could not change password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-ink sm:text-3xl">Your profile</h2>
        <p className="mt-1 text-sm text-mute">
          Update how your name appears on the desk, change the sign-in email, or set a new password.
        </p>
      </div>

      {isPending ? <p className="text-sm text-mute">Loading session…</p> : null}
      {msg ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{msg}</p> : null}
      {err ? <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveName} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-ink">Display name</h3>
          <p className="mt-1 text-xs text-mute">Shown on the desk header and audit trail.</p>
          <label className="mt-4 block text-xs font-semibold text-mute">Name</label>
          <input
            className={inputClass + " mt-1"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            required
          />
          <p className="mt-2 text-xs text-mute">Handle: @{initialHandle || "admin"}</p>
          <button type="submit" disabled={busy} className={btnClass + " mt-4 bg-slate-900 text-white disabled:opacity-60"}>
            Save name
          </button>
        </form>

        <form onSubmit={changeEmail} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-ink">Change email</h3>
          <p className="mt-1 text-xs text-mute">Current sign-in email: {email || "—"}</p>
          <label className="mt-4 block text-xs font-semibold text-mute">New email</label>
          <input
            className={inputClass + " mt-1"}
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <label className="mt-3 block text-xs font-semibold text-mute">Current password</label>
          <input
            className={inputClass + " mt-1"}
            type="password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <button type="submit" disabled={busy} className={btnClass + " mt-4 bg-slate-900 text-white disabled:opacity-60"}>
            Update email
          </button>
        </form>

        <form onSubmit={changePassword} className="rounded-2xl border border-line bg-card p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-semibold text-ink">Change password</h3>
          <p className="mt-1 text-xs text-mute">Use a strong password (at least 8 characters). Other sessions may be signed out.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-mute">Current password</label>
              <input
                className={inputClass + " mt-1"}
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-mute">New password</label>
              <input
                className={inputClass + " mt-1"}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-mute">Confirm new password</label>
              <input
                className={inputClass + " mt-1"}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className={btnClass + " mt-4 bg-claret text-white disabled:opacity-60"}>
            Update password
          </button>
        </form>
      </div>

      <p className="text-xs text-mute">
        Forgot the current password? Use{" "}
        <a href="/login" className="font-semibold text-claret underline">
          Sign in → Forgot password
        </a>{" "}
        on the login form.
      </p>
    </div>
  );
}
