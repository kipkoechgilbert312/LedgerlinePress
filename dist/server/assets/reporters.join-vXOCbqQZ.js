import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/reporters.join.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEFAULTS = {
	intro: "Become a LedgerlinePress Community Reporter. Tell important local stories, highlight community achievements, report challenges, inform the public and earn from eligible published contributions.",
	howItWorks: `1. Register for a Community Reporter account.
2. Complete your profile (county, town, categories).
3. Accept the editorial handbook.
4. Submit your application for verification.
5. After approval, start reporting.
6. Submit stories with photos where relevant.
7. Earn rewards for qualifying published contributions (when enabled by admin).`,
	whatYouReport: `Local governance · Community development · Education · Health · Agriculture · Business · Environment · Local sports · Human-interest stories · Community events · Public services · Local innovation`,
	howYouEarn: `Rewards (in KES) may apply for:
• Accepted and published original articles
• Exclusive community reports
• Approved photographic or video contributions
• Special reporting assignments
• Additional editorial incentives when configured

Amounts and eligibility are set by LedgerlinePress administrators. Rewards are payable only after editorial approval and publication. Earnings are not guaranteed.`,
	guidelines: `Accuracy and fact-checking · Original reporting only · No plagiarism · Respect copyright and image ownership · Obtain consent · Protect children and vulnerable people · Avoid defamation · Disclose conflicts of interest · Protect sources · Ethical photography · Personal safety in the field · Corrections when needed · No fabricated reporting · No bribery or paid manipulation`,
	terms: `Community Reporter contributions may be edited for clarity, legality and house style. LedgerlinePress may decline or remove content that breaches the handbook. Payment is only made for eligible, approved, published work according to active reward rules.`
};
var STEPS = [
	"Register",
	"Complete profile",
	"Accept guidelines",
	"Submit application",
	"Editorial verification",
	"Start reporting",
	"Submit stories",
	"Earn on published work"
];
var CATEGORIES = [
	"Local governance",
	"Community development",
	"Education",
	"Health",
	"Agriculture",
	"Business",
	"Environment",
	"Local sports",
	"Human interest",
	"Community events",
	"Public services",
	"Local innovation"
];
function ReporterProgrammePortal() {
	const { user } = useCurrentUserState();
	const [copy, setCopy] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { serviceAccessSettingsFn } = await import("./api-functions-fJfxkxHH.js").then((n) => n.r);
				const s = await serviceAccessSettingsFn();
				setCopy(s && typeof s === "object" ? s : {});
			} catch {
				setCopy({});
			} finally {
				setLoading(false);
			}
		})();
	}, []);
	const intro = (copy.intro || "").trim() || DEFAULTS.intro;
	const how = (copy.howItWorks || "").trim() || DEFAULTS.howItWorks;
	const report = (copy.whatYouReport || "").trim() || DEFAULTS.whatYouReport;
	const earn = (copy.howYouEarn || "").trim() || DEFAULTS.howYouEarn;
	const guide = (copy.guidelines || "").trim() || DEFAULTS.guidelines;
	const terms = (copy.terms || "").trim() || DEFAULTS.terms;
	const currency = copy.currency || "KES";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden bg-[#0f1f1c] text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-40",
				style: {
					backgroundImage: "url(https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1600&q=80)",
					backgroundSize: "cover",
					backgroundPosition: "center"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-[#0f1f1c] via-[#0f1f1c]/90 to-[#0f1f1c]/40" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-amber-300",
						children: "Community Reporter Programme"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl",
						children: [
							"Your Community.",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Your Stories.",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Your Voice."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-xl text-base leading-relaxed text-slate-200",
						children: intro
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters/dashboard",
							className: btnClass + " bg-amber-600 text-white no-underline",
							children: "Open Reporter Studio"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register/reporter",
							className: btnClass + " bg-amber-600 text-white no-underline",
							children: "Become a Community Reporter"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/reporter",
							className: btnLine + " border-white/30 bg-white/10 text-white no-underline",
							children: "Sign in"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#how-it-works",
							className: btnLine + " border-white/30 text-white no-underline",
							children: "How it works"
						})]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden items-end justify-end lg:flex",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-sm rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-amber-200",
							children: "Why join"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 space-y-2 text-sm text-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Report stories from your county and town" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Professional editorial review" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Attribution on published work" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"• Earn in ",
									currency,
									" when rewards are enabled"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "• Dedicated Reporter Studio on mobile & desktop" })
							]
						})]
					})
				})]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-12 sm:px-6",
		children: [
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Loading programme details…"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "how-it-works",
				className: "scroll-mt-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl text-ink sm:text-3xl",
						children: "How to become a reporter"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-2xl text-sm text-mute",
						children: "Registration is not the same as approval. You start reporting after editorial verification."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
						children: STEPS.map((label, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-amber-700",
								children: ["Step ", i + 1]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-semibold text-ink",
								children: label
							})]
						}, label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 whitespace-pre-wrap rounded-2xl border border-line bg-[#faf8f5] p-5 text-sm leading-relaxed text-mute",
						children: how
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl text-ink",
						children: "What you can report"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700",
							children: c
						}, c))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 whitespace-pre-wrap text-sm text-mute",
						children: report
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-6 sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "Earning opportunities"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700",
					children: earn
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 grid gap-8 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "Rules & handbook"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute",
					children: guide
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "Terms"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute",
					children: terms
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl text-ink",
					children: "Frequently asked questions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-3",
					children: [
						["Do I get paid for every submission?", "No. Only eligible contributions that are approved and published may earn rewards, according to rules set by administrators."],
						["Can I report while my application is pending?", "You may draft stories, but publication and rewards require verification and editorial approval."],
						["Where do published reports appear?", "On the Community Reporters updates feed and in the wider LedgerlinePress discovery system when published."]
					].map(([q, a]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-xl border border-line bg-card px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer text-sm font-semibold text-ink",
							children: q
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-mute",
							children: a
						})]
					}, q))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-14 rounded-3xl bg-[#0f1f1c] px-6 py-10 text-center text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl sm:text-3xl",
						children: "Ready to report from your community?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-3 max-w-lg text-sm text-slate-300",
						children: "Register, complete verification, and open your Reporter Studio."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters/dashboard",
							className: btnClass + " bg-amber-600 text-white no-underline",
							children: "Go to studio"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register/reporter",
							className: btnClass + " bg-amber-600 text-white no-underline",
							children: "Register as Community Reporter"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/reporter",
							className: btnLine + " border-white/30 text-white no-underline",
							children: "Sign in"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters",
							className: btnLine + " border-white/30 text-white no-underline",
							children: "View latest updates"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-xs text-slate-400",
						children: "Support: use Help from Me, or contact the desk via the Contact page."
					})
				]
			})
		]
	})] });
}
//#endregion
export { ReporterProgrammePortal as component };

//# sourceMappingURL=reporters.join-vXOCbqQZ.js.map