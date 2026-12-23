import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { _ as toggleHopeLikeFn, d as recordHopeReaderEventFn, f as recordHopeViewFn, h as shareHopeStoryFn, m as reportHopeFn, p as reportHopeCommentFn, r as getHopeStoryFn, s as listHopeStoriesFn, t as addHopeCommentFn, u as pledgeHopeHelpFn } from "./hope-stories-function-C4UV_Dbv.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AuthModalTrigger } from "./auth-modal-DLlztvZn.js";
import { t as Route } from "./hope._id-Y_4Bij-3.js";
import { t as PageAd } from "./page-ad-DjmYygA7.js";
import { t as ShareButtons } from "./share-buttons-DpIZJlEV.js";
import { t as ReactionBar } from "./reaction-bar-DQ4VRHuy.js";
import { t as HopeFooter } from "./hope-chrome-C7G_qVWI.js";
import { t as trackContentOpen } from "./client-engagement-DYqdYDF1.js";
//#region src/routes/hope.$id.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function formatCount(n) {
	const v = Number(n) || 0;
	if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
	if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
	return String(v);
}
function readMinutes(body) {
	const words = String(body || "").split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 180));
}
function isAuthError(msg) {
	const m = msg.toLowerCase();
	return m.includes("unauthorized") || m.includes("sign in") || m.includes("signin") || m.includes("not authenticated") || m.includes("authentication");
}
function HopeStoryDetail() {
	const { id } = Route.useParams();
	const { user } = useCurrentUserState();
	const [story, setStory] = (0, import_react.useState)(null);
	const [comments, setComments] = (0, import_react.useState)([]);
	const [body, setBody] = (0, import_react.useState)("");
	const [replyTo, setReplyTo] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [commentError, setCommentError] = (0, import_react.useState)("");
	const [pledgeAmount, setPledgeAmount] = (0, import_react.useState)("");
	const [flash, setFlash] = (0, import_react.useState)("");
	const [related, setRelated] = (0, import_react.useState)([]);
	const [liked, setLiked] = (0, import_react.useState)(false);
	const [likeBusy, setLikeBusy] = (0, import_react.useState)(false);
	const [shareOpen, setShareOpen] = (0, import_react.useState)(false);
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
			const ranked = [...all].filter((s) => s.id !== id).sort((a, b) => (b.views || 0) - (a.views || 0));
			const merged = [
				...[ranked[0], ranked[ranked.length - 1]].filter((s, i, arr) => s && arr.findIndex((x) => x?.id === s.id) === i),
				...same,
				...more
			].filter((s, i, arr) => s && arr.findIndex((x) => x.id === s.id) === i);
			setRelated(merged.slice(0, 6));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Not found");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [id]);
	(0, import_react.useEffect)(() => {
		if (!id || typeof window === "undefined") return;
		const key = `hope-viewed:${id}`;
		let visitorKey = "";
		try {
			visitorKey = localStorage.getItem("ll-voter") || "";
			if (!visitorKey) {
				visitorKey = crypto.randomUUID();
				localStorage.setItem("ll-voter", visitorKey);
			}
			if (sessionStorage.getItem(key)) {
				recordHopeReaderEventFn({ data: {
					visitorKey,
					storyId: id,
					eventType: "return"
				} }).catch(() => null);
				return;
			}
			sessionStorage.setItem(key, "1");
		} catch {
			visitorKey = visitorKey || "anon";
		}
		trackContentOpen({
			contentType: "hope_story",
			contentId: id
		});
		recordHopeViewFn({ data: { storyId: id } }).catch(() => null);
		recordHopeReaderEventFn({ data: {
			visitorKey,
			storyId: id,
			eventType: "view"
		} }).catch(() => null);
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
	const paragraphs = (0, import_react.useMemo)(() => {
		const raw = String(story?.body || "");
		const parts = raw.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
		return parts.length ? parts : raw ? [raw] : [];
	}, [story?.body]);
	const pageUrl = typeof window !== "undefined" ? window.location.href : `https://ledgerline.press/hope/${id}`;
	async function onLike() {
		if (likeBusy) return;
		setLikeBusy(true);
		setError("");
		try {
			const r = await toggleHopeLikeFn({ data: { storyId: story.id } });
			setLiked(Boolean(r?.liked));
			setStory((prev) => prev ? {
				...prev,
				likes: Math.max(0, (prev.likes || 0) + (r?.liked ? liked ? 0 : 1 : liked ? -1 : 0))
			} : prev);
			load();
		} catch (e) {
			const msg = e instanceof Error ? e.message : "Could not like";
			setError(isAuthError(msg) ? "Please sign in to like this story." : msg);
		} finally {
			setLikeBusy(false);
		}
	}
	async function onShareCount() {
		try {
			await shareHopeStoryFn({ data: { storyId: story.id } });
			setFlash("Thanks for sharing");
			setStory((prev) => prev ? {
				...prev,
				shares: (prev.shares || 0) + 1
			} : prev);
		} catch {}
	}
	async function onComment(e) {
		e.preventDefault();
		setCommentError("");
		if (!body.trim()) return;
		if (!user) {
			setCommentError("Please sign in to comment.");
			return;
		}
		try {
			await addHopeCommentFn({ data: {
				storyId: story.id,
				body,
				parentId: replyTo || void 0
			} });
			setBody("");
			setReplyTo("");
			load();
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Comment failed";
			setCommentError(isAuthError(msg) ? "Please sign in to comment on Hope Stories." : msg);
		}
	}
	if (error && !story) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/hope",
			className: "mt-4 inline-block text-rose-700 underline",
			children: "Back to Hope Stories"
		})]
	});
	if (!story) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[50vh] items-center justify-center p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 w-10 animate-pulse rounded-full bg-rose-200" })
	});
	const midInsert = related[0];
	const endRelated = related.slice(1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-[#f4f1ec] text-slate-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-slate-200/80 bg-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-3xl px-4 pt-6 sm:px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hope",
							className: "inline-flex items-center gap-1 text-sm font-medium text-rose-700 no-underline hover:underline",
							children: "← Hope Stories"
						})
					}),
					(story.images || [])[0]?.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto mt-4 max-w-4xl px-4 sm:px-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-hidden rounded-2xl sm:rounded-3xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: story.images[0].url,
								alt: story.images[0].caption || story.title,
								className: "aspect-[16/9] w-full object-cover"
							})
						}), story.images[0].caption ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-center text-xs text-slate-400",
							children: story.images[0].caption
						}) : null]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "mx-auto max-w-3xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [story.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-rose-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-800",
									children: story.category
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-slate-400",
									children: [
										readMinutes(story.body),
										" min read",
										story.views != null ? ` · ${formatCount(story.views)} views` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-4 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl",
								children: story.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200",
									children: story.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: story.authorAvatar,
										alt: "",
										className: "h-full w-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold text-slate-500",
										children: (story.authorName || "C").slice(0, 1).toUpperCase()
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-semibold text-slate-900",
									children: [story.authorName || "Contributor", story.authorVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1.5 text-[10px] font-medium text-emerald-600",
										children: "Verified"
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-400",
									children: [story.locationName || "Hope Stories", story.publishedAt ? ` · ${String(story.publishedAt).slice(0, 10)}` : ""]
								})] })]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-3xl px-4 py-8 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sticky top-0 z-10 -mx-4 mb-8 flex flex-wrap items-center gap-2 border-b border-slate-200/80 bg-[#f4f1ec]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90 sm:px-4 sm:shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: likeBusy,
								onClick: () => void onLike(),
								className: "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition " + (liked ? "border-rose-300 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-700 hover:border-rose-300"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									children: "♥"
								}), formatCount(story.likes)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setShareOpen((o) => !o);
									onShareCount();
								},
								className: "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-rose-300",
								children: ["Share ", story.shares ? formatCount(story.shares) : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#comments",
								className: "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 no-underline hover:border-rose-300",
								children: ["💬 ", formatCount(story.comments || comments.length)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ml-auto rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500 hover:border-red-300 hover:text-red-700",
								onClick: () => void reportHopeFn({ data: {
									storyId: story.id,
									reason: "Reported from story page"
								} }).then(() => setFlash("Report submitted")).catch((e) => setError(isAuthError(e instanceof Error ? e.message : "") ? "Please sign in to report." : e instanceof Error ? e.message : "Failed")),
								children: "Report"
							})
						]
					}),
					shareOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400",
							children: "Share this story"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
							url: pageUrl,
							title: story.title,
							entityType: "hope_story",
							entityId: story.id
						})]
					}) : null,
					flash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900",
						children: flash
					}) : null,
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950",
						children: [
							error,
							" ",
							isAuthError(error) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
								mode: "login",
								kind: "author",
								className: "font-semibold text-rose-700 underline",
								children: "Sign in"
							}) : null
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-5 text-[17px] leading-[1.75] text-slate-800",
						children: paragraphs.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap",
							children: p
						}), i === Math.min(2, paragraphs.length - 1) && midInsert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelatedAdCard, {
							story: midInsert,
							label: "You may also like"
						}) : null] }, i))
					}),
					(story.images || []).length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 grid gap-4",
						children: story.images.slice(1).map((im, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: im.url,
							alt: im.caption || "",
							className: "w-full rounded-2xl object-cover"
						}), im.caption ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
							className: "mt-1 text-xs text-slate-400",
							children: im.caption
						}) : null] }, i))
					}) : null,
					story.seekingHelp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-amber-900",
								children: "This person is seeking help"
							}),
							story.helpGoalCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-amber-900/80",
								children: [
									"Goal ",
									(story.helpGoalCents / 100).toFixed(0),
									" ",
									story.helpCurrency || "",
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
									story.paymentDetails ? ` — ${story.paymentDetails}` : ""
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-32 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-sm",
									placeholder: "Amount (cents)",
									value: pledgeAmount,
									onChange: (e) => setPledgeAmount(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rounded-lg bg-amber-800 px-4 py-1.5 text-sm font-semibold text-white",
									onClick: () => void pledgeHopeHelpFn({ data: {
										storyId: story.id,
										amountCents: Number(pledgeAmount) || 0
									} }).then((r) => setFlash(r.message || "Pledge recorded")).catch((e) => setError(isAuthError(e instanceof Error ? e.message : "") ? "Please sign in to pledge support." : e instanceof Error ? e.message : "Failed")),
									children: "Pledge support"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-amber-900/60",
								children: "Pledges are recorded here; complete payment using the details above. Beware of scams — prefer verified posters."
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400",
							children: "How does this story make you feel?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionBar, { articleId: `hope:${story.id}` })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400",
							children: "Pass it on"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
							url: pageUrl,
							title: story.title,
							entityType: "hope_story",
							entityId: story.id
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "hope",
						className: "my-8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "comments",
						className: "mt-10 scroll-mt-20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-xl font-semibold text-slate-900",
								children: ["Conversation", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-sm font-normal text-slate-400",
									children: comments.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-4 space-y-3",
								onSubmit: onComment,
								children: [
									replyTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500",
										children: [
											"Replying to a comment",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "text-rose-700",
												onClick: () => setReplyTo(""),
												children: "Cancel"
											})
										]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none ring-rose-200 focus:ring-2",
										rows: 3,
										placeholder: user ? "Write a thoughtful comment…" : "Sign in to join the conversation…",
										value: body,
										onChange: (e) => setBody(e.target.value),
										disabled: !user
									}),
									commentError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-amber-800",
										children: [
											commentError,
											" ",
											!user || isAuthError(commentError) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
												mode: "login",
												kind: "author",
												className: "font-semibold text-rose-700 underline",
												children: "Sign in"
											}) : null
										]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap items-center gap-3",
										children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500",
											children: "Post comment"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
											mode: "login",
											kind: "author",
											className: "rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500",
											children: "Sign in to comment"
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-8 space-y-4",
								children: tree.roots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center text-sm text-slate-400",
									children: "Be the first to share a thought."
								}) : tree.roots.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentNode, {
									comment: c,
									replies: tree.byParent.get(c.id) || [],
									byParent: tree.byParent,
									onReply: setReplyTo,
									depth: 0
								}, c.id))
							})
						]
					}),
					endRelated.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-14",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-semibold text-slate-900",
							children: "More hope stories"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid gap-4 sm:grid-cols-2",
							children: endRelated.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelatedAdCard, {
								story: s,
								label: s.category || "Hope"
							}, s.id))
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeFooter, {})
		]
	});
}
function CommentNode({ comment: c, replies, byParent, onReply, depth }) {
	const [reportNote, setReportNote] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm " + (depth > 0 ? "ml-4 border-l-2 border-l-rose-200 sm:ml-6" : ""),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-semibold text-slate-500",
				children: c.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: c.avatarUrl,
					alt: "",
					className: "h-full w-full object-cover"
				}) : (c.name || "M").slice(0, 1).toUpperCase()
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold text-slate-800",
						children: [
							c.name,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-normal text-slate-400",
								children: ["· ", c.createdAt?.slice?.(0, 16)?.replace("T", " ")]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700",
						children: c.body
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-3",
						children: [depth < 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs font-semibold text-rose-700 hover:underline",
							onClick: () => onReply(c.id),
							children: "Reply"
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs text-slate-400 hover:text-red-700",
							onClick: () => {
								reportHopeCommentFn({ data: {
									commentId: c.id,
									reason: "user_report",
									details: reportNote || "Reported from story page"
								} }).then(() => setReportNote("reported")).catch(() => setReportNote("sign_in"));
							},
							children: reportNote === "reported" ? "Reported" : reportNote === "sign_in" ? "Sign in to report" : "Report"
						})]
					})
				]
			})]
		}), replies.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 space-y-3",
			children: replies.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentNode, {
				comment: r,
				replies: byParent.get(r.id) || [],
				byParent,
				onReply,
				depth: depth + 1
			}, r.id))
		}) : null]
	});
}
function RelatedAdCard({ story: s, label }) {
	const img = s.images?.[0]?.url || "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/hope/$id",
		params: { id: s.id },
		className: "group flex overflow-hidden rounded-2xl border border-slate-200 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative w-28 shrink-0 overflow-hidden bg-slate-100 sm:w-36",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: img,
				alt: "",
				className: "h-full w-full object-cover transition duration-500 group-hover:scale-105",
				loading: "lazy"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col justify-center p-3 sm:p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] font-bold uppercase tracking-wider text-rose-600",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-rose-800",
					children: s.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-[11px] text-slate-400",
					children: [s.authorName || "Contributor", s.views != null ? ` · ${formatCount(s.views)} views` : ""]
				})
			]
		})]
	});
}
//#endregion
export { HopeStoryDetail as component };

//# sourceMappingURL=hope._id-DlorDMio.js.map