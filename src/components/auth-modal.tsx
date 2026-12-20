/**
 * Premium site-wide authentication modal.
 * Reuses RoleAuthPanel / RoleRegisterPanel and Better Auth — no parallel auth system.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ContributorKind } from "@/components/role-register-panel";
import { RoleAuthPanel } from "@/components/role-auth-panel";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export type AuthModalMode = "login" | "register";

export type OpenAuthOptions = {
  mode?: AuthModalMode;
  kind?: ContributorKind;
};

type AuthModalContextValue = {
  open: boolean;
  mode: AuthModalMode;
  kind: ContributorKind;
  openAuth: (opts?: OpenAuthOptions) => void;
  closeAuth: () => void;
  setMode: (mode: AuthModalMode) => void;
  setKind: (kind: ContributorKind) => void;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    return {
      open: false,
      mode: "login" as AuthModalMode,
      kind: "author" as ContributorKind,
      openAuth: (_opts?: OpenAuthOptions) => {
        if (typeof window !== "undefined") {
          const mode = _opts?.mode || "login";
          const kind = _opts?.kind || "author";
          window.location.href = mode === "register" ? `/register/${kind === "community_reporter" ? "reporter" : kind}` : `/login/${kind === "community_reporter" ? "reporter" : kind}`;
        }
      },
      closeAuth: () => {},
      setMode: () => {},
      setKind: () => {},
    };
  }
  return ctx;
}

const ROLE_TABS: { id: ContributorKind; label: string }[] = [
  { id: "subscriber", label: "Reader" },
  { id: "author", label: "Author" },
  { id: "community_reporter", label: "Reporter" },
  { id: "employer", label: "Employer" },
  { id: "career_seeker", label: "Job seeker" },
  { id: "heartbridge", label: "HeartBridge" },
  { id: "hope_contributor", label: "Hope" },
  { id: "soko_seller", label: "SokoHub" },
  { id: "savings", label: "Wealth" },
  { id: "business_connect", label: "Business" },
  { id: "entertainment", label: "Entertainment" },
  { id: "event_organizer", label: "EventsHub" },
  { id: "admin", label: "Staff" },
];

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthModalMode>("login");
  const [kind, setKind] = useState<ContributorKind>("author");
  const titleId = useId();

  const openAuth = useCallback((opts?: OpenAuthOptions) => {
    if (opts?.mode) setMode(opts.mode);
    if (opts?.kind) setKind(opts.kind);
    setOpen(true);
  }, []);

  const closeAuth = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeAuth]);

  const value = useMemo(
    () => ({ open, mode, kind, openAuth, closeAuth, setMode, setKind }),
    [open, mode, kind, openAuth, closeAuth],
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      {open ? (
        <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity"
            aria-label="Close authentication"
            onClick={closeAuth}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-[201] flex max-h-[min(92vh,880px)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:mx-4 sm:rounded-3xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  LedgerlinePress
                </p>
                <h2 id={titleId} className="font-serif text-xl text-slate-900 dark:text-white">
                  {mode === "login" ? "Sign in" : "Create account"}
                </h2>
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                onClick={closeAuth}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="border-b border-slate-100 px-5 py-3 dark:border-slate-800">
              <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  className={
                    "flex-1 rounded-lg py-2 text-sm font-semibold transition " +
                    (mode === "login"
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 dark:text-slate-300")
                  }
                  onClick={() => setMode("login")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={
                    "flex-1 rounded-lg py-2 text-sm font-semibold transition " +
                    (mode === "register"
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 dark:text-slate-300")
                  }
                  onClick={() => setMode("register")}
                >
                  Create account
                </button>
              </div>
                            <div className="mt-3">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Account type
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as ContributorKind)}
                >
                  {ROLE_TABS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-1 pb-6 pt-2">
              {mode === "login" ? (
                <RoleAuthPanel
                  kind={kind}
                  variant="modal"
                  onRequestRegister={() => setMode("register")}
                />
              ) : (
                <RoleRegisterPanel
                  kind={kind}
                  variant="modal"
                  onRequestLogin={() => setMode("login")}
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </AuthModalContext.Provider>
  );
}

/** Button that opens the auth modal (falls back to routes if provider missing). */
export function AuthModalTrigger({
  mode = "login",
  kind = "author",
  className,
  children,
}: {
  mode?: AuthModalMode;
  kind?: ContributorKind;
  className?: string;
  children: ReactNode;
}) {
  const { openAuth } = useAuthModal();
  return (
    <button type="button" className={className} onClick={() => openAuth({ mode, kind })}>
      {children}
    </button>
  );
}
