import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as pledgeHopeHelpFn, f as toggleHopeLikeFn, l as reportHopeFn, o as listHopeStoriesFn, r as getHopeStoryFn, t as addHopeCommentFn, u as shareHopeStoryFn } from "./hope-stories-function-CjJAd0h7.js";
import { t as Route } from "./hope._id-Crarql_U.js";
import { t as PageAd } from "./page-ad-ZNNy98KN.js";
//#region src/routes/hope.$id.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HopeStoryDetail() {
	const { id } = Route.useParams();
	const [story, setStory] = (0, import_react.useState)(null);
	const [comments, setComments] = (0, import_react.useState)([]);
	const [body, setBody] = (0, import_react.useState)("");
	const [replyTo, setReplyTo] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [pledgeAmount, setPledgeAmount] = (0, import_react.useState)("");
	const [flash, setFlash] = (0, import_react.useState)("");
	const [related, setRelated] = (0, import_react.useState)([]);
	async function load() {
		try {
			const r = await getHopeStoryFn({ data: { id } });
			setStory(r.story);
			setComments(r.comments || []);
			const cat = r.story?.category;
			const feed = await listHopeStoriesFn({ data: {
				limit: 24,
				category: cat || void 0
			} }).catch(() => ({ stories: [] }));
			const all = Array.isArray(feed?.stories) ? feed.stories : [];
			const same = all.filter((s) => s.id !== id && s.category === cat).slice(0, 3);
			let more = all.filter((s) => s.id !== id && s.category !== cat).slice(0, 4 - same.length);
			if (same.length + more.length < 3) {
				const open = await listHopeStoriesFn({ data: { limit: 24 } }).catch(() => ({ stories: [] }));
				more = (Array.isArray(open?.stories) ? open.stories : []).filter((s) => s.id !== id && !same.some((x) => x.id === s.id)).slice(0, 4 - same.length);
			}
			setRelated([...same, ...more].slice(0, 4));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Not found");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [id]);
	const tree = (0, import_react.useMemo)(() => {
		const roots = comments.filter((c) => !c.parentId);
		const byParent = /* @__PURE__ */ new Map();
		for (const c of comments) {
			if (!c.parentId) continue;
			const list = byParent.get(c.parentId) || [];
			list.push(c);
			byParent.set(c.parentId, list);
		}
		return {
			roots,
			byParent
		};
	}, [comments]);
	if (error && !story) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/hope",
			className: "mt-4 inline-block text-claret underline",
			children: "Back to Hope Stories"
		})]
	});
	if (!story) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-center text-mute",
		children: "Loading…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope",
				className: "text-sm text-claret",
				children: "← Hope Stories"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-semibold",
						children: story.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-mute",
						children: [
							story.authorName,
							story.authorVerified ? " ✓ verified" : "",
							" · ",
							story.locationName || "—",
							" ·",
							" ",
							story.category
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-3",
						children: (story.images || []).map((im, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: im.url,
							alt: im.caption || "",
							className: "w-full rounded-xl object-cover"
						}), im.caption ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
							className: "mt-1 text-xs text-mute",
							children: im.caption
						}) : null] }, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "prose mt-6 max-w-none whitespace-pre-wrap text-[15px] leading-relaxed",
						children: story.body
					}),
					story.seekingHelp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-amber-900",
								children: "This person is seeking help"
							}),
							story.helpGoalCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm",
								children: [
									"Goal ",
									(story.helpGoalCents / 100).toFixed(0),
									" ",
									story.helpCurrency,
									" · Raised",
									" ",
									(story.helpReceivedCents / 100).toFixed(0)
								]
							}) : null,
							story.paymentMethod || story.paymentDetails ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm",
								children: [
									"Preferred: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: story.paymentMethod }),
									" — ",
									story.paymentDetails
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-32 rounded border border-line px-2 py-1 text-sm",
									placeholder: "Amount (cents)",
									value: pledgeAmount,
									onChange: (e) => setPledgeAmount(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rounded bg-amber-800 px-3 py-1 text-sm font-semibold text-white",
									onClick: () => void pledgeHopeHelpFn({ data: {
										storyId: story.id,
										amountCents: Number(pledgeAmount) || 0
									} }).then((r) => setFlash(r.message)).catch((e) => setError(e instanceof Error ? e.message : "Failed")),
									children: "Pledge support"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-mute",
								children: "Pledges are recorded here; complete payment using the details above. Beware of scams — prefer verified posters."
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-full border border-line px-3 py-1 text-sm",
								onClick: () => void toggleHopeLikeFn({ data: { storyId: story.id } }).then(load),
								children: ["♥ ", story.likes]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-full border border-line px-3 py-1 text-sm",
								onClick: () => void shareHopeStoryFn({ data: { storyId: story.id } }).then(() => {
									navigator.clipboard.writeText(window.location.href);
									setFlash("Link copied");
									load();
								}),
								children: ["Share ", story.shares]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-full border border-line px-3 py-1 text-sm text-red-800",
								onClick: () => void reportHopeFn({ data: {
									storyId: story.id,
									reason: "Reported from story page"
								} }).then(() => setFlash("Report submitted")),
								children: "Report"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "hope",
				className: "my-8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "comments",
				className: "mt-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-semibold",
						children: "Comments"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							addHopeCommentFn({ data: {
								storyId: story.id,
								body,
								parentId: replyTo || void 0
							} }).then(() => {
								setBody("");
								setReplyTo("");
								load();
							}).catch((err) => setError(err instanceof Error ? err.message : "Comment failed"));
						},
						children: [
							replyTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									"Replying to a comment",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-claret",
										onClick: () => setReplyTo(""),
										children: "Cancel"
									})
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "w-full rounded-lg border border-line bg-card px-3 py-2 text-sm",
								rows: 3,
								placeholder: "Write a comment…",
								value: body,
								onChange: (e) => setBody(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
								children: "Post comment"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 space-y-4",
						children: tree.roots.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-lg border border-line bg-card p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold",
									children: [
										c.name,
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal text-mute",
											children: c.createdAt?.slice?.(0, 16)
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm whitespace-pre-wrap",
									children: c.body
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-1 text-xs text-claret",
									onClick: () => setReplyTo(c.id),
									children: "Reply"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-2 border-l-2 border-line pl-3",
									children: (tree.byParent.get(c.id) || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold",
											children: [
												r.name,
												" ·",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-normal text-mute",
													children: r.createdAt?.slice?.(0, 16)
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm whitespace-pre-wrap",
											children: r.body
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-xs text-claret",
											onClick: () => setReplyTo(r.id),
											children: "Reply"
										}),
										(tree.byParent.get(r.id) || []).map((rr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 ml-2 border-l border-line pl-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold",
												children: rr.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm whitespace-pre-wrap",
												children: rr.body
											})]
										}, rr.id))
									] }, r.id))
								})
							]
						}, c.id))
					})
				]
			}),
			flash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-emerald-800",
				children: flash
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: error
			}) : null,
			related.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 border-t border-slate-200 pt-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold tracking-tight text-slate-900",
						children: "You may like"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-slate-500",
						children: "More from this category and beyond"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid gap-4 sm:grid-cols-2",
						children: related.map((s) => {
							const img = s.images?.[0]?.url || "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/hope/$id",
								params: { id: s.id },
								className: "group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 no-underline transition hover:shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "aspect-video overflow-hidden bg-slate-100",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: img,
										alt: "",
										className: "h-full w-full object-cover",
										loading: "lazy"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4",
									children: [
										s.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold uppercase tracking-wide text-rose-600",
											children: s.category
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mt-1 text-sm font-semibold text-slate-900 line-clamp-2",
											children: s.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-slate-500",
											children: s.authorName || "Contributor"
										})
									]
								})]
							}, s.id);
						})
					})
				]
			}) : null
		]
	});
}
//#endregion
export { HopeStoryDetail as component };

//# sourceMappingURL=hope._id-E5RsG8bV.js.map