import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_id-BvxKtAvQ.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/competitions/$id.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CompetitionDetailPage() {
	const { id } = Route.useParams();
	const [data, setData] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { getCompetitionFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
				setData(await getCompetitionFn({ data: { id } }));
			} catch (e) {
				setErr(e instanceof Error ? e.message : "Failed");
			}
		})();
	}, [id]);
	const c = data?.competition;
	const board = data?.leaderboard || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-4xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/competitions",
				className: "text-sm font-semibold text-claret",
				children: "← All competitions"
			}),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-claret",
				children: err
			}) : null,
			c ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-4 font-serif text-4xl text-ink",
					children: c.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: c.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm",
					children: [
						"Locked topic: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.topic }),
						" · Category: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: c.category || "—" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						"Pool ",
						(c.rewardCents / 100).toLocaleString(),
						" ",
						c.currency,
						" · ",
						c.maxWinners,
						" places · metric ",
						c.engagementMetric
					]
				}),
				c.prizeDistribution?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid gap-2 sm:grid-cols-2",
					children: c.prizeDistribution.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-line px-3 py-2 text-sm",
						children: [
							p.label || `#${p.place}`,
							" — ",
							(p.cents / 100).toLocaleString(),
							" ",
							c.currency
						]
					}, p.place))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-serif text-2xl",
					children: "Live leaderboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-3 space-y-2",
					children: board.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-mute",
						children: "No eligible entries yet."
					}) : board.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between rounded-lg border border-line px-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"#",
							row.rank || i + 1,
							" ",
							row.title,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-mute",
								children: ["· ", row.authorName]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: row.score
						})]
					}, row.id))
				})
			] }) : !err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-mute",
				children: "Loading…"
			})
		]
	}) });
}
//#endregion
export { CompetitionDetailPage as component };

//# sourceMappingURL=_id-DugsOQhL.js.map