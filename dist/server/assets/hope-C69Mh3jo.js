import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { a as hopeSettingsFn, o as listHopeStoriesFn } from "./hope-stories-function-Dls7mdRV.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PageAd } from "./page-ad-CbKUiUmz.js";
import { n as HopeNav, t as HopeFooter } from "./hope-chrome-CEH-MO88.js";
//#region src/routes/hope.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"Inspirational Journeys",
	"Human Resilience",
	"Community Transformation",
	"Acts of Kindness",
	"Education & Opportunity",
	"Women Empowerment",
	"Youth Achievement",
	"Health & Wellbeing",
	"Entrepreneurship",
	"Giving & Charity",
	"Environmental Impact",
	"Social Innovation"
];
function HopeStoriesPage() {
	const { user } = useCurrentUserState();
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [stories, setStories] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	async function load(search = q) {
		setLoading(true);
		setError("");
		try {
			const [s, list] = await Promise.all([hopeSettingsFn(), listHopeStoriesFn({ data: {
				q: search || void 0,
				category: category || void 0,
				limit: 36
			} })]);
			setSettings(s);
			setStories(list.stories || []);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load stories");
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category]);
	if (settings && settings.enabled === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Hope Stories"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-mute",
				children: "This section is currently unavailable."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-6 inline-block text-claret underline",
				children: "Back home"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-[#faf6f4] text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeNav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden bg-[#2a1518] text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 opacity-35",
						style: {
							backgroundImage: "url(https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1600&q=80)",
							backgroundSize: "cover",
							backgroundPosition: "center"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-[#2a1518] via-[#2a1518]/92 to-[#2a1518]/50" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.2em] text-rose-200",
								children: "Hope Stories"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-4 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl",
								children: [
									"Every Life Has a Story.",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"Every Story Can Inspire Hope."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-xl text-base leading-relaxed text-rose-50/90",
								children: "Discover inspiring journeys, remarkable people, acts of kindness and community transformations. Share a story and help positive change reach further."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 flex flex-wrap gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/hope/new",
										className: btnClass + " bg-rose-600 text-white no-underline",
										children: "Share a Hope Story"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "#discover",
										className: btnLine + " border-white/30 bg-white/10 text-white no-underline",
										children: "Explore stories"
									}),
									user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/hope/dashboard",
										className: btnLine + " border-white/30 text-white no-underline",
										children: "Contributor Studio"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/register/hope",
										className: btnLine + " border-white/30 text-white no-underline",
										children: "Become a Hope Contributor"
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-12 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "hope",
						className: "mb-8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "grid gap-8 lg:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-serif text-2xl text-ink",
								children: "What Hope Stories is"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-mute",
								children: "Hope Stories is LedgerlinePress's programme for authentic, uplifting journalism: journeys of resilience, community transformation, education, health, entrepreneurship and kindness. Stories are reviewed by editors. Contributions that meet programme rules may earn rewards in KES when earnings are enabled by administrators. Donations to verified initiatives are separate from contributor earnings."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-4 space-y-2 text-sm text-slate-700",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Anyone may read and share published stories" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Contributors register, complete verification, then submit" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Editorial review protects accuracy, consent and dignity" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Organizations may share verified impact stories" })
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-rose-100 bg-white p-6 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-rose-900",
									children: "Participation pathways"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-3 space-y-2 text-sm text-mute",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: "Story contributors"
										}), " — original written stories"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: "Photographers & videographers"
										}), " — visual contributions"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: "Story subjects"
										}), " — sharing lived experience"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: "Organizations"
										}), " — verified impact stories"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: "Hope partners"
										}), " — legitimate sponsorship of initiatives"] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/register/hope",
											className: btnClass + " bg-rose-700 text-sm text-white no-underline",
											children: "Register"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/login/hope",
											className: btnLine + " text-sm no-underline",
											children: "Sign in"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/hope/guidelines",
											className: btnLine + " text-sm no-underline",
											children: "Guidelines"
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
							children: "Story categories"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCategory(""),
								className: "rounded-full px-3 py-1.5 text-xs font-semibold " + (!category ? "bg-rose-800 text-white" : "border border-slate-200 bg-white text-slate-700"),
								children: "All"
							}), CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCategory(c),
								className: "rounded-full px-3 py-1.5 text-xs font-semibold " + (category === c ? "bg-rose-800 text-white" : "border border-slate-200 bg-white text-slate-700"),
								children: c
							}, c))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "discover",
						className: "mt-12 scroll-mt-24",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-2xl text-ink",
									children: "Discover Hope Stories"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-mute",
									children: "Featured and latest published contributions"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									className: "flex gap-2",
									onSubmit: (e) => {
										e.preventDefault();
										load(q);
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "rounded-full border border-slate-200 bg-white px-4 py-2 text-sm",
										placeholder: "Search stories…",
										value: q,
										onChange: (e) => setQ(e.target.value)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: btnClass + " bg-rose-800 text-sm text-white",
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
								children: "Loading stories…"
							}) : stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-8 rounded-2xl border border-dashed border-rose-200 bg-white py-16 text-center text-sm text-mute",
								children: "No published Hope Stories yet. Be the first to share one."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
								children: stories.map((s) => {
									const img = s.images?.[0]?.url;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/hope/$id",
										params: { id: s.id },
										className: "group overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm no-underline transition hover:shadow-md",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "aspect-[16/10] bg-rose-50",
											children: img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: img,
												alt: "",
												className: "h-full w-full object-cover transition group-hover:scale-[1.02]",
												loading: "lazy"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-full items-center justify-center text-rose-200",
												children: "Hope"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] font-semibold uppercase tracking-wide text-rose-700",
													children: [
														s.category || "Hope",
														" · ",
														s.authorName || "Contributor"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-rose-900",
													children: s.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-2 line-clamp-2 text-sm text-mute",
													children: s.body
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-3 text-xs text-mute",
													children: [
														"❤️ ",
														s.likes || 0,
														" · 💬 ",
														s.comments || 0,
														" · ↗ ",
														s.shares || 0
													]
												})
											]
										})]
									}, s.id);
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-14 rounded-3xl border border-rose-100 bg-white p-6 sm:p-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-ink",
							children: "Ethical storytelling"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm leading-relaxed text-mute",
							children: [
								"Hope Stories requires informed consent, protection of minors and vulnerable people, honesty about claims, and transparent sponsorship. We do not exploit suffering for engagement. See",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/hope/guidelines",
									className: "font-semibold text-rose-800 underline",
									children: "guidelines"
								}),
								" ",
								"and",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/hope/safety",
									className: "font-semibold text-rose-800 underline",
									children: "safety"
								}),
								"."
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeFooter, {})
		]
	});
}
var SplitComponent = routeParent(HopeStoriesPage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=hope-C69Mh3jo.js.map