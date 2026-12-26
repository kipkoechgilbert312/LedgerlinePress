import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { l as listElectionPollsFn } from "./election-polls-function-CjDxjGQR.js";
import { t as HouseAdSlot } from "./house-ad-CW8WKW3m.js";
import { t as Route } from "./polls-C6TkuDc9.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { t as PageAd } from "./page-ad-B96H2uQA.js";
//#region src/routes/polls/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PollsIndex() {
	const { chrome, polls: initial } = Route.useLoaderData();
	const [polls, setPolls] = (0, import_react.useState)(initial);
	(0, import_react.useEffect)(() => {
		const t = window.setInterval(() => {
			listElectionPollsFn().then((r) => setPolls(r.polls || [])).catch(() => void 0);
		}, 3e4);
		return () => clearInterval(t);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wide text-claret",
					children: "Live polls"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-serif text-3xl text-ink",
					children: "National & open polls"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-sm text-mute",
					children: "Register to vote. Choose your county and constituency. One vote per person — device fingerprint blocks double voting. Pay a small admin-set token to unlock live results and geographic breakdowns."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, { pageKey: "polls" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAdSlot, {
						placement: "polls",
						className: "mt-2"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-8 space-y-4",
					children: [!polls.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-mute",
						children: "No active polls right now. Check back soon."
					}) : null, polls.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${p.status === "active" ? "bg-green-100 text-green-900" : "bg-slate-100 text-slate-700"}`,
									children: p.status
								}),
								p.celebrating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900",
									children: "🎉 Winner announced"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-serif text-xl text-ink",
									children: p.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-slate-700",
									children: p.question
								}),
								p.endsAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-mute",
									children: ["Voting ends ", new Date(p.endsAt).toLocaleString()]
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/polls/$id",
								params: { id: p.id },
								className: btnClass + " text-sm",
								children: [p.status === "active" ? "Vote" : "View results", " →"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex flex-wrap gap-3",
							children: (p.options || []).slice(0, 6).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs",
								children: [o.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: o.imageUrl,
									alt: "",
									className: "h-10 w-10 rounded-full object-cover border border-line"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm",
									children: "🗳️"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-ink",
									children: o.label
								})]
							}, o.id))
						})]
					}, p.id))]
				})
			]
		})
	});
}
//#endregion
export { PollsIndex as component };

//# sourceMappingURL=polls-C1b7UUnL.js.map