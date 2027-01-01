/** Keeps the last good homepage in memory: serve it at once, refresh behind it. */
type Entry = { data: any; at: number; refreshing: number };
const cache = new Map<string, Entry>();

export async function cachedHome(key: string, seconds: number, load: () => Promise<any>) {
  const hit = cache.get(key);
  const now = Date.now();
  const refresh = async () => {
    const data = await load();
    // Never replace a good page with an empty or failed one.
    if (data?.lead) {
      if (cache.size >= 100) cache.clear();
      cache.set(key, { data, at: Date.now(), refreshing: 0 });
    }
    return data;
  };
  // A failed refresh must not blank the page: fall back to the last good copy.
  if (!hit || seconds === 0) {
    return refresh().catch((err) => {
      console.error("[cachedHome] refresh failed", err);
      if (hit?.data?.lead) return hit.data;
      throw err;
    });
  }
  if (now - hit.at > seconds * 1000 && now - hit.refreshing > 15_000) {
    hit.refreshing = now;
    // Very old copies are refreshed before answering (serverless hosts may stop background work).
    if (now - hit.at > seconds * 10_000) return refresh().catch(() => hit.data);
    void refresh().catch(() => {});
  }
  return hit.data;
}
