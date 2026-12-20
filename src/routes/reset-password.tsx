import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { btnClass, Field, inputClass } from "@/components/ui";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, any>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  head: () => ({
    meta: [
      { title: "Reset password · Ledgerline" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { token: tokenFromSearch } = Route.useSearch();
  const token = useMemo(() => {
    if (tokenFromSearch) return tokenFromSearch;
    if (typeof window === "undefined") return "";
    const q = new URLSearchParams(window.location.search);
    return q.get("token") || "";
  }, [tokenFromSearch]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        <div>
          <Link to="/" className="text-sm font-semibold text-claret">
            Ledgerline
          </Link>
          <h1 className="mt-3 font-serif text-4xl">Set a new password</h1>
          <p className="mt-2 text-sm text-mute">
            Choose a strong password (10+ characters, upper, lower, number, symbol).
          </p>
        </div>
        {done ? (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-ink">Password updated. You can sign in now.</p>
            <Link to="/login" className={btnClass + " inline-block"}>
              Sign in
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-claret">
              Missing reset token. Use the link from your email, or request a new one.
            </p>
            <Link to="/login" className="font-semibold text-claret">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              if (password !== confirm) {
                setError("Passwords do not match.");
                return;
              }
              if (password.length < 10) {
                setError("Password must be at least 10 characters.");
                return;
              }
              setBusy(true);
              void (async () => {
                try {
                  const { error: err } = await authClient.resetPassword({
                    newPassword: password,
                    token,
                  });
                  if (err) {
                    setError(err.message || "Reset failed. Request a new link.");
                  } else {
                    setDone(true);
                  }
                } catch (err: unknown) {
                  setError(err instanceof Error ? err.message : "Reset failed.");
                } finally {
                  setBusy(false);
                }
              })();
            }}
          >
            <Field label="New password">
              <input
                type="password"
                autoComplete="new-password"
                minLength={10}
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            <Field label="Confirm password">
              <input
                type="password"
                autoComplete="new-password"
                minLength={10}
                className={inputClass}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </Field>
            <button type="submit" className={btnClass + " w-full"} disabled={busy}>
              {busy ? "Saving…" : "Update password"}
            </button>
            {error ? <p className="text-sm font-semibold text-claret">{error}</p> : null}
          </form>
        )}
      </div>
    </main>
  );
}
