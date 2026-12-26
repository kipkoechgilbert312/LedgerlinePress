import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { Kn as socialCommentReplyFn, Nr as createPageFn, ai as friendRequestsFn, bi as socialViewFn, ei as submitReportFn, fi as socialCommentFn, gi as socialLikeFn, hi as socialFeedFn, li as mySocialStatsFn, mi as socialFeedAuthFn, oi as friendRespondFn, pi as socialCommentsFn, ri as createSocialPostFn, si as listQuoteBackgroundsFn, vi as socialSettingsPublicFn, yi as socialShareFn } from "./api-functions-CuxPHAhH.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AutoRotatingAd } from "./ad-slot-CClpO8ds.js";
import { t as Route } from "./community-ClGf4k1F.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
//#region src/lib/news/ad-layout.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var DEFAULTS = {
	minStoriesBetweenAds: 4,
	firstAdAfterStories: 3,
	maxAds: 6,
	adAfterHero: true
};
/**
* Interleave stories with ad markers so ads never follow each other.
* Example with minStoriesBetweenAds=4, firstAdAfterStories=3:
*   S S S | AD | S S S S | AD | S S S S | AD …
*/
function buildFeedWithAds(stories, options = {}) {
	const minGap = Math.max(2, options.minStoriesBetweenAds ?? DEFAULTS.minStoriesBetweenAds);
	const firstAfter = Math.max(1, options.firstAdAfterStories ?? DEFAULTS.firstAdAfterStories);
	const maxAds = Math.max(0, options.maxAds ?? DEFAULTS.maxAds);
	const out = [];
	let storiesSinceAd = 0;
	let adCount = 0;
	let opened = false;
	for (let i = 0; i < stories.length; i++) {
		out.push({
			kind: "story",
			story: stories[i],
			index: i
		});
		storiesSinceAd += 1;
		if (adCount < maxAds && (!opened && storiesSinceAd >= firstAfter || opened && storiesSinceAd >= minGap)) {
			out.push({
				kind: "ad",
				adSlotIndex: adCount,
				position: "in-feed"
			});
			adCount += 1;
			storiesSinceAd = 0;
			opened = true;
		}
	}
	return out;
}
//#endregion
//#region src/routes/community.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function relative(iso) {
	const t = new Date(iso).getTime();
	const d = Date.now() - t;
	if (d < 6e4) return "Just now";
	if (d < 36e5) return `${Math.floor(d / 6e4)}m`;
	if (d < 864e5) return `${Math.floor(d / 36e5)}h`;
	return `${Math.floor(d / 864e5)}d`;
}
function CommunityPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		listQuoteBackgroundsFn().then(setQuoteBgs).catch(() => {});
	}, []);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [posts, setPosts] = (0, import_react.useState)([]);
	const [cursor, setCursor] = (0, import_react.useState)(null);
	const [body, setBody] = (0, import_react.useState)("");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [postKind, setPostKind] = (0, import_react.useState)("normal");
	const [quoteBg, setQuoteBg] = (0, import_react.useState)("blue");
	const [quoteBgs, setQuoteBgs] = (0, import_react.useState)([]);
	const [replyParent, setReplyParent] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)("");
	const [notifItems, setNotifItems] = (0, import_react.useState)([]);
	const [pendingFriends, setPendingFriends] = (0, import_react.useState)([]);
	const [err, setErr] = (0, import_react.useState)("");
	const [stats, setStats] = (0, import_react.useState)(null);
	const [requests, setRequests] = (0, import_react.useState)([]);
	const [openComments, setOpenComments] = (0, import_react.useState)(null);
	const [comments, setComments] = (0, import_react.useState)({});
	const [commentText, setCommentText] = (0, import_react.useState)("");
	const seenViews = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const loadFeed = (0, import_react.useCallback)(async (reset = false, fromCursor) => {
		try {
			const res = await (user?.id ? socialFeedAuthFn : socialFeedFn)({ data: {
				cursor: reset ? void 0 : fromCursor !== void 0 ? fromCursor || void 0 : cursor || void 0,
				category: settings?.slug
			} });
			if (reset) setPosts(res.posts);
			else setPosts((p) => [...p, ...res.posts]);
			setCursor(res.nextCursor);
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Could not load feed");
		}
	}, [
		user?.id,
		cursor,
		settings?.slug
	]);
	(0, import_react.useEffect)(() => {
		socialSettingsPublicFn().then(setSettings).catch(() => setSettings({
			enabled: true,
			label: "Community",
			slug: "memes"
		}));
	}, []);
	(0, import_react.useEffect)(() => {
		if (settings) loadFeed(true);
	}, [settings?.slug, user?.id]);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		mySocialStatsFn().then(setStats).catch(() => void 0);
		friendRequestsFn().then(setRequests).catch(() => void 0);
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		let key = "anon";
		try {
			key = localStorage.getItem("ll-vid") || crypto.randomUUID();
			localStorage.setItem("ll-vid", key);
		} catch {}
		for (const p of posts) {
			if (seenViews.current.has(p.id)) continue;
			seenViews.current.add(p.id);
			socialViewFn({ data: {
				postId: p.id,
				viewerKey: key
			} });
		}
	}, [posts]);
	if (settings && !settings.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-16 text-center text-mute",
			children: "Community feed is turned off."
		})
	});
	const label = settings?.label || "Community";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-2 py-4 sm:px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between rounded-lg border border-line bg-claret px-4 py-3 text-white shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold tracking-tight",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper",
						children: "News"
					}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/community/inbox",
						className: "rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper",
						children: "Inbox"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/earn",
						className: "rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper",
						children: "Earn"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper",
						children: "Join"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "community-layout-grid grid grid-cols-1 gap-4 lg:grid-cols-[160px_minmax(0,680px)_160px] lg:justify-center",
				children: [
					settings?.adsEnabled && settings?.adsShowLeftRail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
						className: "hidden lg:block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "sticky top-4 space-y-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
								placement: "community_left",
								slotIndex: 0,
								className: "overflow-hidden rounded-lg border border-line bg-card/80 p-2"
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden lg:block" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 max-w-[680px]",
						children: [
							user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 space-y-2",
								children: [pendingFriends.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-claret/30 bg-claret/5 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-1 text-xs font-semibold uppercase tracking-wide text-claret",
										children: "Friend requests"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "space-y-1 text-sm",
										children: pendingFriends.slice(0, 5).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [f.fromName || f.name || "Someone", " wants to connect"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: btnClass,
													onClick: () => void friendRespondFn({ data: {
														requestId: f.id,
														accept: true
													} }).then(() => setPendingFriends((x) => x.filter((i) => i.id !== f.id))),
													children: "Accept"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: btnLine,
													onClick: () => void friendRespondFn({ data: {
														requestId: f.id,
														accept: false
													} }).then(() => setPendingFriends((x) => x.filter((i) => i.id !== f.id))),
													children: "Decline"
												})]
											})]
										}, f.id))
									})]
								}) : null, notifItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-line bg-card p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mb-1 text-xs font-semibold uppercase tracking-wide text-mute",
											children: "Your notifications"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "max-h-36 space-y-1 overflow-y-auto text-sm",
											children: notifItems.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "border-b border-line/60 py-1 last:border-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium",
													children: n.title
												}), n.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-mute",
													children: [" — ", n.body]
												}) : null]
											}, n.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/community/inbox",
											className: "mt-1 inline-block text-xs font-semibold text-claret",
											children: "Open inbox →"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-mute",
									children: "No new notifications. Friend requests, follows, and messages appear here when you are signed in."
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mb-3 rounded-lg border border-dashed border-line bg-card/60 px-3 py-2 text-sm text-mute",
								children: [
									"Browsing as guest — you can read posts. ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/login",
										className: "font-semibold text-claret",
										children: "Sign in"
									}),
									" to post, chat, earn, and see notifications."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-4 rounded-lg border border-line bg-card p-3 shadow-sm",
								children: [
									user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2 flex flex-wrap items-center gap-2 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded-full px-3 py-1 " + (postKind === "normal" ? "bg-claret text-white" : "border border-line"),
												onClick: () => setPostKind("normal"),
												children: "Standard post"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded-full px-3 py-1 " + (postKind === "quote" ? "bg-claret text-white" : "border border-line"),
												onClick: () => setPostKind("quote"),
												children: "Short quote"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/community/dashboard",
												className: "ml-auto text-xs font-semibold text-claret",
												children: "Creator dashboard →"
											})
										]
									}) : null,
									user && postKind === "quote" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mb-1 text-xs text-mute",
												children: "Background (short quotes only — long posts stay plain)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2",
												children: quoteBgs.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													title: b.label,
													onClick: () => setQuoteBg(b.key),
													className: "h-8 w-8 rounded-full border-2 " + (quoteBg === b.key ? "border-ink scale-110" : "border-transparent"),
													style: { background: b.css }
												}, b.key))
											}),
											body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-2 flex min-h-[100px] items-center justify-center rounded-xl p-4 text-center text-lg font-semibold",
												style: {
													background: quoteBgs.find((b) => b.key === quoteBg)?.css || "#1b74e4",
													color: quoteBgs.find((b) => b.key === quoteBg)?.fg || "#fff"
												},
												children: body
											}) : null
										]
									}) : null,
									user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: (e) => {
											e.preventDefault();
											setBusy(true);
											setNote("");
											setErr("");
											createSocialPostFn({ data: {
												body,
												imageUrl,
												category: settings?.slug || "memes",
												postKind,
												quoteBg: postKind === "quote" ? quoteBg : ""
											} }).then((res) => {
												setNote(res.message);
												if (res.ok) {
													setBody("");
													setImageUrl("");
													loadFeed(true);
													mySocialStatsFn().then(setStats);
												} else setErr(res.message);
											}).finally(() => setBusy(false));
										},
										className: "space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line/60 text-sm font-bold text-mute",
													children: (user.displayName || user.primaryEmail || "U")[0]?.toUpperCase()
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													className: "min-h-[72px] flex-1 resize-none rounded-2xl border-0 bg-paper px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-[claret]/40",
													placeholder: `What's on your mind${user.displayName ? `, ${String(user.displayName).split(" ")[0]}` : ""}?`,
													value: body,
													onChange: (e) => setBody(e.target.value),
													maxLength: 2e3
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
												label: "Photo URL (optional — nude / pornographic images are blocked)",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													className: inputClass,
													value: imageUrl,
													onChange: (e) => setImageUrl(e.target.value),
													placeholder: "https://… image link"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
												label: "Short video / reel URL (optional)",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													className: inputClass,
													value: window.__vid || "",
													onChange: (e) => {
														window.__vid = e.target.value;
														setImageUrl(imageUrl);
													},
													placeholder: "https://… mp4 (admin may disable)",
													id: "social-video-url"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-mute",
												children: "Memes and everyday photos are welcome. Adult or nude photos are blocked. Word limit and video types are set by LedgerlinePress."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "text-claret underline",
														onClick: () => {
															const name = prompt("Page name");
															if (!name) return;
															createPageFn({ data: {
																name,
																description: ""
															} }).then((r) => {
																setNote(r.slug ? `Page created: /community/page/${r.slug}` : String(r));
															});
														},
														children: "Create a page"
													}),
													" · ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/community/inbox",
														className: "text-claret underline",
														children: "Open inbox"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "w-full rounded-lg bg-claret py-2 text-sm font-semibold text-white hover:bg-claret/90 disabled:opacity-50",
												disabled: busy,
												children: busy ? "Posting…" : "Post"
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "py-2 text-center text-sm text-mute",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/join",
												className: "font-semibold text-claret",
												children: "Sign up"
											}),
											" ",
											"or",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/login",
												className: "font-semibold text-claret",
												children: "log in"
											}),
											" ",
											"to post photos and memes."
										]
									}),
									note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-green-700",
										children: note
									}) : null,
									err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-red-600",
										children: err
									}) : null
								]
							}),
							user && stats?.profile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-4 grid gap-2 rounded-lg border border-line bg-card p-3 text-sm shadow-sm sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: stats.profile.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-mute",
										children: [
											stats.profile.followers,
											" followers · ",
											stats.posts,
											" posts",
											stats.profile.monetized ? " · Monetized" : ` · Monetize at ${stats.settings?.monetizeMinFollowers || 100} followers`
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-mute",
										children: [
											"Interactions: ",
											stats.views,
											" views · ",
											stats.likes,
											" likes · ",
											stats.comments,
											" comments · ",
											stats.shares,
											" shares"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium text-green-800",
										children: [
											"Earned from posts: ",
											(stats.earnedCents / 100).toFixed(2),
											" ",
											stats.settings?.currency || "KES"
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Friend requests"
								}), requests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-mute",
									children: "None pending"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-1 space-y-1",
									children: requests.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.name }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded bg-claret px-2 py-0.5 text-xs text-white",
												onClick: () => void friendRespondFn({ data: {
													requestId: r.id,
													accept: true
												} }).then(() => friendRequestsFn().then(setRequests)),
												children: "Accept"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded bg-line/60 px-2 py-0.5 text-xs",
												onClick: () => void friendRespondFn({ data: {
													requestId: r.id,
													accept: false
												} }).then(() => friendRequestsFn().then(setRequests)),
												children: "Decline"
											})
										]
									}, r.id))
								})] })]
							}) : null,
							settings?.adsEnabled && settings?.adsShowFeedTop ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-3 overflow-hidden rounded-lg border border-line",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
									placement: "community",
									slotIndex: 0,
									className: "bg-card/80 px-2 py-2"
								})
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3",
								children: (() => {
									const every = settings?.adsEveryNPosts || 4;
									const firstAfter = settings?.adsFirstAfter || 2;
									const maxAds = settings?.adsEnabled && settings?.adsShowBelowPost ? settings?.adsMaxPerPage || 4 : 0;
									return buildFeedWithAds(posts, {
										minStoriesBetweenAds: every,
										firstAdAfterStories: firstAfter,
										maxAds
									}).map((item, idx) => {
										if (item.kind === "ad") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "overflow-hidden rounded-lg border border-dashed border-line/80 bg-paper/80",
											"aria-label": "Sponsored",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-mute",
												children: "Sponsored"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
												placement: "community",
												slotIndex: item.adSlotIndex + 1,
												className: "px-2 pb-2"
											})]
										}, `ad-${item.adSlotIndex}-${idx}`);
										const p = item.story;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
											className: "rounded-lg border border-line bg-card shadow-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 px-3 pt-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-line/60",
														children: p.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: p.authorAvatar,
															alt: "",
															className: "h-full w-full object-cover"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-sm font-bold text-mute",
															children: p.authorName[0]?.toUpperCase()
														})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0 flex-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "truncate text-[15px] font-semibold text-ink",
															children: p.authorName
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs text-mute",
															children: [
																relative(p.createdAt),
																" · ",
																p.category,
																p.monetized ? " · $ monetized" : ""
															]
														})]
													})]
												}),
												p.body ? p.postKind === "quote" && p.quoteBg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mx-3 mt-2 flex min-h-[120px] items-center justify-center rounded-xl p-6 text-center text-xl font-semibold leading-snug",
													style: {
														background: quoteBgs.find((b) => b.key === p.quoteBg)?.css || "#1b74e4",
														color: p.quoteFg || "#fff"
													},
													children: p.body
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "whitespace-pre-wrap px-3 pt-2 text-[15px] text-ink",
													children: p.body
												}) : null,
												p.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-2 max-h-[500px] overflow-hidden bg-black/5",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: p.imageUrl,
														alt: "",
														className: "mx-auto max-h-[500px] w-full object-contain",
														loading: "lazy"
													})
												}) : null,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between px-3 py-2 text-xs text-mute",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														p.likes,
														" likes · ",
														p.comments,
														" comments"
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														p.shares,
														" shares · ",
														p.views,
														" views"
													] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-3 border-t border-line" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-3 gap-1 px-2 py-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: `rounded-md py-2 text-sm font-semibold ${p.likedByMe ? "text-claret" : "text-mute"} hover:bg-paper`,
															onClick: () => {
																const nextLiked = !p.likedByMe;
																setPosts((all) => all.map((x) => x.id === p.id ? {
																	...x,
																	likedByMe: nextLiked,
																	likes: Math.max(0, (x.likes || 0) + (nextLiked ? 1 : -1))
																} : x));
																if (!user) {
																	setErr("Liked on this device. Sign in to sync.");
																	return;
																}
																socialLikeFn({ data: { postId: p.id } }).then((res) => {
																	if (!res) return;
																	setPosts((all) => all.map((x) => x.id === p.id ? {
																		...x,
																		likedByMe: res.liked,
																		likes: res.likes
																	} : x));
																}).catch(() => {
																	setErr("Like saved locally. Server sync pending.");
																});
															},
															children: p.likedByMe ? "Liked" : "Like"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: "rounded-md py-2 text-sm font-semibold text-mute hover:bg-paper",
															onClick: () => {
																setOpenComments(openComments === p.id ? null : p.id);
																if (openComments !== p.id) socialCommentsFn({ data: { postId: p.id } }).then((c) => setComments((m) => ({
																	...m,
																	[p.id]: c
																})));
															},
															children: "Comment"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: "rounded-md py-2 text-sm font-semibold text-mute hover:bg-paper",
															onClick: () => {
																if (!user) {
																	setErr("Sign in to share.");
																	return;
																}
																socialShareFn({ data: { postId: p.id } }).then(() => {
																	setPosts((all) => all.map((x) => x.id === p.id ? {
																		...x,
																		shares: x.shares + 1
																	} : x));
																	const url = `${window.location.origin}/community`;
																	navigator.clipboard?.writeText(url);
																	setNote("Share counted — link copied.");
																});
															},
															children: "Share"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-2 px-3 pb-2 text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
															className: "text-claret",
															href: `https://wa.me/?text=${encodeURIComponent((p.body || "Post") + " " + (typeof window !== "undefined" ? window.location.origin : "") + "/community")}`,
															target: "_blank",
															rel: "noreferrer",
															children: "WhatsApp"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
															className: "text-claret",
															href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(p.body || "Post")}&url=${encodeURIComponent((typeof window !== "undefined" ? window.location.origin : "") + "/community")}`,
															target: "_blank",
															rel: "noreferrer",
															children: "X"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
															className: "text-claret",
															to: "/community/u/$handle",
															params: { handle: p.authorHandle },
															children: "Profile"
														}),
														user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															className: "text-red-600",
															onClick: () => void submitReportFn({ data: {
																targetType: "post",
																targetId: p.id,
																reason: "Suspicious content",
																detail: p.body.slice(0, 200)
															} }).then((m) => setNote(String(m))),
															children: "Report"
														}) : null
													]
												}),
												openComments === p.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "border-t border-line px-3 py-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
														className: "mb-2 max-h-48 space-y-2 overflow-y-auto text-sm",
														children: (comments[p.id] || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
															className: c.parentId ? "ml-4 border-l border-line pl-2" : "",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-semibold",
																	children: c.authorName
																}),
																" ",
																c.body,
																user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	className: "ml-2 text-xs text-claret",
																	onClick: () => setReplyParent(c.id),
																	children: "Reply"
																}) : null
															]
														}, c.id))
													}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
														className: "flex gap-2",
														onSubmit: (e) => {
															e.preventDefault();
															(replyParent ? socialCommentReplyFn({ data: {
																postId: p.id,
																body: commentText,
																parentId: replyParent
															} }) : socialCommentFn({ data: {
																postId: p.id,
																body: commentText
															} })).then((c) => {
																setComments((m) => ({
																	...m,
																	[p.id]: Array.isArray(c) ? c : c?.comment ? [c.comment] : c
																}));
																setCommentText("");
																setReplyParent(null);
																setPosts((all) => all.map((x) => x.id === p.id ? {
																	...x,
																	comments: x.comments + 1
																} : x));
															});
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															className: "flex-1 rounded-full border-0 bg-paper px-3 py-1.5 text-sm outline-none",
															value: commentText,
															onChange: (e) => setCommentText(e.target.value),
															placeholder: replyParent ? "Write a reply…" : "Write a comment…"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "submit",
															className: "text-sm font-semibold text-claret",
															children: "Post"
														})]
													}) : null]
												}) : null
											]
										}, p.id);
									});
								})()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex justify-center gap-2 pb-10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnLine,
									onClick: () => {
										setCursor(null);
										loadFeed(true);
									},
									children: "Refresh feed"
								}), cursor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass,
									onClick: () => void loadFeed(false),
									children: "Load more posts"
								}) : null]
							})
						]
					}),
					settings?.adsEnabled && settings?.adsShowRightRail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
						className: "hidden lg:block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "sticky top-4 space-y-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
								placement: "community_right",
								slotIndex: 1,
								className: "overflow-hidden rounded-lg border border-line bg-card/80 p-2"
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden lg:block" })
				]
			})]
		})
	});
}
var SplitComponent = routeParent(CommunityPage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=community-840ezkrC.js.map