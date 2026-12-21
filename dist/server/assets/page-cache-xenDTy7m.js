//#region src/lib/news/page-cache.ts
var store = /* @__PURE__ */ new Map();
var inflight = /* @__PURE__ */ new Map();
var HOME_CACHE_TTL_MS = Number(process.env.HOME_CACHE_TTL_MS || 3e4);
var HOME_CACHE_STALE_MS = Number(process.env.HOME_CACHE_STALE_MS || 3e5);
function homeStoryCount(value) {
	if (!value || typeof value !== "object") return 0;
	const v = value;
	const keys = [
		"stories",
		"highlights",
		"trending",
		"forYou"
	];
	let n = 0;
	for (const k of keys) {
		const a = v[k];
		if (Array.isArray(a)) n += a.length;
	}
	if (v.lead) n += 1;
	return n;
}
function cacheGet(key) {
	const e = store.get(key);
	if (!e) return null;
	const now = Date.now();
	if (now <= e.freshUntil) return {
		value: e.value,
		stale: false
	};
	if (now <= e.staleUntil) return {
		value: e.value,
		stale: true
	};
	store.delete(key);
	return null;
}
function cacheSet(key, value, freshMs, staleMs) {
	if (key.startsWith("home:")) {
		const nextCount = homeStoryCount(value);
		const prev = store.get(key);
		if (nextCount === 0 && prev && homeStoryCount(prev.value) > 0) {
			const now = Date.now();
			store.set(key, {
				value: prev.value,
				freshUntil: now + 5e3,
				staleUntil: now + Math.max(freshMs, staleMs)
			});
			return;
		}
		if (nextCount === 0) return;
	}
	const now = Date.now();
	store.set(key, {
		value,
		freshUntil: now + Math.max(0, freshMs),
		staleUntil: now + Math.max(freshMs, staleMs)
	});
}
function cacheInvalidate(prefixOrKey) {
	if (!prefixOrKey) {
		store.clear();
		return;
	}
	for (const k of store.keys()) if (k === prefixOrKey || k.startsWith(prefixOrKey)) store.delete(k);
}
function invalidatePublicPages() {
	cacheInvalidate("home:");
	cacheInvalidate("section:");
	cacheInvalidate("story:");
	cacheInvalidate("sitemap:");
	cacheInvalidate("rss:");
}
async function cached(key, producer, opts) {
	const freshMs = opts?.freshMs ?? HOME_CACHE_TTL_MS;
	const staleMs = opts?.staleMs ?? HOME_CACHE_STALE_MS;
	const hit = cacheGet(key);
	if (hit && !hit.stale) return hit.value;
	if (hit?.stale) {
		if (!inflight.has(key)) {
			const p = producer().then((v) => {
				cacheSet(key, v, freshMs, staleMs);
				if (key.startsWith("home:") && homeStoryCount(v) === 0 && homeStoryCount(hit.value) > 0) return hit.value;
				return v;
			}).catch((err) => {
				console.error("[page-cache] background refresh failed", key, err);
				return hit.value;
			}).finally(() => inflight.delete(key));
			inflight.set(key, p);
		}
		return hit.value;
	}
	const existing = inflight.get(key);
	if (existing) return existing;
	const p = producer().then((v) => {
		cacheSet(key, v, freshMs, staleMs);
		return v;
	}).finally(() => inflight.delete(key));
	inflight.set(key, p);
	return p;
}
//#endregion
export { cacheInvalidate, cached, invalidatePublicPages };

//# sourceMappingURL=page-cache-xenDTy7m.js.map