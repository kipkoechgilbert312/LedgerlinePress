import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { _n as listHeartBridgeFn } from "./api-functions-C-4pwt1W.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PageAd } from "./page-ad-CUv9dqvR.js";
import { t as ProfileAvatar } from "./profile-avatar-BskWsxOj.js";
//#region src/routes/heartbridge.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TOPICS = [
	"Relationship advice",
	"Reconciliation",
	"Personal introductions",
	"Marriage & partnership",
	"Friendship",
	"Family",
	"Healing",
	"Success stories"
];
function money(cents) {
	if (!cents || cents <= 0) return "";
	return `KES ${(cents / 100).toLocaleString(void 0, { maximumFractionDigits: 0 })}`;
}
function HeartBridgePage() {
	const { user } = useCurrentUserState();
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [requests, setRequests] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	async function load() {
		setLoading(true);
		setError("");
		try {
			const res = await listHeartBridgeFn({ data: {
				q: q || void 0,
				category: category || void 0,
				kind: kind || void 0,
				limit: 36
			} });
			setSettings(res?.settings || {});
			setRequests(Array.isArray(res?.requests) ? res.requests : Array.isArray(res?.posts) ? res.posts : []);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load HeartBridge");
			setRequests([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category, kind]);
	const title = settings?.pageTitle || "HeartBridge";
	const subtitle = settings?.pageSubtitle || "Advice, reconciliation, success stories and personal introductions — with privacy and respect.";
	if (settings && settings.enabled === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-2xl",
			children: "HeartBridge"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-mute",
			children: "This section is currently unavailable."
		})]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden bg-[#1a0f1c] text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-35",
				style: {
					backgroundImage: "url(https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=80)",
					backgroundSize: "cover",
					backgroundPosition: "center"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-[#1a0f1c] via-[#1a0f1c]/92 to-[#1a0f1c]/45" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-22",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-200",
						children: "HeartBridge"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-4 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl",
						children: [
							"Advice. Connection.",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Stories of the heart."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-xl text-base leading-relaxed text-fuchsia-50/90",
						children: subtitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge/new",
								className: btnClass + " bg-fuchsia-600 text-white no-underline",
								children: "Share or seek advice"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#discover",
								className: btnLine + " border-white/30 bg-white/10 text-white no-underline",
								children: "Explore posts"
							}),
							user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge/dashboard",
								className: btnLine + " border-white/30 text-white no-underline",
								children: "Member Studio"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register/heartbridge",
								className: btnLine + " border-white/30 text-white no-underline",
								children: "Join HeartBridge"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/heartbridge",
								className: btnLine + " border-white/30 text-white no-underline",
								children: "Sign in"
							})] })
						]
					})
				]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-12 sm:px-6",
		children: [
			settings?.adsEnabled !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "heartbridge",
				className: "mb-8"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-8 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "About the programme"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute",
					children: (settings?.aboutMd || "").trim() || "HeartBridge is LedgerlinePress’s space for relationship advice, reconciliation stories, success stories and optional personal introductions. Posts may be moderated. Private profile details stay protected. Paid unlocks, when enabled by admin, support creators — amounts are in KES and configured on the desk."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl border border-fuchsia-100 bg-white p-6 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-fuchsia-900",
							children: "How it works"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "mt-3 list-decimal space-y-2 pl-5 text-sm text-mute",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Register a HeartBridge account (separate from Author or Employer)." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Complete your profile and privacy preferences." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Post advice requests, guidance or introductions." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Editors may review content before it goes live." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Earn when admin enables creator rewards / paid access." })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register/heartbridge",
									className: btnClass + " bg-fuchsia-800 text-sm text-white no-underline",
									children: "Register"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login/heartbridge",
									className: btnLine + " text-sm no-underline",
									children: "Sign in"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/heartbridge/partners",
									className: btnLine + " text-sm no-underline",
									children: "Partners"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "Topics"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setCategory(""),
						className: "rounded-full px-3 py-1.5 text-xs font-semibold " + (!category ? "bg-fuchsia-800 text-white" : "border border-slate-200 bg-white text-slate-700"),
						children: "All"
					}), TOPICS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setCategory(c),
						className: "rounded-full px-3 py-1.5 text-xs font-semibold " + (category === c ? "bg-fuchsia-800 text-white" : "border border-slate-200 bg-white text-slate-700"),
						children: c
					}, c))]
				})]
			}),
			(settings?.guidelinesMd || "").trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 rounded-2xl border border-fuchsia-100 bg-[#fdf8fc] p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl text-ink",
					children: "Guidelines"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 whitespace-pre-wrap text-sm text-mute",
					children: settings?.guidelinesMd
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "discover",
				className: "mt-12 scroll-mt-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl text-ink",
							children: title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: "Latest advice and introductions"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "flex gap-2",
							onSubmit: (e) => {
								e.preventDefault();
								load();
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " rounded-full",
								placeholder: "Search…",
								value: q,
								onChange: (e) => setQ(e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " bg-fuchsia-800 text-sm text-white",
								children: "Search"
							})]
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-red-800",
						children: error
					}) : null,
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-sm text-mute",
						children: "Loading…"
					}) : requests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 rounded-2xl border border-dashed border-fuchsia-200 bg-white py-16 text-center text-sm text-mute",
						children: "No published HeartBridge posts yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
						children: requests.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/heartbridge/$id",
							params: { id: r.id },
							className: "group overflow-hidden rounded-2xl border border-fuchsia-100 bg-white shadow-sm no-underline transition hover:shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "aspect-[16/10] bg-fuchsia-50",
								children: r.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: r.imageUrl,
									alt: "",
									className: "h-full w-full object-cover",
									loading: "lazy"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-full items-center justify-center text-fuchsia-200",
									children: "HeartBridge"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
											src: r.authorAvatar,
											name: r.authorName,
											size: 28
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate text-xs font-semibold text-ink",
												children: r.authorName || "Member"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10px] uppercase tracking-wide text-fuchsia-700",
												children: r.category || r.kind || "Advice"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-2 text-[15px] font-semibold leading-snug text-ink group-hover:text-fuchsia-900",
										children: r.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 line-clamp-2 text-sm text-mute",
										children: r.teaser || r.body
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-xs text-mute",
										children: [
											"❤️ ",
											r.likes || 0,
											" · 💬 ",
											r.commentsCount || 0,
											r.isPaywalled && r.unlockPriceCents ? ` · Unlock ${money(r.unlockPriceCents)}` : ""
										]
									})
								]
							})]
						}, r.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 rounded-3xl bg-[#1a0f1c] px-6 py-10 text-center text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl",
						children: "Ready to join the conversation?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-2 max-w-md text-sm text-fuchsia-100/80",
						children: "Create a HeartBridge account, set privacy preferences, and open your Member Studio."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register/heartbridge",
								className: btnClass + " bg-fuchsia-600 text-white no-underline",
								children: "Register"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/heartbridge",
								className: btnLine + " border-white/30 text-white no-underline",
								children: "Sign in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge/dashboard",
								className: btnLine + " border-white/30 text-white no-underline",
								children: "Studio"
							})
						]
					})
				]
			})
		]
	})] });
}
var SplitComponent = routeParent(HeartBridgePage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=heartbridge-Hk1z0oR1.js.map