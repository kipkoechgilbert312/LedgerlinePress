import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { maintenanceStatusFn, maintenanceAdminAccessFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

/**
 * Maintenance mode: public site shows offline message.
 * Only admin / super_admin may use the desk and interactive tools while maintenance is on.
 * /login stays open so staff can sign in; /join blocked when registration disabled (handled elsewhere).
 */
export function MaintenanceGate({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const [state, setState] = useState<{ on: boolean; message: string; isAdmin: boolean } | null>(null);

  const isLogin = path.startsWith("/login") || path.startsWith("/api");
  const isDesk = path.startsWith("/desk");

  useEffect(() => {
    if (isLogin || isPending) return;
    let cancelled = false;

    void maintenanceStatusFn()
      .then(async (status) => {
        let isAdmin = false;
        if (status.on && user?.id) {
          try {
            isAdmin = await maintenanceAdminAccessFn();
          } catch {
            isAdmin = false;
          }
        }
        if (!cancelled) setState({ ...status, isAdmin });
      })
      .catch(() => {
        if (!cancelled) setState({ on: false, message: "", isAdmin: false });
      });

    return () => {
      cancelled = true;
    };
  }, [path, isLogin, isPending, user?.id]);

  // Only a server-verified database administrator bypasses maintenance.
  if (state?.isAdmin) return <>{children}</>;
  // Login API always available
  if (isLogin) return <>{children}</>;
  // Desk for non-staff blocked during maintenance
  if (state?.on && isDesk) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
        <p className="font-serif text-2xl text-claret">Desk unavailable</p>
        <p className="mt-2 max-w-md text-sm text-mute">
          Site maintenance is in progress. Only LedgerlinePress administrators can use the desk.
        </p>
        <a href="/login" className="mt-6 text-sm font-semibold text-claret">
          Staff sign in
        </a>
      </div>
    );
  }

  if (!state?.on) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center text-ink">
      <p className="font-serif text-4xl">We’ll be right back</p>
      <p className="mt-4 max-w-md text-mute">{state.message}</p>
      <a href="/login" className="mt-8 text-sm font-semibold text-claret">
        Staff sign in
      </a>
    </div>
  );
}
