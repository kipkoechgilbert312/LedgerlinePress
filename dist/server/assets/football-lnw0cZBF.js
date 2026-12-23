import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-ouI8xIS_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/football.ts?tss-serverfn-split
/**
* Live scores — admin-managed providers.
* Default provider "openfootball" uses public open data (no API key) so the site works after deploy.
* Admins can switch to football-data.org / API-Football and paste their free keys in the desk.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
var DEFAULT_TEAMS = [
	{
		id: "liv",
		name: "Liverpool",
		short: "LIV"
	},
	{
		id: "ars",
		name: "Arsenal",
		short: "ARS"
	},
	{
		id: "mci",
		name: "Man City",
		short: "MCI"
	},
	{
		id: "che",
		name: "Chelsea",
		short: "CHE"
	},
	{
		id: "mnu",
		name: "Man Utd",
		short: "MUN"
	},
	{
		id: "tot",
		name: "Tottenham",
		short: "TOT"
	},
	{
		id: "bar",
		name: "Barcelona",
		short: "BAR"
	},
	{
		id: "rma",
		name: "Real Madrid",
		short: "RMA"
	}
];
/** Public openfootball season files (no key). Updated by the openfootball community. */
var OPENFOOTBALL_SOURCES = [
	{
		league: "Premier League",
		path: "2025-26/en.1.json"
	},
	{
		league: "Championship",
		path: "2025-26/en.2.json"
	},
	{
		league: "La Liga",
		path: "2025-26/es.1.json"
	},
	{
		league: "Serie A",
		path: "2025-26/it.1.json"
	},
	{
		league: "Bundesliga",
		path: "2025-26/de.1.json"
	},
	{
		league: "Ligue 1",
		path: "2025-26/fr.1.json"
	}
];
var cache = null;
async function getFootballConfig() {
	const r = (await (await getSql())`
    select
      football_enabled, football_api_provider, football_api_base_url,
      football_api_key, football_api_host, football_api_extra_headers,
      football_cache_seconds, football_leagues, football_show_on_home, football_teams_json
    from site_settings where id = 1
  `)[0] || {};
	let headers = {};
	try {
		headers = JSON.parse(String(r.football_api_extra_headers || "{}"));
	} catch {
		headers = {};
	}
	let teams = [];
	try {
		const parsed = JSON.parse(String(r.football_teams_json || "[]"));
		if (Array.isArray(parsed) && parsed.length) teams = parsed;
	} catch {
		teams = [];
	}
	if (!teams.length) teams = DEFAULT_TEAMS;
	const provider = text(r.football_api_provider) || "openfootball";
	return {
		enabled: r.football_enabled === void 0 || r.football_enabled === null ? true : flag(r.football_enabled),
		provider,
		baseUrl: text(r.football_api_base_url) || (provider === "football-data" ? "https://api.football-data.org/v4/matches" : provider === "api-football" ? "https://v3.football.api-sports.io/fixtures?live=all" : "https://raw.githubusercontent.com/openfootball/football.json/master"),
		apiKey: text(r.football_api_key),
		apiHost: text(r.football_api_host),
		extraHeaders: headers,
		cacheSeconds: Math.max(15, Math.min(600, num(r.football_cache_seconds) || 60)),
		leagues: text(r.football_leagues),
		showOnHome: r.football_show_on_home === void 0 || r.football_show_on_home === null ? true : flag(r.football_show_on_home),
		teams
	};
}
function mapStatus(s) {
	const x = s.toLowerCase();
	if (x.includes("live") || x === "1h" || x === "2h" || x === "in_play" || x === "inplay") return "live";
	if (x.includes("ht") || x === "halftime" || x === "paused") return "ht";
	if (x.includes("ft") || x.includes("finish") || x === "match_finished") return "ft";
	if (x.includes("ns") || x.includes("sched") || x === "not_started" || x === "timed") return "ns";
	return "other";
}
function normalizePayload(data, provider) {
	const out = [];
	if (!data) return out;
	let list = [];
	if (Array.isArray(data)) list = data;
	else if (typeof data === "object") {
		const o = data;
		if (Array.isArray(o.matches)) list = o.matches;
		else if (Array.isArray(o.response)) list = o.response;
		else if (Array.isArray(o.data)) list = o.data;
	}
	for (const m of list) try {
		if (m.fixture || m.teams) {
			const st = text(m.fixture?.status?.short || m.status);
			const elapsed = m.fixture?.status?.elapsed;
			out.push({
				id: text(m.fixture?.id || m.id || crypto.randomUUID()),
				home: text(m.teams?.home?.name || m.home),
				away: text(m.teams?.away?.name || m.away),
				homeScore: m.goals?.home != null ? num(m.goals.home) : null,
				awayScore: m.goals?.away != null ? num(m.goals.away) : null,
				minute: elapsed != null ? `${elapsed}'` : text(m.fixture?.status?.long || st),
				status: mapStatus(st),
				league: text(m.league?.name || m.league)
			});
			continue;
		}
		if (m.homeTeam || m.awayTeam) {
			const st = text(m.status);
			const hs = m.score?.fullTime?.home ?? m.score?.home;
			const as = m.score?.fullTime?.away ?? m.score?.away;
			out.push({
				id: text(m.id || crypto.randomUUID()),
				home: text(m.homeTeam?.name || m.homeTeam?.shortName),
				away: text(m.awayTeam?.name || m.awayTeam?.shortName),
				homeScore: hs != null ? num(hs) : null,
				awayScore: as != null ? num(as) : null,
				minute: st,
				status: mapStatus(st),
				league: text(m.competition?.name)
			});
			continue;
		}
		if (m.team1 || m.team2) {
			const ft = m.score?.ft || (Array.isArray(m.score) ? m.score : null);
			const hasFt = Array.isArray(ft) && ft.length >= 2;
			out.push({
				id: text(m.date + m.team1 + m.team2),
				home: text(m.team1),
				away: text(m.team2),
				homeScore: hasFt ? num(ft[0]) : null,
				awayScore: hasFt ? num(ft[1]) : null,
				minute: hasFt ? "FT" : text(m.time || m.date),
				status: hasFt ? "ft" : "ns",
				league: text(m.league)
			});
			continue;
		}
		out.push({
			id: text(m.id || crypto.randomUUID()),
			home: text(m.home || m.homeTeam || m.home_name),
			away: text(m.away || m.awayTeam || m.away_name),
			homeScore: m.homeScore != null ? num(m.homeScore) : m.home_score != null ? num(m.home_score) : null,
			awayScore: m.awayScore != null ? num(m.awayScore) : m.away_score != null ? num(m.away_score) : null,
			minute: text(m.minute || m.time || m.status || ""),
			status: mapStatus(text(m.status || m.state || "")),
			league: text(m.league || m.competition)
		});
	} catch {}
	return out.filter((m) => m.home && m.away);
}
async function fetchOpenFootball(baseUrl) {
	const root = (baseUrl || "https://raw.githubusercontent.com/openfootball/football.json/master").replace(/\/$/, "");
	const all = [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const past = (/* @__PURE__ */ new Date(Date.now() - 12096e5)).toISOString().slice(0, 10);
	const future = new Date(Date.now() + 6048e5).toISOString().slice(0, 10);
	await Promise.all(OPENFOOTBALL_SOURCES.map(async (src) => {
		try {
			const res = await fetch(`${root}/${src.path}`, {
				signal: AbortSignal.timeout(1e4),
				headers: { Accept: "application/json" }
			});
			if (!res.ok) return;
			const data = await res.json();
			const matches = Array.isArray(data?.matches) ? data.matches : [];
			for (const m of matches) {
				const d = text(m.date);
				if (d && (d < past || d > future)) continue;
				const ft = m.score?.ft || (Array.isArray(m.score) ? m.score : null);
				const hasFt = Array.isArray(ft) && ft.length >= 2;
				all.push({
					id: `${src.path}-${d}-${m.team1}-${m.team2}`,
					home: text(m.team1),
					away: text(m.team2),
					homeScore: hasFt ? num(ft[0]) : null,
					awayScore: hasFt ? num(ft[1]) : null,
					minute: hasFt ? "FT" : text(m.time || d),
					status: hasFt ? "ft" : d === today ? "ns" : d < today ? "ft" : "ns",
					league: src.league
				});
			}
		} catch {}
	}));
	all.sort((a, b) => {
		const score = (m) => m.status === "live" ? 0 : m.status === "ns" ? 1 : 2;
		return score(a) - score(b);
	});
	return all.slice(0, 40);
}
async function fetchLiveMatches(force = false) {
	const cfg = await getFootballConfig();
	if (!cfg.enabled) return {
		matches: [],
		configured: false,
		error: "Football module disabled by LedgerlinePress.",
		provider: cfg.provider
	};
	const cacheKey = `${cfg.provider}|${cfg.baseUrl}|${cfg.leagues}`;
	const now = Date.now();
	if (!force && cache && cache.key === cacheKey && now - cache.at < cfg.cacheSeconds * 1e3) return {
		matches: cache.matches,
		configured: true,
		cached: true,
		provider: cfg.provider
	};
	try {
		if (cfg.provider === "openfootball" || !cfg.apiKey && cfg.provider !== "football-data" && cfg.provider !== "api-football") {
			const matches = await fetchOpenFootball(cfg.baseUrl);
			cache = {
				at: now,
				matches,
				key: cacheKey
			};
			return {
				matches,
				configured: true,
				provider: "openfootball",
				error: matches.length ? void 0 : "Open data returned no matches in the current date window."
			};
		}
		if (!cfg.baseUrl) return {
			matches: [],
			configured: false,
			error: "Set API base URL in Desk → Settings → Football.",
			provider: cfg.provider
		};
		if ((cfg.provider === "api-football" || cfg.provider === "football-data") && !cfg.apiKey) return {
			matches: [],
			configured: false,
			error: "This provider needs a free API key. Register and paste the key in Settings → Football.",
			provider: cfg.provider
		};
		const url = new URL(cfg.baseUrl.includes("://") ? cfg.baseUrl : `https://${cfg.baseUrl}`);
		const headers = {
			Accept: "application/json",
			...cfg.extraHeaders
		};
		if (cfg.provider === "api-football" || cfg.apiHost.includes("api-football") || cfg.apiHost.includes("rapidapi")) {
			headers["x-apisports-key"] = cfg.apiKey;
			if (cfg.apiHost) headers["x-rapidapi-host"] = cfg.apiHost;
			headers["x-rapidapi-key"] = cfg.apiKey;
		} else if (cfg.provider === "football-data") headers["X-Auth-Token"] = cfg.apiKey;
		else if (cfg.apiKey) {
			headers["Authorization"] = `Bearer ${cfg.apiKey}`;
			headers["X-API-Key"] = cfg.apiKey;
		}
		const res = await fetch(url.toString(), {
			headers,
			signal: AbortSignal.timeout(12e3)
		});
		if (!res.ok) {
			const fallback = await fetchOpenFootball("https://raw.githubusercontent.com/openfootball/football.json/master");
			if (fallback.length) {
				cache = {
					at: now,
					matches: fallback,
					key: cacheKey
				};
				return {
					matches: fallback,
					configured: true,
					provider: "openfootball-fallback",
					error: `Primary API HTTP ${res.status}; showing open data.`
				};
			}
			return {
				matches: cache?.matches || [],
				configured: true,
				error: `API HTTP ${res.status}`,
				cached: Boolean(cache),
				provider: cfg.provider
			};
		}
		const matches = normalizePayload(await res.json(), cfg.provider);
		cache = {
			at: now,
			matches,
			key: cacheKey
		};
		return {
			matches,
			configured: true,
			provider: cfg.provider
		};
	} catch (e) {
		try {
			const fallback = await fetchOpenFootball("https://raw.githubusercontent.com/openfootball/football.json/master");
			if (fallback.length) {
				cache = {
					at: Date.now(),
					matches: fallback,
					key: cacheKey
				};
				return {
					matches: fallback,
					configured: true,
					provider: "openfootball-fallback",
					error: e instanceof Error ? e.message : String(e)
				};
			}
		} catch {}
		return {
			matches: cache?.matches || [],
			configured: true,
			error: e instanceof Error ? e.message : String(e),
			cached: Boolean(cache),
			provider: cfg.provider
		};
	}
}
var liveScoresFn_createServerFn_handler = createServerRpc({
	id: "7cd5afb25b6403d0a2a52b5f9b5d4e3a3b219ced6b9fe6b01294a379616c4a2d",
	name: "liveScoresFn",
	filename: "src/lib/news/football.ts"
}, (opts) => liveScoresFn.__executeServer(opts));
var liveScoresFn = createServerFn({ method: "GET" }).handler(liveScoresFn_createServerFn_handler, async () => {
	const cfg = await getFootballConfig();
	return {
		...await fetchLiveMatches(false),
		showOnHome: cfg.showOnHome,
		teams: cfg.teams,
		enabled: cfg.enabled
	};
});
var footballConfigPublicFn_createServerFn_handler = createServerRpc({
	id: "99dae8e07180b82c86628782a4ce16809603590f1a36681feca9a5902b3cf74a",
	name: "footballConfigPublicFn",
	filename: "src/lib/news/football.ts"
}, (opts) => footballConfigPublicFn.__executeServer(opts));
var footballConfigPublicFn = createServerFn({ method: "GET" }).handler(footballConfigPublicFn_createServerFn_handler, async () => {
	const cfg = await getFootballConfig();
	return {
		enabled: cfg.enabled,
		showOnHome: cfg.showOnHome,
		teams: cfg.teams,
		configured: true,
		provider: cfg.provider
	};
});
var testFootballApiFn_createServerFn_handler = createServerRpc({
	id: "083dd0b1e9d2c62ef6174c1d2efb695fb9ea259dcc155b283c37ad3342d44a89",
	name: "testFootballApiFn",
	filename: "src/lib/news/football.ts"
}, (opts) => testFootballApiFn.__executeServer(opts));
var testFootballApiFn = createServerFn({ method: "POST" }).handler(testFootballApiFn_createServerFn_handler, async () => {
	cache = null;
	return fetchLiveMatches(true);
});
//#endregion
export { footballConfigPublicFn_createServerFn_handler, liveScoresFn_createServerFn_handler, testFootballApiFn_createServerFn_handler };

//# sourceMappingURL=football-lnw0cZBF.js.map