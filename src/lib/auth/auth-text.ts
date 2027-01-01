/** Admin wording for the sign-in and sign-up forms. An unedited entry shows its original wording. */
import { useEffect, useSyncExternalStore } from "react";
import { authTextFn } from "@/lib/news/auth-screen";

let map: Record<string, string> = {};
let loading = false;
const none: Record<string, string> = {};
const listeners = new Set<() => void>();

export const tx = (s: string) => map[s] || s;

export function useAuthText() {
  useSyncExternalStore((f) => (listeners.add(f), () => void listeners.delete(f)), () => map, () => none);
  useEffect(() => {
    if (loading) return;
    loading = true;
    authTextFn().then((m) => { map = m || {}; listeners.forEach((f) => f()); }).catch(() => { loading = false; });
  }, []);
}
