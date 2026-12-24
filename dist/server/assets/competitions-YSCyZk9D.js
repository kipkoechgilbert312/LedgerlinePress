import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/competitions/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CompetitionsPage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { publicCompetitionsFn, competitionsFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
				let payload = await publicCompetitionsFn();
				try {
					const authed = await competitionsFn();
					payload = {
						...payload,
						myEntries: authed.myEntries,
						signedIn: true
					};
				} catch {
					payload = {
						...payload,
						signedIn: false
					};
				}
				setData(payload);
			} catch (e) {
				setErr(e instanceof Error ? e.message : "Failed to load");
			}
		})();
	}, []);
	async function startEntry(competitionId) {
		setBusy(true);
		setErr("");
		try {
			const { startCompetitionEntryFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			const res = await startCompetitionEntryFn({ data: { competitionId } });
			try {
				sessionStorage.setItem("ll-edit-story-id", String(res.articleId));
				sessionStorage.setItem("ll-desk-tab", "Stories");
				sessionStorage.setItem("ll-competition-lock", JSON.stringify({
					competitionId,
					title: res.title,
					category: res.category,
					requireImages: res.requireImages
				}));
			} catch {}
			window.location.href = "/desk";
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Could not start entry");
		} finally {
			setBusy(false);
		}
	}
	const list = data?.competitions || [];
	const mine = data?.myEntries || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "border-b border-line pb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-[0.14em] text-claret",
						children: "Author challenges"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-4xl tracking-tight text-ink",
						children: "Competitions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-2xl text-sm text-mute",
						children: "Compete on locked topics, build readership, and earn prize rewards for outstanding work. Titles and categories are assigned by the competition and cannot be changed."
					})
				]
			}),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-claret",
				children: err
			}) : null,
			mine.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl",
					children: "Your entries"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-3 sm:grid-cols-2",
					children: mine.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-ink",
								children: e.competitionTitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mute",
								children: e.topic
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: [
									e.status,
									e.rank ? ` · rank #${e.rank}` : "",
									e.rewardCents ? ` · won ${(e.rewardCents / 100).toLocaleString()} KES` : ""
								]
							})
						]
					}, e.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl",
					children: "Available competitions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No open competitions right now. Check back soon."
					}) : list.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-sm",
						children: [c.featuredImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: c.featuredImage,
							alt: "",
							className: "h-40 w-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-28 items-center justify-center bg-paper text-xs font-semibold uppercase tracking-wide text-mute",
							children: c.formatType || "Challenge"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-1 flex-col p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase text-mute",
										children: c.status
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900",
										children: c.category || "General"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-2 font-serif text-xl text-ink",
									children: c.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm font-medium text-ink/80",
									children: ["Topic: ", c.topic]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 line-clamp-3 text-sm text-mute",
									children: c.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-xs text-mute",
									children: [
										"Prize pool ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											(c.rewardCents / 100).toLocaleString(),
											" ",
											c.currency
										] }),
										" · ",
										c.maxWinners,
										" winners ·",
										" ",
										c.engagementMetric,
										" · ",
										c.requireImages,
										"+ images",
										c.endsAt ? ` · closes ${String(c.endsAt).slice(0, 10)}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy || ![
											"open",
											"active",
											"scheduled"
										].includes(c.status),
										className: "rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50",
										onClick: () => void startEntry(c.id),
										children: "Write this topic"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/competitions/$id",
										params: { id: c.id },
										className: "rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink",
										children: "Leaderboard"
									})]
								})
							]
						})]
					}, c.id))
				})]
			})
		]
	}) });
}
//#endregion
export { CompetitionsPage as component };

//# sourceMappingURL=competitions-YSCyZk9D.js.map