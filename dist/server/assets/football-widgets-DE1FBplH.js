import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { pi as liveScoresFn } from "./api-functions-CFSt0ucL.js";
//#region src/components/football-widgets.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FAV_KEY = "ledgerline.favTeams";
function useFavoriteTeams() {
	const [favs, setFavs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(FAV_KEY);
			if (raw) setFavs(JSON.parse(raw));
		} catch {}
	}, []);
	function toggle(id) {
		setFavs((prev) => {
			const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
			try {
				localStorage.setItem(FAV_KEY, JSON.stringify(next));
			} catch {}
			return next;
		});
	}
	return {
		favs,
		toggle
	};
}
/** Matches involving the reader's followed teams or leagues, or the full list when none match. */
function pickFollowedMatches(matches, teams) {
	if (!teams.length) return matches;
	const wanted = teams.map((t) => t.toLowerCase());
	const hit = matches.filter((m) => {
		const hay = `${m.home} ${m.away} ${m.league ?? ""}`.toLowerCase();
		return wanted.some((w) => hay.includes(w));
	});
	return hit.length ? hit : matches;
}
function LiveScoresStrip({ teams = [] } = {}) {
	const [matches, setMatches] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [configured, setConfigured] = (0, import_react.useState)(true);
	const [show, setShow] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const res = await liveScoresFn();
				if (!res || typeof res !== "object") {
					setShow(false);
					setConfigured(false);
					setMatches([]);
					setError("");
					return;
				}
				setShow(res.showOnHome !== false && res.enabled !== false);
				setConfigured(Boolean(res.configured));
				setMatches(Array.isArray(res.matches) ? res.matches : []);
				setError(res.error || "");
			} catch (e) {
				setShow(false);
				setConfigured(false);
				setError("");
				setMatches([]);
			}
		})();
		const t = setInterval(() => {
			liveScoresFn().then((res) => {
				if (!res || typeof res !== "object") return;
				if (res.matches?.length) setMatches(res.matches);
				if (res.error) setError(String(res.error));
			}).catch(() => {});
		}, 6e4);
		return () => clearInterval(t);
	}, []);
	if (!show) return null;
	if (!configured || !matches.length && error) return null;
	if (!matches.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "border-b border-line bg-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between px-3 pt-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/football",
				className: "text-sm font-bold text-ink",
				children: "Live scores ›"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/football",
				className: "text-xs font-semibold text-claret",
				children: "Full table"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-2 overflow-x-auto px-3 py-2",
			children: pickFollowedMatches(matches, teams).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-[148px] shrink-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-1 flex items-center justify-between text-[10px] text-mute",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.league || "Match" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: m.status === "live" || m.status === "ht" ? "font-bold text-claret" : "",
							children: m.minute || m.status
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex justify-between font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate pr-2",
							children: m.home
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: m.homeScore ?? "-"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 flex justify-between font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate pr-2",
							children: m.away
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: m.awayScore ?? "-"
						})]
					})
				]
			}, m.id))
		})]
	});
}
function TeamFavoritesStrip() {
	const { favs, toggle } = useFavoriteTeams();
	const [teams, setTeams] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const res = await liveScoresFn();
				setTeams(Array.isArray(res.teams) ? res.teams : []);
			} catch {
				setTeams([]);
			}
		})();
	}, []);
	if (!teams.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "border-b border-line bg-gradient-to-r from-paper to-card px-3 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-bold",
				children: "Follow teams"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: "Save favourites on this device for quick access."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex gap-2 overflow-x-auto pb-1",
				children: teams.map((t) => {
					const on = favs.includes(t.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => toggle(t.id),
						className: "flex min-w-[76px] shrink-0 flex-col items-center rounded-xl border border-line bg-paper px-2 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper",
								children: (t.short || t.name || "?").slice(0, 3).toUpperCase()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 max-w-[70px] truncate text-[11px] font-semibold",
								children: t.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold " + (on ? "bg-claret text-paper" : "bg-line text-ink"),
								children: on ? "Following" : "Follow"
							})
						]
					}, t.id);
				})
			})
		]
	});
}
//#endregion
export { TeamFavoritesStrip as n, LiveScoresStrip as t };

//# sourceMappingURL=football-widgets-DE1FBplH.js.map