import { getBearerToken } from "@/lib/auth/client";

/** Uses the server function; if it returns nothing, asks the plain JSON route and reports its real error. */
export async function adminRead<T>(what: "cmsPages" | "recipeCategories", run: () => Promise<T>): Promise<T> {
  const first = await run().catch(() => undefined);
  if (Array.isArray(first)) return first;
  const token = getBearerToken();
  const res = await fetch("/api/admin-read", {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ what }),
  });
  const json: any = await res.json().catch(() => null);
  if (!res.ok || !Array.isArray(json?.data)) throw new Error(json?.error || `Server replied ${res.status} with no data`);
  return json.data as T;
}
