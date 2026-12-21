//#region src/lib/news/fair-home-rotation.ts
/** Default shares — editorial still leads; paid & services always get room */
var DEFAULT_LANE_WEIGHTS = [
	{
		lane: "editorial",
		weight: 5
	},
	{
		lane: "premium",
		weight: 2
	},
	{
		lane: "sponsored",
		weight: 2
	},
	{
		lane: "promoted",
		weight: 2
	},
	{
		lane: "job",
		weight: 3
	},
	{
		lane: "entertainment",
		weight: 3
	},
	{
		lane: "meme",
		weight: 2
	},
	{
		lane: "community",
		weight: 1
	},
	{
		lane: "discover",
		weight: 2
	},
	{
		lane: "service",
		weight: 1
	},
	{
		lane: "reporter",
		weight: 1
	},
	{
		lane: "hope",
		weight: 1
	},
	{
		lane: "heartbridge",
		weight: 1
	},
	{
		lane: "classified",
		weight: 1
	},
	{
		lane: "course",
		weight: 1
	},
	{
		lane: "event",
		weight: 1
	},
	{
		lane: "directory",
		weight: 1
	},
	{
		lane: "poll",
		weight: 1
	},
	{
		lane: "ad",
		weight: 2
	},
	{
		lane: "open_feed",
		weight: 1
	},
	{
		lane: "savings",
		weight: 1
	}
];
function rotationSeed(now = Date.now()) {
	let x = Math.floor(now / 72e4) * 2654435761;
	x = (x >>> 16 ^ x) * 73244475;
	x = (x >>> 16 ^ x) * 73244475;
	x = x >>> 16 ^ x;
	return Math.abs(x);
}
/**
* Weighted interleaved fair queue.
* Returns up to `limit` items; every non-empty lane appears at least once
* before any lane is repeated beyond its weight (when inventory allows).
*/
function fairInterleave(items, options) {
	const limit = Math.max(1, options?.limit ?? 40);
	const weights = options?.weights ?? DEFAULT_LANE_WEIGHTS;
	const seed = options?.seed ?? rotationSeed();
	const minNonAd = Math.max(1, options?.minNonAdBetweenAds ?? 3);
	const queues = /* @__PURE__ */ new Map();
	for (const it of items) {
		const list = queues.get(it.lane) || [];
		list.push(it);
		queues.set(it.lane, list);
	}
	for (const [, list] of queues) list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
	const present = weights.filter((w) => (queues.get(w.lane) || []).length > 0);
	if (!present.length) return [];
	const schedule = [];
	for (const w of present) {
		const times = Math.max(1, Math.round(w.weight));
		for (let i = 0; i < times; i++) schedule.push(w.lane);
	}
	const rot = seed % schedule.length;
	const rotated = schedule.slice(rot).concat(schedule.slice(0, rot));
	const cursors = /* @__PURE__ */ new Map();
	for (const w of present) cursors.set(w.lane, 0);
	const out = [];
	const usedIds = /* @__PURE__ */ new Set();
	let nonAdSinceAd = minNonAd;
	let guard = 0;
	while (out.length < limit && guard < limit * 20) {
		guard += 1;
		let progressed = false;
		for (const lane of rotated) {
			if (out.length >= limit) break;
			const q = queues.get(lane) || [];
			let c = cursors.get(lane) || 0;
			while (c < q.length && usedIds.has(q[c].id)) c += 1;
			cursors.set(lane, c);
			if (c >= q.length) continue;
			if (lane === "ad" && nonAdSinceAd < minNonAd) continue;
			const pick = q[c];
			cursors.set(lane, c + 1);
			usedIds.add(pick.id);
			out.push(pick);
			progressed = true;
			if (lane === "ad") nonAdSinceAd = 0;
			else nonAdSinceAd += 1;
		}
		if (!progressed) break;
	}
	if (out.length < limit) for (const w of present) {
		const q = queues.get(w.lane) || [];
		for (const it of q) {
			if (out.length >= limit) break;
			if (usedIds.has(it.id)) continue;
			if (it.lane === "ad" && nonAdSinceAd < minNonAd) continue;
			usedIds.add(it.id);
			out.push(it);
			if (it.lane === "ad") nonAdSinceAd = 0;
			else nonAdSinceAd += 1;
		}
	}
	return out;
}
//#endregion
export { fairInterleave as n, rotationSeed as r, DEFAULT_LANE_WEIGHTS as t };

//# sourceMappingURL=fair-home-rotation-BzOpHN1z.js.map