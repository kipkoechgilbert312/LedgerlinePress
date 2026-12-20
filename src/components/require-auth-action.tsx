/**
 * Wraps interactive controls (like, comment, post, react, share that mutates).
 * When LedgerlinePress enables require_sign_in_for_actions, unsigned users see
 * a disabled/ghost control that opens sign-in instead of performing the action.
 */
import { useEffect, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { siteActionSettingsFn, serviceAccessSettingsFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SIGN_IN_PATH } from "@/lib/auth/gates";
import { Link } from "@tanstack/react-router";
import { AuthModalTrigger } from "@/components/auth-modal";

type Settings = { requireSignInForActions: boolean; requireRegistrationForServices: boolean };

let cachedSettings: Settings | null = null;

export function useRequireSignIn() {
  const { user, isPending } = useCurrentUserState();
  const [settings, setSettings] = useState<Settings | null>(cachedSettings);

  useEffect(() => {
    if (cachedSettings) return;
    void Promise.all([
      siteActionSettingsFn().catch(() => ({ requireSignInForActions: true })),
      serviceAccessSettingsFn().catch(() => ({ requireRegistrationForServices: true })),
    ])
      .then(([s, svc]) => {
        cachedSettings = {
          requireSignInForActions: (s as any).requireSignInForActions !== false,
          requireRegistrationForServices: (svc as any).requireRegistrationForServices !== false,
        };
        setSettings(cachedSettings);
      })
      .catch(() => {
        cachedSettings = { requireSignInForActions: true, requireRegistrationForServices: true };
        setSettings(cachedSettings);
      });
  }, []);

  const require =
    settings?.requireSignInForActions !== false ||
    settings?.requireRegistrationForServices !== false;
  const blocked = require && !user && !isPending;

  return { user, isPending, requireSignIn: require, blocked, ready: settings != null || !require };
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  /** Optional custom sign-in prompt label */
  signInLabel?: string;
};

/** Button that only fires onClick when signed in (if site requires it). */
export function RequireAuthButton({
  children,
  onClick,
  disabled,
  signInLabel = "Sign in to continue",
  className = "",
  ...rest
}: Props) {
  const { blocked, isPending } = useRequireSignIn();

  if (blocked) {
    return (
      <AuthModalTrigger
        mode="login"
        kind="author"
        className={`${className} opacity-70`}
      >
        {children}
      </AuthModalTrigger>
    );
  }

  return (
    <button
      type="button"
      className={className}
      disabled={disabled || isPending}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Render children only when action is allowed; otherwise show sign-in prompt. */
export function RequireAuthGate({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { blocked, isPending } = useRequireSignIn();
  if (isPending) return null;
  if (blocked) {
    return (
      <>
        {fallback ?? (
          <p className="text-sm text-mute">
            <Link to={SIGN_IN_PATH} className="text-claret underline">
              Sign in
            </Link>{" "}
            to like, comment, or post. Required by LedgerlinePress.
          </p>
        )}
      </>
    );
  }
  return <>{children}</>;
}
