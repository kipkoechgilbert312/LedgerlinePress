import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as HouseAdSlot } from "./house-ad-CW8WKW3m.js";
import { a as quoteAdCampaignFn, n as createAdCampaignFn, t as adFreeTrialEligibilityFn } from "./self-serve-ads-function-C3Vtg7VC.js";
import { t as Route } from "./advertise-DN3bgQYy.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-nk2cvsP-.js";
import { t as ImageUploadField } from "./image-upload-field-BXY42NIj.js";
//#region src/routes/advertise.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function todayISO() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function plusDaysISO(n) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + n);
	return d.toISOString().slice(0, 10);
}
function AdvertisePage() {
	const { chrome, placements, terms } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [placementId, setPlacementId] = (0, import_react.useState)("");
	const [businessName, setBusinessName] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [linkUrl, setLinkUrl] = (0, import_react.useState)("");
	const [categorySlug, setCategorySlug] = (0, import_react.useState)("");
	const [startDate, setStartDate] = (0, import_react.useState)(todayISO());
	const [endDate, setEndDate] = (0, import_react.useState)(plusDaysISO(7));
	const [blink, setBlink] = (0, import_react.useState)(true);
	const [freeTrial, setFreeTrial] = (0, import_react.useState)(false);
	const [trialEligible, setTrialEligible] = (0, import_react.useState)(false);
	const [quote, setQuote] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [campaignId, setCampaignId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (placements?.length && !placementId) setPlacementId(placements[0].id);
	}, [placements, placementId]);
	(0, import_react.useEffect)(() => {
		if (!user) {
			setTrialEligible(false);
			return;
		}
		adFreeTrialEligibilityFn().then((r) => setTrialEligible(!!r?.eligible)).catch(() => setTrialEligible(false));
	}, [user?.id]);
	const selected = (0, import_react.useMemo)(() => placements?.find((p) => p.id === placementId), [placements, placementId]);
	(0, import_react.useEffect)(() => {
		if (!placementId || !startDate || !endDate) return;
		let cancelled = false;
		(async () => {
			try {
				const q = await quoteAdCampaignFn({ data: {
					placementId,
					startDate,
					endDate
				} });
				if (!cancelled) setQuote({
					days: q.days,
					amountCents: q.amountCents
				});
			} catch {
				if (!cancelled) setQuote(null);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		placementId,
		startDate,
		endDate
	]);
	async function submit(e) {
		e.preventDefault();
		if (!user) {
			setNote("Register or sign in first to create a campaign.");
			return;
		}
		setBusy(true);
		setNote("");
		try {
			const res = await createAdCampaignFn({ data: {
				placementId,
				businessName,
				title,
				body,
				imageUrl,
				linkUrl,
				categorySlug: selected?.placement_type === "category" ? categorySlug : "",
				startDate,
				endDate: freeTrial ? plusDaysISO(2) : endDate,
				blink,
				freeTrial: !!freeTrial && trialEligible
			} });
			setNote(res.message);
			setCampaignId(res.campaignId);
			setAmount(res.amountCents);
		} catch (err) {
			setNote(err?.message || "Could not create campaign.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative overflow-hidden bg-[#111827] text-white",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 opacity-30",
					style: {
						backgroundImage: "url(https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80)",
						backgroundSize: "cover",
						backgroundPosition: "center"
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-[#111827] via-[#111827]/90 to-[#111827]/50" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-6xl px-4 py-14 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-[0.2em] text-amber-300",
							children: "Advertise"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl",
							children: "Reach LedgerlinePress audiences"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-xl text-sm leading-relaxed text-slate-200",
							children: "Self-serve placements across homepage, categories, sponsored articles and more. Pick dates, pay securely, and track performance — terms and prices are managed by administrators."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#placements",
								className: "rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-ink no-underline",
								children: "View placements"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#book",
								className: "rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline",
								children: "Book a campaign"
							})]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-claret",
							children: "Self-serve ads"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-1 font-serif text-3xl text-ink",
							children: "Advertise on Ledgerline"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-2xl text-sm text-mute",
							children: "Businesses register, pick a placement, upload their advert, choose campaign dates, pay, and track performance from the dashboard — no manual negotiation required."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/advertise/dashboard",
						className: btnClass + " text-sm",
						children: "My campaigns →"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseAdSlot, {
					placement: "advertise",
					className: "mt-6"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "mt-8 grid gap-3 sm:grid-cols-2",
					children: [
						{
							t: "Sponsored article fees",
							d: "Native stories under Sponsored with your branding and shareable URL."
						},
						{
							t: "Homepage & category ads",
							d: "Premium homepage banner or targeted category-page placements."
						},
						{
							t: "Newsletter sponsorships",
							d: "Logo + CTA in the Ledgerline email newsletter."
						},
						{
							t: "Featured business",
							d: "Directory spotlight and homepage business announcement strip."
						}
					].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-sm text-ink",
							children: x.t
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-mute",
							children: x.d
						})]
					}, x.t))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8 rounded-2xl border border-line bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-lg text-ink",
							children: "More revenue products"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: "Boost visibility beyond display ads. Each product is labelled and time-boxed with clear expiry."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/newsletter/sponsor",
									className: "rounded-xl border border-line px-3 py-3 hover:border-claret/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-ink",
										children: "Newsletter sponsor"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-mute",
										children: "Logo + CTA in the email digest."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/jobs/boost",
									className: "rounded-xl border border-line px-3 py-3 hover:border-claret/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-ink",
										children: "Jobs boost"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-mute",
										children: "Premium placement on CareerBridge."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/classifieds",
									className: "rounded-xl border border-line px-3 py-3 hover:border-claret/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-ink",
										children: "Classifieds bump"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-mute",
										children: "Push a SokoHub listing to the top for 24h."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/leads",
									className: "rounded-xl border border-line px-3 py-3 hover:border-claret/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-ink",
										children: "Lead marketplace"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-mute",
										children: "Consent-based enquiries for providers."
									})]
								})
							]
						})
					]
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 rounded-lg border border-line bg-slate-50 px-4 py-3 text-sm text-slate-700",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-serif text-xl text-ink",
					children: "1. Choose a placement"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-3 sm:grid-cols-2",
					children: (placements || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setPlacementId(p.id),
						className: `rounded-xl border p-4 text-left transition ${placementId === p.id ? "border-claret bg-claret/5 ring-1 ring-claret/30" : "border-line bg-card hover:border-slate-300"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg",
										children: p.icon || "📢"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-sm",
										children: p.name
									}),
									p.premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900",
										children: "Premium"
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: p.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm font-serif text-claret",
								children: [
									"From KSh ",
									((p.base_price_cents || 0) / 100).toLocaleString(),
									p.price_per_day_cents ? ` + ${((p.price_per_day_cents || 0) / 100).toLocaleString()}/day` : ""
								]
							}),
							Array.isArray(p.features) && p.features.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-0.5 text-[11px] text-mute",
								children: p.features.slice(0, 3).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["• ", f] }, f))
							}) : null
						]
					}, p.id))
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "font-medium text-teal-800 underline",
							children: "Register or sign in"
						}),
						" ",
						"to upload an advert and book dates."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-8 space-y-4 rounded-xl border border-line bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-ink",
							children: "2. Upload your advert"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Business / campaign name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							required: true,
							value: businessName,
							onChange: (e) => setBusinessName(e.target.value),
							placeholder: "Acme Ltd"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Headline"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							required: true,
							value: title,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "Short, clear offer"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Body (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " mt-1 w-full",
							rows: 2,
							value: body,
							onChange: (e) => setBody(e.target.value),
							placeholder: "One or two lines under the headline"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUploadField, {
							label: "Advert image",
							value: imageUrl,
							onChange: setImageUrl
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Destination URL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							required: true,
							value: linkUrl,
							onChange: (e) => setLinkUrl(e.target.value),
							placeholder: "https://yoursite.com or /directory/acme"
						})] }),
						selected?.placement_type === "category" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-medium",
							children: "Category slug"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: categorySlug,
							onChange: (e) => setCategorySlug(e.target.value),
							placeholder: "business, tech, lifestyle…"
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: blink,
								onChange: (e) => setBlink(e.target.checked)
							}), "Eye-catching blink on image / title"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "pt-2 font-serif text-xl text-ink",
							children: "3. Campaign dates"
						}),
						user && trialEligible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-2 flex items-start gap-2 rounded-lg border border-claret/30 bg-claret/5 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1",
								checked: freeTrial,
								onChange: (e) => {
									const on = e.target.checked;
									setFreeTrial(on);
									if (on) {
										setStartDate(todayISO());
										setEndDate(plusDaysISO(2));
									}
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-ink",
								children: "Start with a free 3-day trial"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-mute",
								children: "One trial per account. Creative is reviewed before it goes live. Expires automatically after the trial window."
							})] })]
						}) : user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-mute",
							children: "Free trial already used on this account (or unavailable)."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Start"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: inputClass + " mt-1 w-full",
								required: true,
								value: startDate,
								onChange: (e) => setStartDate(e.target.value)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "End"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: inputClass + " mt-1 w-full",
								required: true,
								value: endDate,
								onChange: (e) => setEndDate(e.target.value)
							})] })]
						}),
						quote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: quote.days }),
								" day",
								quote.days === 1 ? "" : "s",
								" ·",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-claret",
									children: ["KSh ", (quote.amountCents / 100).toLocaleString()]
								}),
								selected ? ` · ${selected.name}` : ""
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy,
							children: busy ? "Submitting…" : quote && quote.amountCents > 0 ? "Submit & continue to payment" : "Submit for review"
						}),
						note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-green-800",
							children: note
						}) : null,
						amount > 0 && campaignId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-xl text-ink",
									children: "4. Pay"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-mute",
									children: "Complete payment to schedule the campaign for your selected dates."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
										featureKey: "ads",
										amountCents: amount,
										refId: campaignId,
										description: `Ledgerline ad · ${businessName || title}`
									})
								})
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-10" })
			]
		})]
	});
}
var SplitComponent = routeParent(AdvertisePage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=advertise-DuyXcGYt.js.map