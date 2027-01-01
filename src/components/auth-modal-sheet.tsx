import { tx, useAuthText } from "@/lib/auth/auth-text";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { authScreenFn, type AuthScreen } from "@/lib/news/auth-screen";
import { pathwayText, usePathways } from "@/lib/account-pathways-client";

// used until the admin's own wording arrives
const SCREEN: AuthScreen = {
  brand: "LedgerlinePress", tagline: "Press · Community · Progress", loginTab: "Sign in", registerTab: "Create account",
  chooseLabel: "Choose your account", paidLabel: "Paid services", trust: "Secure sign-in\nEditorial standards\nYour data stays protected",
};

type Props = {
  mode: "login" | "register"; kind: string; titleId: string; tabs: { id: string; label: string }[];
  setMode: (m: "login" | "register") => void; setKind: (k: string) => void; close: () => void; children: ReactNode;
};

export function AuthModalSheet({ mode, kind, titleId, tabs, setMode, setKind, close, children }: Props) {
  useAuthText();
  const card = useRef<HTMLElement>(null);
  const picked = useRef(false);
  const [s, setS] = useState<AuthScreen>(SCREEN);
  useEffect(() => {
    authScreenFn().then((r) => setS({ ...SCREEN, ...(r || {}) })).catch(() => null);
  }, []);
  // after a choice, bring that account's card into view
  useEffect(() => {
    if (picked.current) card.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [kind]);
  const { list } = usePathways();
  const register = mode === "register";
  const current = list.find((p) => p.key === kind) ?? null;
  const t = pathwayText(current);
  // account types come from the admin's pathway list; Staff signs in only
  const open = list.filter((p) => !register || p.registrationOpen).map((p) => ({ id: p.key, label: p.title.replace(/ account$/i, ""), icon: p.icon }));
  const staff = tabs.filter((o) => !register && o.id === "admin").map((o) => ({ ...o, label: tx(o.label), icon: "🔐" }));
  const options = list.length ? [...open, ...staff] : tabs.map((o) => ({ ...o, icon: "" }));
  const heading = t.heading || (register ? s.registerTitle : s.loginTitle);
  const text = (register ? t.blurb : t.loginSubtitle || t.blurb) || (register ? s.registerText : s.loginText);

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center" role="presentation">
      <button type="button" aria-label={tx("Close")} className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={close} />
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="relative flex max-h-[94vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-slate-900">
        <div className="flex shrink-0 items-center justify-between px-5 pt-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-claret">{s.brand}</p>
            <p className="text-[11px] text-slate-500">{s.tagline}</p>
          </div>
          <button type="button" onClick={close} aria-label={tx("Close")} className="h-9 w-9 rounded-full border border-slate-200 text-lg text-slate-600">×</button>
        </div>
        <div className="space-y-3 px-5 pt-3">
          <div className="flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            {(["login", "register"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${mode === m ? "bg-[#0f172a] text-white shadow" : "text-slate-600 dark:text-slate-300"}`}>
                {m === "login" ? s.loginTab || tx("Sign in") : s.registerTab || tx("Create account")}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{s.chooseLabel}</p>
          <div className="grid grid-cols-3 gap-2">
            {options.map((o) => (
              <button key={o.id} type="button" aria-pressed={kind === o.id} onClick={() => { picked.current = true; setKind(o.id); }} className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-center text-[11px] font-semibold leading-tight transition ${kind === o.id ? "border-amber-400 bg-gradient-to-br from-[#0b1224] to-[#3b1230] text-amber-100 shadow-lg ring-2 ring-amber-300/60" : "border-slate-200 bg-white text-slate-700 shadow-sm"}`}>
                <span className="text-xl" aria-hidden>{o.icon}</span>{o.label}
              </button>
            ))}
          </div>
          <section ref={card} aria-live="polite" className="scroll-mt-2 overflow-hidden rounded-3xl border border-amber-300/40 bg-gradient-to-br from-[#0b1224] via-[#17213d] to-[#4a1020] text-white shadow-xl">
            <div className="h-1 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200" />
            <div className="p-5">
              <div className="flex items-center gap-3">
                {t.icon ? <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-300/30 bg-white/10 text-2xl" aria-hidden>{t.icon}</span> : null}
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">{t.kicker}</p>
              </div>
              <h2 id={titleId} className="mt-3 font-serif text-[1.65rem] leading-tight">{heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{text}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {t.benefits.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[11px] font-bold text-slate-900">✓</span>{b}
                  </li>
                ))}
              </ul>
              {t.earnNote ? (
                <div className="mt-4 rounded-2xl border border-amber-300/30 bg-white/5 p-3 text-xs leading-relaxed text-white/85">
                  <p className="font-bold uppercase tracking-wider text-amber-300">{s.paidLabel}</p>
                  <p className="mt-1">{t.earnNote}</p>
                </div>
              ) : null}
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-[11px] text-white/70">
                {(s.trust || "").split("\n").filter(Boolean).map((x) => <li key={x}>🔒 {x}</li>)}
              </ul>
            </div>
          </section>
        </div>
        <div className="shrink-0 px-1 pb-6 pt-1 [&_input:not([type=checkbox])]:min-h-12 [&_input:not([type=checkbox])]:px-4 [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-slate-300 [&_select]:rounded-xl [&_button[type=submit]]:min-h-12 [&_button[type=submit]]:rounded-full [&_button[type=submit]]:bg-gradient-to-r [&_button[type=submit]]:from-[#0b1224] [&_button[type=submit]]:to-[#4a1020] [&_button[type=submit]]:text-white [&_button[type=submit]]:shadow-lg">{children}</div>
      </div>
    </div>
  );
}
