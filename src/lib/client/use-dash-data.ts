import { useCallback, useEffect, useRef, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { dashCacheKey, lastDashUser, readDashCache, rememberDashUser, writeDashCache } from "./dashboard-cache";

/**
 * Load dashboard data without a blocking screen: the request starts on mount
 * (it does not wait for the client session check), and the last copy for the
 * same user is shown while it runs.
 */
export function useDashData<T>(scope: string, fetcher: () => Promise<T>, redact?: (d: T) => T) {
  const { user } = useCurrentUserState();
  const userId = user?.id || "";
  const [state, setState] = useState<{ data: T | null; fresh: boolean; owner: string }>({
    data: null,
    fresh: false,
    owner: "",
  });
  const [error, setError] = useState("");
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;

  const reload = useCallback(async () => {
    try {
      const data = await fetchRef.current();
      setState({ data, fresh: true, owner: "" });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load dashboard");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Show the cached copy (read after mount so server and client HTML match).
  useEffect(() => {
    const owner = userId || lastDashUser();
    if (!owner) return;
    const cached = readDashCache<T>(dashCacheKey(scope, owner));
    setState((s) => {
      if (s.fresh) return s;
      // A different account than the cached copy: drop it.
      if (s.data && s.owner !== owner) return { data: cached, fresh: false, owner };
      return s.data || !cached ? s : { data: cached, fresh: false, owner };
    });
  }, [scope, userId]);

  useEffect(() => {
    if (!userId) return;
    rememberDashUser(userId);
    if (state.fresh && state.data) {
      writeDashCache(dashCacheKey(scope, userId), redact ? redact(state.data) : state.data);
    }
  }, [scope, userId, state]);

  return { data: state.data, error, reload };
}
