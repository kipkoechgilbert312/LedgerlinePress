/**
 * Premium site-wide authentication modal.
 * Reuses RoleAuthPanel / RoleRegisterPanel and Better Auth — no parallel auth system.
 */
import { AuthModalSheet } from "@/components/auth-modal-sheet";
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
    try {
      const sp = new URLSearchParams(window.location.search);
      for (const name of ["ref", "invite"]) {
        const fromUrl = (sp.get(name) || "").trim().slice(0, 64);
        if (fromUrl) localStorage.setItem(`ll-${name}-link`, JSON.stringify({ code: fromUrl, at: Date.now() }));
        const saved = JSON.parse(localStorage.getItem(`ll-${name}-link`) || "null");
        if (saved && Date.now() - saved.at < 30 * 86400000) sessionStorage.setItem(`ll-${name}`, saved.code);
      }
    } catch {
      /* storage blocked: the link still fills the form on the page it opens */
    }
  }, []);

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
        <AuthModalSheet mode={mode} kind={kind} titleId={titleId} tabs={ROLE_TABS} setMode={setMode} setKind={(k) => setKind(k as ContributorKind)} close={closeAuth}>
          {mode === "login" ? (
            <RoleAuthPanel kind={kind} variant="modal" onRequestRegister={() => setMode("register")} />
          ) : (
            <RoleRegisterPanel key={kind} kind={kind} variant="modal" onRequestLogin={() => setMode("login")} />
          )}
        </AuthModalSheet>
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
