/**
 * Dedicated savings registration — not the author/contributor form.
 */
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { btnClass, Field, inputClass } from "@/components/ui";

export const Route = createFileRoute("/register/savings")({
  head: () => ({
    meta: [
      { title: "Open a savings account · LedgerlinePress" },
      {
        name: "description",
        content: "Create a savings account to lock money and earn interest. This is not an author registration.",
      },
    ],
  }),
  component: SavingsRegisterPage,
});

function SavingsRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <SiteFrame>
      <main className="mx-auto max-w-md px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-claret">Savings</p>
        <h1 className="mt-2 font-serif text-3xl text-ink">Create a savings account</h1>
        <p className="mt-2 text-sm text-mute">
          This registration is only for locking savings and managing deposits. It is{" "}
          <strong>not</strong> an author or newsroom account. Writers should use{" "}
          <Link to="/register/author" className="text-claret underline">
            author registration
          </Link>
          .
        </p>

        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            setBusy(true);
            void (async () => {
              try {
                const result = await authClient.signUp.email({
                  email: email.trim(),
                  password,
                  name: name.trim() || email.split("@")[0],
                  fetchOptions: previewAuthFetchOptions({
                    onSuccess: () => {},
                  }),
                });
                if (result.error) {
                  setError(result.error.message || "Could not create account.");
                  return;
                }
                try {
                  const { ensureProfileFn } = await import("@/lib/news/api-functions");
                  await ensureProfileFn({
                    data: {
                      referralCode: "",
                      inviteCode: "",
                      preferredRole: "subscriber",
                      phone: phone.trim(),
                    },
                  });
                } catch {
                  /* profile may already exist */
                }
                window.location.href = "/savings";
              } catch (err) {
                setError(err instanceof Error ? err.message : "Registration failed.");
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          <Field label="Full name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </Field>
          <Field label="Phone (used to protect your savings account)">
            <input
              className={inputClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+254…"
              autoComplete="tel"
            />
          </Field>
          <Field label="Password">
            <input
              className={inputClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </Field>
          {error ? <p className="text-sm text-amber-800">{error}</p> : null}
          <button type="submit" className={btnClass + " w-full"} disabled={busy}>
            {busy ? "Creating account…" : "Create savings account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-mute">
          Already have a savings login?{" "}
          <Link to="/login" search={{ redirect: "/savings" } as any} className="font-semibold text-claret">
            Sign in
          </Link>
        </p>
      </main>
    </SiteFrame>
  );
}
