import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, r as areaClass } from "./ui-DouVoCoB.js";
import { r as contextualAdForArticleFn } from "./ad-networks-mAh-XrRq.js";
import { F as paidViewFn, K as shareFn, N as myLikeFn, X as toggleLikeFn, l as commentFn, n as anonViewFn, o as authedViewFn } from "./api-functions-CBM3cqiq.js";
import { n as getArticleRecommendationsFn } from "./revenue-features-function-CiNkNDe0.js";
import { l as sendArticleTipFn } from "./pro-monetization-function-C_rqUmr_.js";
import { a as listArticleProductLinksFn, h as trackProductImpressionFn, m as trackProductClickFn } from "./product-sync-function-BgZVyxeU.js";
import { t as categoryLabel } from "./format-BOmH2uoT.js";
import { n as buildToc, t as buildFaqSchema } from "./settings-extra-DLqvwnmm.js";
import { i as recordContentEngagementFn } from "./content-monitor-function-BXDqm70n.js";
import { t as recordReferralFn } from "./seo-manager-C7myHASn.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { n as AutoRotatingAd, r as useAdsense, t as AdSlot } from "./ad-slot-8OTuMvS7.js";
import { r as useShareUrl, t as Route } from "./_slug-Bo0hb72m.js";
import { n as SiteFrame, t as Byline, u as ArticleEngagementShell } from "./site-frame-D0QoDXXK.js";
import { o as SignedIn, s as SignedOut } from "./gates-Be_vb3vI.js";
import { a as listActivePlacementsFn, i as getMonetizationDisplayPolicyFn, o as recordPlacementEventFn } from "./self-serve-revenue-function-RVOiUGHR.js";
import { n as renderMarkdown } from "./markdown-editor-WCHStwXA.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-CbAoEz6I.js";
import { t as ShareButtons } from "./share-buttons-jf19ATCq.js";
import { n as tryClaimReaderAction, t as ReactionBar } from "./reaction-bar-CdGg11-u.js";
//#region src/components/self-serve-rail.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function SelfServeRail({ slot = "rail", targetRef = "", limit = 6 }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [policy, setPolicy] = (0, import_react.useState)(null);
	const [cursor, setCursor] = (0, import_react.useState)(0);
	const [next, setNext] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getMonetizationDisplayPolicyFn().then(setPolicy).catch(() => null);
	}, []);
	(0, import_react.useEffect)(() => {
		listActivePlacementsFn({ data: {
			slot,
			targetRef,
			limit,
			cursor: 0
		} }).then((r) => {
			setItems(r.items || []);
			setNext(r.nextCursor);
			setCursor(0);
			for (const it of r.items || []) recordPlacementEventFn({ data: {
				placementId: it.id,
				type: "impression"
			} });
		});
	}, [
		slot,
		targetRef,
		limit
	]);
	if (policy && slot === "rail" && policy.show_self_serve_in_rail === false) return null;
	if (policy && slot === "sidebar" && policy.show_self_serve_in_sidebar === false) return null;
	if (!items.length) return null;
	const label = policy?.label_as_sponsored !== false ? "Sponsored" : "Featured";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "space-y-2 rounded-2xl border border-line bg-card/80 p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] uppercase tracking-wider text-mute",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: it.cta_url || "#",
					className: "block text-sm font-medium hover:underline",
					onClick: () => void recordPlacementEventFn({ data: {
						placementId: it.id,
						type: "click"
					} }),
					target: it.cta_url ? "_blank" : void 0,
					rel: "noopener noreferrer sponsored",
					children: it.title
				}), it.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute line-clamp-2",
					children: it.body
				}) : null] }, it.id))
			}),
			next != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-xs underline",
				onClick: () => void listActivePlacementsFn({ data: {
					slot,
					targetRef,
					limit,
					cursor: next
				} }).then((r) => {
					setItems((prev) => [...prev, ...r.items || []]);
					setNext(r.nextCursor);
				}),
				children: "More"
			}) : null
		]
	});
}
//#endregion
//#region src/components/article-tip-jar.tsx
function ArticleTipJar(props) {
	const [amount, setAmount] = (0, import_react.useState)("100");
	const [message, setMessage] = (0, import_react.useState)("");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!props.authorId) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-8 rounded-xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Tip the author"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-mute",
					children: [
						"Support ",
						props.authorName || "this writer",
						". Platform fee applies."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rounded-full bg-claret px-4 py-1.5 text-sm font-semibold text-white",
					onClick: () => setOpen((v) => !v),
					children: open ? "Close" : "Send a tip"
				})]
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 space-y-2",
				onSubmit: (e) => {
					e.preventDefault();
					setErr("");
					sendArticleTipFn({ data: {
						articleId: props.articleId,
						authorId: props.authorId,
						amountCents: Math.round((Number(amount) || 0) * 100),
						message,
						payMethod,
						phone
					} }).then((r) => setMsg(r.message)).catch((ex) => setErr(ex instanceof Error ? ex.message : "Tip failed"));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [[
							"50",
							"100",
							"200",
							"500"
						].map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `rounded-full border px-3 py-1 text-sm ${amount === a ? "border-claret bg-claret/10" : "border-line"}`,
							onClick: () => setAmount(a),
							children: [a, " KES"]
						}, a)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-24 rounded border border-line px-2 py-1 text-sm",
							value: amount,
							onChange: (e) => setAmount(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "rounded border border-line px-2 py-1.5 text-sm",
						value: payMethod,
						onChange: (e) => setPayMethod(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "mpesa",
								children: "M-Pesa"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "wallet",
								children: "Wallet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "pending",
								children: "Other"
							})
						]
					}),
					payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "ml-2 rounded border border-line px-2 py-1.5 text-sm",
						placeholder: "2547…",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded border border-line px-3 py-2 text-sm",
						placeholder: "Optional message",
						value: message,
						onChange: (e) => setMessage(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
						children: "Pay tip"
					})
				]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-emerald-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}) : null
		]
	});
}
//#endregion
//#region src/components/article-product-card.tsx
function money(cents, currency = "KES") {
	const amount = (cents / 100).toLocaleString(void 0, {
		minimumFractionDigits: 0,
		maximumFractionDigits: 0
	});
	if (currency === "KES") return `KSh ${amount}`;
	return `${currency} ${amount}`;
}
function ArticleProductCard(props) {
	const { product, articleId, linkId, label } = props;
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		trackProductImpressionFn({ data: {
			productId: product.id,
			articleId,
			linkId
		} }).catch(() => null);
	}, [
		product.id,
		articleId,
		linkId
	]);
	const hasOffer = (product.compareAtCents || 0) > product.priceCents && product.priceCents > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "my-6 overflow-hidden rounded-xl border border-line bg-card shadow-sm",
		"data-product-card": product.id,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "border-b border-line bg-claret/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-claret",
			children: "Recommended product"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-3 p-3 sm:gap-4 sm:p-4",
			children: [product.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: product.imageUrl,
				alt: "",
				className: "h-24 w-24 shrink-0 rounded-lg object-cover ring-1 ring-line sm:h-28 sm:w-28"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-paper text-2xl ring-1 ring-line",
				children: "📦"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					product.brand ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-medium text-mute",
						children: product.brand
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold leading-snug text-ink sm:text-base",
						children: label || product.name
					}),
					product.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 line-clamp-2 text-xs text-mute",
						children: product.description
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg font-bold text-claret",
							children: money(product.priceCents, product.currency)
						}), hasOffer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-mute line-through",
							children: money(product.compareAtCents, product.currency)
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[10px] text-mute",
						children: "Price and stock refreshed from the connected merchant."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy || !product.productUrl,
						className: "mt-3 inline-flex items-center gap-1 rounded-full bg-claret px-4 py-1.5 text-xs font-semibold text-paper disabled:opacity-50",
						onClick: () => {
							setBusy(true);
							trackProductClickFn({ data: {
								productId: product.id,
								articleId,
								linkId
							} }).then((r) => {
								const url = r.url || product.productUrl;
								if (url) window.open(url, "_blank", "noopener,noreferrer");
							}).catch(() => {
								if (product.productUrl) window.open(product.productUrl, "_blank", "noopener,noreferrer");
							}).finally(() => setBusy(false));
						},
						children: "View product ↗"
					})
				]
			})]
		})]
	});
}
/** Renders all approved product links for an article (typically at end or inline). */
function ArticleProductCards(props) {
	if (!props.links?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-bold uppercase tracking-wide text-mute",
			children: "Related products"
		}), props.links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleProductCard, {
			product: l.product,
			articleId: props.articleId,
			linkId: l.id,
			label: l.label
		}, l.id))]
	});
}
//#endregion
//#region src/components/paid-view-tracker.tsx
/**
* Tracks dwell time and reports a paid view once rules are met.
*/
function PaidViewTracker({ articleId, minSeconds = 15 }) {
	const [status, setStatus] = (0, import_react.useState)("");
	const sent = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const start = Date.now();
		const visitorKey = typeof localStorage !== "undefined" ? localStorage.getItem("ll-vid") || (() => {
			const id = crypto.randomUUID();
			localStorage.setItem("ll-vid", id);
			return id;
		})() : crypto.randomUUID();
		let adblockDetected = false;
		const bait = document.createElement("div");
		bait.className = "adsbox adsbygoogle ad-banner";
		bait.style.cssText = "height:1px;width:1px;position:absolute;left:-9999px;";
		document.body.appendChild(bait);
		const timer = window.setInterval(() => {
			const dwell = Math.floor((Date.now() - start) / 1e3);
			if (dwell < minSeconds || sent.current) return;
			adblockDetected = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
			sent.current = true;
			window.clearInterval(timer);
			bait.remove();
			paidViewFn({ data: {
				articleId,
				visitorKey,
				dwellSeconds: dwell,
				jsEnabled: true,
				cookiesEnabled: navigator.cookieEnabled,
				adblockDetected,
				country: void 0
			} }).then((res) => {
				if (res.ok) setStatus("View counted");
				else setStatus(res.message || "");
			});
		}, 2e3);
		return () => {
			window.clearInterval(timer);
			try {
				bait.remove();
			} catch {}
		};
	}, [articleId, minSeconds]);
	if (!status) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "sr-only",
		"aria-live": "polite",
		children: status
	});
}
//#endregion
//#region src/components/opera-engagement-bar.tsx
/**
* Opera News–style engagement row: Comment · React · Share
*/
function OperaEngagementBar({ commentsCount, likesCount, dislikesCount, sharesCount, liked, onLike, onDislike, onShareFacebook, onShareX, onShareCopy }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-y border-slate-200 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 text-center text-sm font-semibold text-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "#comments",
						className: "rounded-lg py-2 hover:bg-slate-50 no-underline text-inherit",
						children: "Comment"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg py-2",
						children: "React"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg py-2",
						children: "Share"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 grid grid-cols-3 gap-2 items-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "#comments",
							className: "inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 no-underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": true,
								children: "✎"
							}), " Type you…"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onLike,
							className: "inline-flex h-11 w-11 items-center justify-center rounded-full text-lg " + (liked ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-700"),
							"aria-label": "Like",
							children: "👍"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onDislike,
							className: "inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-700",
							"aria-label": "Dislike",
							children: "👎"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onShareFacebook,
								className: "inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1877f2] text-sm font-bold text-white",
								"aria-label": "Share on Facebook",
								children: "f"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onShareX,
								className: "inline-flex h-11 w-11 items-center justify-center rounded-full bg-black text-sm font-bold text-white",
								"aria-label": "Share on X",
								children: "𝕏"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onShareCopy,
								className: "inline-flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 text-sm font-bold text-white",
								"aria-label": "Copy link",
								children: "🔗"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 flex flex-wrap justify-between gap-2 px-1 text-xs text-slate-500",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [commentsCount, " Comments"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						likesCount,
						" · ",
						dislikesCount ?? 0
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						sharesCount,
						" share",
						sharesCount === 1 ? "" : "s"
					] })
				]
			})
		]
	});
}
function OperaReadNext({ items }) {
	if (!items?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto mt-10 max-w-3xl px-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-4 text-lg font-bold text-slate-900",
			children: "Read Next"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-4",
			children: items.slice(0, 8).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: s.slug },
				className: "flex gap-3 no-underline",
				children: [s.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: s.image,
					alt: "",
					className: "h-16 w-16 shrink-0 rounded-lg object-cover",
					loading: "lazy"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 w-16 shrink-0 rounded-lg bg-slate-100" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] font-bold leading-snug text-slate-900 line-clamp-2",
						children: s.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 flex flex-wrap gap-3 text-xs text-slate-500",
						children: [
							s.author ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.author }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["💬 ", s.comments ?? 0] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["👍 ", s.likes ?? 0] })
						]
					})]
				})]
			}) }, s.slug))
		})]
	});
}
//#endregion
//#region src/components/article-recommendations.tsx
/** Contextual blocks at end of articles — courses, jobs, classifieds, newsletter, etc. */
function ArticleRecommendations({ tags, category }) {
	const [blocks, setBlocks] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		getArticleRecommendationsFn({ data: {
			tags,
			category
		} }).then((r) => setBlocks(r.blocks || [])).catch(() => setBlocks([]));
	}, [tags, category]);
	if (!blocks.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "mt-10 space-y-6 border-t border-line pt-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-serif text-xl text-claret",
			children: "Continue exploring"
		}), blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold text-ink",
				children: b.title
			}),
			b.featureKey === "newsletter" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/newsletter",
				className: "mt-2 inline-block rounded-lg border border-claret/30 bg-claret/5 px-4 py-2 text-sm text-claret",
				children: "Get the digest →"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 space-y-2",
				children: (b.items || []).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: b.featureKey === "courses" && item.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/courses/$slug",
					params: { slug: item.slug },
					className: "text-sm text-claret hover:underline",
					children: [item.title, item.price_cents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-mute",
						children: [" · KSh ", (item.price_cents / 100).toLocaleString()]
					}) : null]
				}) : b.featureKey === "classifieds" && item.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/classifieds/$slug",
					params: { slug: item.slug },
					className: "text-sm text-claret hover:underline",
					children: item.title
				}) : b.featureKey === "directory" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm",
					children: [
						item.name,
						" ",
						item.city ? `· ${item.city}` : ""
					]
				}) : b.featureKey === "jobs" && item.slug ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/jobs/$slug",
					params: { slug: item.slug },
					className: "text-sm text-claret hover:underline",
					children: item.title
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm",
					children: item.title || item.name
				}) }, item.id || item.slug))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/how-it-works/$key",
				params: { key: b.featureKey },
				className: "mt-1 inline-block text-xs text-mute underline",
				children: "How this works"
			})
		] }, i))]
	});
}
//#endregion
//#region src/components/recipe-block.tsx
/**
* Enticing, "yummy" recipe card for story pages — times, servings, ingredients & method.
*/
function RecipeBlock({ recipe }) {
	if (!recipe) return null;
	const total = recipe.totalTimeMin || recipe.prepTimeMin + recipe.cookTimeMin;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-10 overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-amber-50/80 via-white to-orange-50/40 shadow-lg shadow-amber-900/5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative border-b border-amber-200/70 bg-gradient-to-r from-amber-700 via-orange-600 to-rose-700 px-5 py-5 text-white sm:px-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.25),transparent_55%)]" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "relative text-[11px] font-bold uppercase tracking-[0.22em] text-amber-100",
						children: "Kitchen · Recipe card"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "relative mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl",
						children: "Cook this dish"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mt-4 flex flex-wrap gap-2",
						children: [
							recipe.prepTimeMin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Prep",
								value: `${recipe.prepTimeMin} min`
							}) : null,
							recipe.cookTimeMin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Cook",
								value: `${recipe.cookTimeMin} min`
							}) : null,
							total ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Total",
								value: `${total} min`
							}) : null,
							recipe.servings ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Serves",
								value: String(recipe.servings)
							}) : null,
							recipe.difficulty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Level",
								value: recipe.difficulty
							}) : null,
							recipe.cuisine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Cuisine",
								value: recipe.cuisine
							}) : null,
							recipe.course ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Course",
								value: recipe.course
							}) : null,
							recipe.calories ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatPill, {
								label: "Cal",
								value: `~${recipe.calories}`
							}) : null
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-0 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-amber-100 p-5 sm:border-b-0 sm:border-r sm:p-7",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "flex items-center gap-2 font-serif text-xl font-bold text-amber-950",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-amber-600",
							children: "◈"
						}), " Ingredients"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-2.5",
						children: recipe.ingredients.filter(Boolean).map((ing, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3 text-sm leading-snug text-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-amber-500 to-orange-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ing })]
						}, i))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 sm:p-7",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "flex items-center gap-2 font-serif text-xl font-bold text-amber-950",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-orange-600",
							children: "◆"
						}), " Method"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-4 space-y-4",
						children: recipe.steps.filter(Boolean).map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3 text-sm leading-relaxed text-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-orange-700 text-xs font-bold text-white shadow-sm",
								children: i + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pt-0.5",
								children: step
							})]
						}, i))
					})]
				})]
			}),
			recipe.tips ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-amber-100 bg-amber-50/50 px-5 py-4 text-sm text-amber-950 sm:px-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-amber-800",
						children: "Chef tip:"
					}),
					" ",
					recipe.tips
				]
			}) : null,
			recipe.nutritionNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-amber-100 px-5 py-3 text-xs text-slate-500 sm:px-7",
				children: recipe.nutritionNote
			}) : null
		]
	});
}
function StatPill({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur capitalize",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-amber-100/80 font-medium normal-case",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: value })]
	});
}
//#endregion
//#region src/components/adblock-guard.tsx
function AdblockGuard({ enabled, message }) {
	const [blocked, setBlocked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		const bait = document.createElement("div");
		bait.className = "adsbox ad-banner adsbygoogle";
		bait.style.cssText = "height:1px;width:1px;position:absolute;left:-9999px;";
		document.body.appendChild(bait);
		requestAnimationFrame(() => {
			const hidden = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
			setBlocked(hidden);
			bait.remove();
		});
	}, [enabled]);
	if (!enabled || !blocked) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border border-claret bg-card px-4 py-3 text-center text-sm text-claret",
		children: message || "Please disable your ad blocker to support our writers."
	});
}
//#endregion
//#region src/components/ad-disclosure.tsx
function SponsoredDisclosure({ label = "Sponsored", detail = "This content is paid for by an advertiser. LedgerlinePress reviews it before publication." }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "my-4 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-sm text-amber-950",
		role: "note",
		"aria-label": "Advertising disclosure",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-bold uppercase tracking-wider",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm leading-relaxed",
			children: detail
		})]
	});
}
//#endregion
//#region src/routes/story/$slug.tsx?tsr-split=component
function StoryRoute() {
	const data = Route.useLoaderData() || {
		chrome: null,
		story: null
	};
	const trackedSlug = data?.story?.slug;
	(0, import_react.useEffect)(() => {
		if (!trackedSlug) return;
		let host = "";
		try {
			host = new URL(document.referrer).hostname;
		} catch {}
		const source = new URLSearchParams(window.location.search).get("utm_source") || (host === window.location.hostname ? "internal" : host.replace(/^www\./, "")) || "direct";
		recordReferralFn({ data: {
			slug: trackedSlug,
			source
		} });
		const t = setTimeout(() => void recordReferralFn({ data: {
			slug: trackedSlug,
			source,
			engaged: true
		} }), 3e4);
		return () => clearTimeout(t);
	}, [trackedSlug]);
	if (!data?.story) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome: data?.chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Story not found"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-mute",
				children: "This story may have been unpublished, moved, or the link is incorrect."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-4 inline-block font-semibold text-claret",
				children: "Back to the front page"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryView, {
		data,
		story: data.story,
		related: data.related || []
	});
}
function StoryView({ data, story, related = [] }) {
	const { user, isPending } = useCurrentUserState();
	const [liked, setLiked] = (0, import_react.useState)(false);
	const [likeCount, setLikeCount] = (0, import_react.useState)(story.likes);
	const [productLinks, setProductLinks] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!story?.id) return;
		listArticleProductLinksFn({ data: {
			articleId: story.id,
			publicOnly: true
		} }).then((r) => setProductLinks(r.links || [])).catch(() => null);
	}, [story?.id]);
	const [shareCount, setShareCount] = (0, import_react.useState)(story.shares);
	const referralUrl = useShareUrl(story.canonical || (typeof window !== "undefined" ? window.location.origin : "") + `/story/${story.slug}`);
	const [comments, setComments] = (0, import_react.useState)(story.commentList);
	const [body, setBody] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	useAdsense(data.chrome.adsenseClient, data.chrome.adsEnabled && story.monetized);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (user) authedViewFn({ data: story.slug });
		else anonViewFn({ data: story.slug });
	}, [
		isPending,
		user?.id,
		story.slug
	]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		myLikeFn({ data: story.slug }).then(setLiked).catch(() => setLiked(false));
	}, [user?.id, story.slug]);
	const displayBody = Boolean(story.premiumLocked && story.isPremium) ? story.body.split(/\n\n+/).slice(0, 2).join("\n\n") + "\n\n**This is a premium story. Subscribe to read the full article.**" : story.body;
	const bodyHtml = renderMarkdown(displayBody);
	const toc = buildToc(story.body);
	const faqJson = buildFaqSchema(story.body, story.canonical || "");
	const tops = comments.filter((c) => !c.parentId);
	story.canonical;
	story.canonical || `${story.slug}`;
	async function onShare(channel) {
		const shareUrl = referralUrl;
		setShareCount((n) => n + 1);
		if (user) try {
			if ((await shareFn({ data: story.slug }))?.ok) tryClaimReaderAction(story.id, "share");
		} catch {}
		if (channel === "copy") {
			try {
				await navigator.clipboard.writeText(shareUrl);
				setNote("Link copied.");
			} catch {
				setNote(shareUrl);
			}
			return;
		}
		const targets = {
			x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(story.title)}`,
			whatsapp: `https://wa.me/?text=${encodeURIComponent(`${story.title} ${shareUrl}`)}`,
			facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
		};
		if (targets[channel]) window.open(targets[channel], "_blank", "noopener,noreferrer");
	}
	const relatedList = Array.isArray(related) ? related : [];
	const leftRelated = relatedList.slice(0, 5);
	const rightRelated = relatedList.slice(5, 12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome: data.chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: story.jsonLd }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackStoryView, {
				slug: story?.slug || Route.useParams().slug,
				title: story?.title,
				ownerId: story?.authorId
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-3 py-5 sm:px-4 sm:py-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 lg:grid-cols-12 lg:gap-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: "hidden lg:col-span-3 lg:block",
							"aria-label": "Related reading",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sticky top-20 space-y-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-bold uppercase tracking-wider text-claret",
												children: "In this section"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "mt-1 font-serif text-lg text-ink",
												children: categoryLabel(story.category)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/section/$category",
												params: { category: story.category || "news" },
												className: "mt-2 inline-block text-xs font-semibold text-claret",
												children: [
													"More in ",
													categoryLabel(story.category),
													" →"
												]
											})
										]
									}),
									leftRelated.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold uppercase tracking-wider text-mute",
											children: "Also read"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "mt-3 space-y-3",
											children: leftRelated.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/story/$slug",
												params: { slug: item.slug },
												className: "block text-sm font-semibold leading-snug text-ink hover:text-claret",
												children: item.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[11px] text-mute",
												children: item.authorName || item.author_name || "Desk"
											})] }, item.id || item.slug))
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "rounded-2xl border border-dashed border-line bg-paper/40 p-4 text-xs text-mute",
										children: "More stories from the desk will appear here as you publish."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold uppercase tracking-wider text-mute",
											children: "Explore"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "mt-2 space-y-2 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/discover",
													className: "font-medium text-ink hover:text-claret",
													children: "Discover feed"
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/headlines",
													className: "font-medium text-ink hover:text-claret",
													children: "All headlines"
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/jobs",
													className: "font-medium text-ink hover:text-claret",
													children: "CareerBridge jobs"
												}) }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/entertainment",
													className: "font-medium text-ink hover:text-claret",
													children: "Entertainment"
												}) })
											]
										})]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 lg:col-span-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "w-full",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-rose-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700 ring-1 ring-rose-100",
											children: categoryLabel(story.category)
										}), story.minutes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-600",
											children: [story.minutes, " min read"]
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "mt-4 font-serif text-[2.1rem] font-bold leading-[1.12] tracking-tight text-neutral-950 sm:text-5xl",
										children: story.title
									}),
									story.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 border-l-4 border-rose-500 pl-4 font-serif text-lg italic leading-relaxed text-neutral-600 sm:text-xl",
										children: story.dek
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4",
										children: [story.isSponsored || story.sponsored ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SponsoredDisclosure, {}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
											author: story.authorName || story.authorHandle,
											handle: story.authorHandle,
											minutes: story.minutes,
											date: story.publishedOn,
											avatarUrl: story.authorAvatar || story.avatarUrl || ""
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OperaEngagementBar, {
										commentsCount: story.comments || 0,
										likesCount: likeCount,
										sharesCount: shareCount,
										liked,
										onLike: () => {
											const nextLiked = !liked;
											setLiked(nextLiked);
											setLikeCount((n) => n + (nextLiked ? 1 : -1));
											if (!user) {
												setError("Liked on this device. Sign in to save your like.");
												return;
											}
											toggleLikeFn({ data: story.slug }).then((res) => {
												if (!res?.ok) {
													setError(res?.error || "Could not save like.");
													setLiked(!nextLiked);
													setLikeCount((n) => n + (nextLiked ? -1 : 1));
													return;
												}
												setLiked(res.liked);
												if (res.liked) tryClaimReaderAction(story.id, "like");
											}).catch(() => {
												setError("Network issue — like kept on this device.");
											});
										},
										onShareFacebook: () => void onShare("facebook"),
										onShareX: () => void onShare("x"),
										onShareCopy: () => void onShare("copy")
									}),
									story.monetized ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "my-8",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContextualStoryAd, {
											category: story.category,
											title: story.title,
											body: story.body || story.dek || "",
											fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlot, {
												enabled: data.chrome.adsEnabled,
												client: data.chrome.adsenseClient,
												slot: data.chrome.adSlotStory
											})
										})
									}) : null,
									story.postFormat === "recipe" && story.recipe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeBlock, { recipe: story.recipe }) : null,
									(() => {
										const photosRaw = story.photos;
										const photos = Array.isArray(photosRaw) ? photosRaw.map((p) => typeof p === "string" ? p : p?.url || p?.src || "").filter(Boolean) : typeof photosRaw === "string" ? (() => {
											try {
												const j = JSON.parse(photosRaw);
												return Array.isArray(j) ? j : [];
											} catch {
												return photosRaw ? [photosRaw] : [];
											}
										})() : [];
										const hero = story.heroUrl || story.imageUrl || story.coverImage || story.featuredImage || story.shareImage || photos[0] || "";
										if (!hero) return null;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 overflow-hidden rounded-2xl border border-line bg-paper",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: hero,
												alt: "",
												className: "max-h-[480px] w-full object-cover",
												loading: "eager"
											}), photos.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-2 gap-1 p-1 sm:grid-cols-3",
												children: photos.slice(1, 7).map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src,
													alt: "",
													className: "h-28 w-full object-cover sm:h-32",
													loading: "lazy"
												}, i))
											}) : null]
										});
									})(),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "story-body mt-8 space-y-5",
										children: [
											toc.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
												className: "mb-6 rounded border border-line p-4 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold",
													children: "Table of contents"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-2 space-y-1",
													children: toc.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
														className: t.level === 3 ? "pl-3" : "",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
															href: `#${t.id}`,
															className: "text-claret hover:underline",
															children: t.text
														})
													}, t.id))
												})]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InArticleBody, {
												html: bodyHtml,
												monetized: Boolean(story.monetized)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleTipJar, {
												articleId: story.id,
												authorId: story.authorId || story.author_id || "",
												authorName: story.authorName || story.authorHandle
											}),
											story.sources?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
												className: "story-sources mt-10 border-t border-line pt-4 text-sm text-mute",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold text-ink",
													children: "Sources"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-2 list-disc space-y-1 pl-5",
													children: story.sources.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: s.url,
														className: "text-claret hover:underline",
														target: "_blank",
														rel: "noopener noreferrer",
														children: s.label || s.url
													}) : s.label }, i))
												})]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaidViewTracker, { articleId: story.id }),
											productLinks.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleProductCards, {
												articleId: story.id,
												links: productLinks.map((l) => ({
													id: l.id,
													label: l.label,
													product: l.product
												}))
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-6",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mb-2 text-xs font-semibold tracking-widest text-mute uppercase",
														children: "Share"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportInaccuracy, {
														articleId: story.id,
														title: story.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
														url: referralUrl,
														title: story.title,
														description: story.shareDescription || story.seoDescription || story.dek || "",
														image: story.shareImage || story.heroUrl || story.photos && story.photos[0] || ""
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-4",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "mb-2 text-xs font-semibold tracking-widest text-mute uppercase",
															children: "React"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactionBar, { articleId: story.id })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelfServeRail, {
												slot: "rail",
												targetRef: story?.id || ""
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleEngagementShell, {
												category: story?.category,
												articleId: story?.id
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorialContinuum, { articleId: story.id }),
											Array.isArray(related) && related.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
												className: "mt-10 border-t border-neutral-200 pt-8",
												"aria-label": "You may like",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mb-4 flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1 rounded-full bg-[#b80000]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
														className: "font-serif text-xl font-bold text-[#0a0a0a] sm:text-2xl",
														children: "You may like"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "divide-y divide-neutral-100 border-t border-neutral-100",
													children: related.slice(0, 6).map((item) => {
														const img = item.imageUrl || item.image_url || Array.isArray(item.photos) && item.photos[0] || "";
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
															to: "/story/$slug",
															params: { slug: item.slug },
															className: "flex items-start gap-3 py-3.5 transition hover:bg-neutral-50",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "min-w-0 flex-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-[15px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2",
																	children: item.title
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "mt-1 text-xs text-neutral-500",
																	children: [item.authorName || item.author_name || "Desk", item.publishedOn ? ` · ${item.publishedOn}` : ""]
																})]
															}), img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "h-16 w-24 shrink-0 overflow-hidden rounded bg-neutral-100 sm:h-[72px] sm:w-28",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																	src: String(img),
																	alt: "",
																	className: "h-full w-full object-cover",
																	loading: "lazy"
																})
															}) : null]
														}) }, item.id || item.slug);
													})
												})]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleRecommendations, {
												tags: story.tags || "",
												category: story.category || ""
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {
												placement: "story_after",
												kind: "article",
												category: story.category || "",
												tags: Array.isArray(story.tagsList) ? story.tagsList : void 0,
												title: story.title,
												excludeIds: [story.id, story.slug],
												heading: "Jobs, memes & more for you"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdblockGuard, {
												enabled: true,
												message: "Please disable your ad blocker to support our writers."
											}),
											faqJson ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
												type: "application/ld+json",
												dangerouslySetInnerHTML: { __html: faqJson }
											}) : null
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								id: "comments",
								className: "mt-12 border-t border-ink pt-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-serif text-3xl",
										children: "Comments"
									}),
									error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm font-semibold text-claret",
										children: error
									}) : null,
									note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm font-semibold",
										children: note
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-4 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/login",
												className: "font-semibold text-claret",
												children: "Sign in"
											}),
											" ",
											"to comment. Comments from other readers pay the writer. Your own do not."
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										className: "mt-4 space-y-3",
										onSubmit: (event) => {
											event.preventDefault();
											setError("");
											commentFn({ data: {
												slug: story.slug,
												body
											} }).then((res) => {
												if (!res?.ok) {
													setError(res?.error || "Could not post comment.");
													return;
												}
												const mine = {
													id: `local-${Date.now()}`,
													body,
													parentId: "",
													authorName: user?.displayName ?? "You",
													authorHandle: "",
													createdOn: "Just now",
													status: "visible"
												};
												setComments((list) => [...list, mine]);
												setBody("");
												setNote("Comment posted.");
											}).catch(() => {
												const mine = {
													id: `local-${Date.now()}`,
													body,
													parentId: "",
													authorName: user?.displayName ?? "You",
													authorHandle: "",
													createdOn: "Just now",
													status: "visible"
												};
												setComments((list) => [...list, mine]);
												setBody("");
												setNote("Comment saved on this device. It will sync when the server is available.");
											});
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "sr-only",
												htmlFor: "comment-body",
												children: "Comment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												id: "comment-body",
												value: body,
												onChange: (event) => setBody(event.target.value),
												className: areaClass,
												placeholder: "A comment other readers can stand behind."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: btnClass,
												children: "Post comment"
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "mt-8 space-y-6",
										children: [
											tops.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "text-sm text-mute",
												children: "No comments yet."
											}) : null,
											tops.map((comment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "border-t border-line pt-4",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comment, { comment }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-3 space-y-3 border-l border-line pl-4",
													children: comments.filter((reply) => reply.parentId === comment.id).map((reply) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comment, { comment: reply }) }, reply.id))
												})]
											}, comment.id)),
											"        "
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: "lg:col-span-3",
							"aria-label": "More stories",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sticky top-20 space-y-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold uppercase tracking-wider text-mute",
											children: "Top picks"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "mt-3 divide-y divide-line",
											children: [(rightRelated.length ? rightRelated : relatedList.slice(0, 6)).map((item) => {
												const img = item.imageUrl || item.image_url || Array.isArray(item.photos) && item.photos[0] || "";
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
													className: "py-3 first:pt-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
														to: "/story/$slug",
														params: { slug: item.slug },
														className: "flex gap-2 no-underline",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "min-w-0 flex-1",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[13px] font-semibold leading-snug text-ink line-clamp-3 hover:text-claret",
																children: item.title
															})
														}), img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
															src: String(img),
															alt: "",
															className: "h-14 w-16 shrink-0 rounded object-cover",
															loading: "lazy"
														}) : null]
													})
												}, item.id || item.slug);
											}), !relatedList.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "py-4 text-xs text-mute",
												children: "Related stories will show here."
											}) : null]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-4 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-bold uppercase tracking-wider text-teal-800",
												children: "Opportunities"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm font-semibold text-ink",
												children: "Hiring on CareerBridge"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs text-mute",
												children: "Browse roles matched to your skills."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/jobs",
												className: "mt-3 inline-block text-xs font-bold text-teal-800",
												children: "View jobs →"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-fuchsia-100 bg-fuchsia-50/50 p-4 shadow-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-bold uppercase tracking-wider text-fuchsia-900",
												children: "Fun"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm font-semibold text-ink",
												children: "Memes & entertainment"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/entertainment",
												className: "mt-2 inline-block text-xs font-bold text-fuchsia-900",
												children: "Open Fun →"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-line bg-card p-4 text-center shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-mute",
											children: "Share this story"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex justify-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "rounded-full bg-[#1877f2] px-3 py-1.5 text-xs font-bold text-white",
													onClick: () => share("facebook"),
													children: "f"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "rounded-full bg-black px-3 py-1.5 text-xs font-bold text-white",
													onClick: () => share("x"),
													children: "𝕏"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "rounded-full bg-[#25d366] px-3 py-1.5 text-xs font-bold text-white",
													onClick: () => share("whatsapp"),
													children: "W"
												})
											]
										})]
									})
								]
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 border-t border-line pt-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OperaReadNext, { items: (related || []).map((r) => ({
						slug: r.slug,
						title: r.title,
						image: r.coverUrl || r.cover_url || r.imageUrl || r.image,
						author: r.authorName || r.author || r.handle,
						comments: r.comments || r.commentCount || 0,
						likes: r.likes || r.likeCount || 0
					})) })
				})]
			})
		]
	});
}
function Comment({ comment }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm font-semibold",
		children: [comment.authorHandle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/writer/$handle",
			params: { handle: comment.authorHandle },
			children: comment.authorName
		}) : comment.authorName, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ml-2 font-normal text-mute",
			children: comment.createdOn
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 whitespace-pre-wrap text-ink",
		children: comment.body
	})] });
}
function ReportInaccuracy({ articleId, title }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [kind, setKind] = (0, import_react.useState)("inaccuracy");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const { submitReportFn } = await import("./api-functions-CBM3cqiq.js").then((n) => n.r);
			const res = await submitReportFn({ data: {
				targetType: "article",
				targetId: articleId,
				reason: kind,
				detail: [
					name,
					email,
					detail
				].filter(Boolean).join(" | ")
			} });
			setMsg(typeof res === "string" ? res : "Report received.");
			setDetail("");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Could not send report.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10 border-t border-line pt-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "text-sm font-semibold text-claret underline-offset-2 hover:underline",
			onClick: () => setOpen((v) => !v),
			children: open ? "Hide report form" : "Report an inaccuracy or copyright issue"
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-4 space-y-3",
			onSubmit: (e) => void submit(e),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: ["About: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-ink",
						children: title
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-mute",
						children: "Type"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "mt-1 w-full border border-line bg-card px-3 py-2",
						value: kind,
						onChange: (e) => setKind(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "inaccuracy",
								children: "Factual inaccuracy"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "plagiarism",
								children: "Plagiarism"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "copyright",
								children: "Copyright infringement"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "harassment",
								children: "Harassment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "spam",
								children: "Spam"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-mute",
						children: "Your name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-1 w-full border border-line bg-card px-3 py-2",
						value: name,
						onChange: (e) => setName(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-mute",
						children: "Email"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						className: "mt-1 w-full border border-line bg-card px-3 py-2",
						value: email,
						onChange: (e) => setEmail(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-mute",
						children: "Details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none mt-1",
						rows: 4,
						value: detail,
						onChange: (e) => setDetail(e.target.value),
						required: true,
						placeholder: "Quote the passage and explain the issue."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
					disabled: busy,
					children: "Submit report"
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-green-800",
					children: msg
				}) : null,
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-claret",
					children: err
				}) : null
			]
		})]
	});
}
function ContextualStoryAd({ category, title, body, fallback }) {
	const [placement, setPlacement] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const p = await contextualAdForArticleFn({ data: {
					category: category || "",
					title,
					body: body.slice(0, 4e3)
				} });
				setPlacement(p);
			} catch {
				setPlacement(null);
			}
		})();
	}, [
		category,
		title,
		body
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
		placement: "story",
		slotIndex: 0,
		className: "my-2"
	});
}
function InArticleBody({ html, monetized }) {
	const parts = html.split(/(<\/p>)/i).reduce((acc, cur, i, arr) => {
		if (i % 2 === 0) {
			const block = cur + (arr[i + 1] || "");
			if (block.trim()) acc.push(block);
		}
		return acc;
	}, []);
	const every = 4;
	let adSlot = 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "story-body",
		children: parts.map((block, i) => {
			const showAd = monetized && (i + 1) % every === 0 && i < parts.length - 1 && i + 1 >= every;
			const slot = showAd ? adSlot++ : 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { dangerouslySetInnerHTML: { __html: block } }), showAd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "my-8 border-y border-line bg-card/60 py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
					placement: "story",
					slotIndex: slot,
					className: "px-1"
				})
			}) : null] }, i);
		})
	});
}
function TrackStoryView({ slug, title, ownerId }) {
	(0, import_react.useEffect)(() => {
		recordContentEngagementFn({ data: {
			contentType: "article",
			contentId: slug,
			contentTitle: title,
			ownerUserId: ownerId,
			eventType: "view"
		} }).catch(() => null);
	}, [
		slug,
		title,
		ownerId
	]);
	return null;
}
function EditorialContinuum({ articleId }) {
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!articleId) return;
		let cancelled = false;
		import("./api-functions-CBM3cqiq.js").then((n) => n.r).then(({ getRelatedByEditorialLabelsFn }) => getRelatedByEditorialLabelsFn({ data: {
			articleId,
			limit: 6
		} })).then((rows) => {
			if (!cancelled && Array.isArray(rows)) setItems(rows);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [articleId]);
	if (!items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-10 border-t border-neutral-200 pt-8",
		"aria-label": "Continue reading",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1 rounded-full bg-claret" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl font-bold text-ink",
				children: "Continue reading"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y divide-neutral-100",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: item.slug },
				className: "flex items-start gap-3 py-3.5 no-underline hover:bg-neutral-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] font-semibold leading-snug text-ink line-clamp-2",
						children: item.title
					}), item.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute line-clamp-2",
						children: item.dek
					}) : null]
				}), item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: item.imageUrl,
					alt: "",
					className: "h-16 w-24 shrink-0 rounded object-cover",
					loading: "lazy"
				}) : null]
			}) }, item.id || item.slug))
		})]
	});
}
/** Share the current story to a network in a new window (used by the story share buttons). */
function share(network) {
	if (typeof window === "undefined") return;
	const url = encodeURIComponent(window.location.href);
	const title = encodeURIComponent(document.title || "");
	const target = network === "facebook" ? `https://www.facebook.com/sharer/sharer.php?u=${url}` : network === "x" ? `https://twitter.com/intent/tweet?url=${url}&text=${title}` : `https://wa.me/?text=${title}%20${url}`;
	window.open(target, "_blank", "noopener,noreferrer");
}
//#endregion
export { StoryRoute as component };

//# sourceMappingURL=_slug-Ci1IpWa7.js.map