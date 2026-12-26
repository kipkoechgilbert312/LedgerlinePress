//#region src/lib/news/home-cache.server.ts
var cache = /* @__PURE__ */ new Map();
async function cachedHome(key, seconds, load) {
	const hit = cache.get(key);
	const now = Date.now();
	const refresh = async () => {
		const data = await load();
		if (data?.lead) {
			if (cache.size >= 100) cache.clear();
			cache.set(key, {
				data,
				at: Date.now(),
				refreshing: 0
			});
		}
		return data;
	};
	if (!hit || seconds === 0) return refresh();
	if (now - hit.at > seconds * 1e3 && now - hit.refreshing > 15e3) {
		hit.refreshing = now;
		if (now - hit.at > seconds * 1e4) return refresh().catch(() => hit.data);
		refresh().catch(() => {});
	}
	return hit.data;
}
//#endregion
export { cachedHome };

//# sourceMappingURL=home-cache.server-B9jvpSkC.js.map