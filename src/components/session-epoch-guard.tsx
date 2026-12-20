import { useEffect } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { authClient, signOut } from "@/lib/auth/client";
import { hasGateSessionMarker } from "@/lib/auth/gate-session-marker";
import {
  SESSION_EPOCH,
  SESSION_EPOCH_KEY,
  clearClientSessionCaches,
} from "@/lib/auth/session-epoch";

/**
 * Logs every visitor out exactly once after a release that bumps SESSION_EPOCH.
 * Mounted once in the root layout; renders nothing.
 */
export function SessionEpochGuard() {
  const { user, isPending } = useCurrentUserState();

  useEffect(() => {
    if (isPending) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(SESSION_EPOCH_KEY);
    } catch {
      return; // storage blocked: cannot track the epoch, so never loop
    }
    if (stored === SESSION_EPOCH) return;

    // Record the epoch FIRST so a failure here can never cause a redirect loop.
    try {
      localStorage.setItem(SESSION_EPOCH_KEY, SESSION_EPOCH);
    } catch {
      return;
    }

    if (!user || user.isDevFallback || hasGateSessionMarker()) {
      clearClientSessionCaches();
      return;
    }

    void (async () => {
      try {
        await signOut("/login?updated=1");
      } catch {
        // Server did not confirm: try once more, then force a clean reload.
        try {
          await authClient.signOut();
        } catch {
          /* ignore */
        }
        clearClientSessionCaches();
        window.location.href = "/login?updated=1";
      }
    })();
  }, [isPending, user?.id]);

  return null;
}
