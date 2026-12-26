import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as updateCompanyBrandingFn, i as purchaseBrandingPackFn, r as myEmployerBrandingFn, t as listBrandingPacksFn } from "./employer-branding-function-YBU-wZg6.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
//#region src/routes/employer/branding.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, currency = "KES") {
	return `${(cents / 100).toLocaleString()} ${currency}`;
}
function EmployerBrandingPage() {
	const { user, isPending } = useCurrentUserState();
	const [packs, setPacks] = (0, import_react.useState)([]);
	const [enabled, setEnabled] = (0, import_react.useState)(true);
	const [companies, setCompanies] = (0, import_react.useState)([]);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [companyId, setCompanyId] = (0, import_react.useState)("");
	const [logoUrl, setLogoUrl] = (0, import_react.useState)("");
	const [bannerUrl, setBannerUrl] = (0, import_react.useState)("");
	const [brandColor, setBrandColor] = (0, import_react.useState)("#7a1f2b");
	const [tagline, setTagline] = (0, import_react.useState)("");
	const [aboutShort, setAboutShort] = (0, import_react.useState)("");
	const [websiteUrl, setWebsiteUrl] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)("");
	async function refresh() {
		try {
			const [p, mine] = await Promise.all([listBrandingPacksFn(), myEmployerBrandingFn()]);
			setEnabled(p.enabled);
			setPacks(p.packs || []);
			setCompanies(mine.companies || []);
			setOrders(mine.orders || []);
			if (!companyId && mine.companies?.[0]) {
				const c = mine.companies[0];
				setCompanyId(c.id);
				setLogoUrl(c.logoUrl || "");
				setBannerUrl(c.bannerUrl || "");
				setBrandColor(c.brandColor || "#7a1f2b");
				setTagline(c.tagline || "");
				setAboutShort(c.aboutShort || "");
				setWebsiteUrl(c.websiteUrl || "");
			}
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Sign in as an employer");
		}
	}
	(0, import_react.useEffect)(() => {
		if (!user) return;
		refresh();
	}, [user]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-mute",
		children: "Checking session…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-xl font-semibold",
				children: "Employer branding"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Sign in to manage company branding packs and logo."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				search: { redirect: "/employer/branding" },
				className: "mt-4 inline-block text-claret underline",
				children: "Sign in"
			})
		]
	});
	if (err && !companies.length && !packs.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: err
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/employer/dashboard",
			className: "mt-4 inline-block text-claret underline",
			children: "Open employer dashboard"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/employer/dashboard",
				className: "text-sm text-claret",
				children: "← Employer dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Featured employer branding"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Stand out on the jobs board with logo, badge, banner, and priority placement. Choose a pack below — payments use your wallet balance."
			}),
			!enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm",
				children: "Branding packs are temporarily disabled by LedgerlinePress."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Your company branding"
				}), companies.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "No company yet. Create one when posting a job, then return here."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 space-y-2 rounded-xl border border-line bg-card p-4",
					onSubmit: (e) => {
						e.preventDefault();
						updateCompanyBrandingFn({ data: {
							companyId,
							logoUrl,
							bannerUrl,
							brandColor,
							tagline,
							aboutShort,
							websiteUrl
						} }).then(() => {
							setMsg("Branding saved.");
							refresh();
						}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Save failed"));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							value: companyId,
							onChange: (e) => {
								setCompanyId(e.target.value);
								const c = companies.find((x) => x.id === e.target.value);
								if (c) {
									setLogoUrl(c.logoUrl || "");
									setBannerUrl(c.bannerUrl || "");
									setBrandColor(c.brandColor || "#7a1f2b");
									setTagline(c.tagline || "");
									setAboutShort(c.aboutShort || "");
									setWebsiteUrl(c.websiteUrl || "");
								}
							},
							children: companies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.id,
								children: [c.name, c.isFeatured ? " · Featured" : ""]
							}, c.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Logo image URL",
							value: logoUrl,
							onChange: (e) => setLogoUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Banner image URL",
							value: bannerUrl,
							onChange: (e) => setBannerUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-28 rounded border border-line px-3 py-2 text-sm",
								placeholder: "#color",
								value: brandColor,
								onChange: (e) => setBrandColor(e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "flex-1 rounded border border-line px-3 py-2 text-sm",
								placeholder: "Tagline",
								value: tagline,
								onChange: (e) => setTagline(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							rows: 2,
							placeholder: "Short about (shown on spotlight)",
							value: aboutShort,
							onChange: (e) => setAboutShort(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded border border-line px-3 py-2 text-sm",
							placeholder: "Website URL",
							value: websiteUrl,
							onChange: (e) => setWebsiteUrl(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "rounded bg-ink px-4 py-2 text-sm font-semibold text-paper",
							children: "Save branding"
						}),
						companies.find((c) => c.id === companyId)?.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-emerald-800",
							children: [
								"Featured until",
								" ",
								String(companies.find((c) => c.id === companyId)?.featuredUntil || "").slice(0, 10)
							]
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Branding packs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: packs.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "flex flex-col rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-semibold",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 flex-1 text-sm text-mute",
								children: p.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-3 space-y-1 text-xs text-ink/80",
								children: [
									p.featuredBadge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Featured badge" }) : null,
									p.logoOnListings ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Logo on job cards" }) : null,
									p.jobsBoardBanner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Jobs board banner" }) : null,
									p.homepageSpotlight ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Homepage spotlight" }) : null,
									p.customColor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Brand color" }) : null,
									p.analytics ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "✓ Basic analytics" }) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										"✓ Up to ",
										p.maxFeaturedJobs,
										" boosted jobs"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										"✓ ",
										p.durationDays,
										" days"
									] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-lg font-semibold",
								children: money(p.priceCents, p.currency)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: !enabled || !!busy || !companyId,
								className: "mt-2 rounded-lg bg-claret py-2 text-sm font-semibold text-white disabled:opacity-50",
								onClick: () => {
									setBusy(p.id);
									setErr("");
									purchaseBrandingPackFn({ data: {
										packId: p.id,
										companyId,
										payMethod: "wallet"
									} }).then((r) => {
										setMsg(r.message);
										refresh();
									}).catch((ex) => setErr(ex instanceof Error ? ex.message : "Purchase failed")).finally(() => setBusy(""));
								},
								children: busy === p.id ? "Processing…" : "Buy with wallet"
							})
						]
					}, p.id))
				})]
			}),
			orders.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Orders"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: orders.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between border-b border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							o.packName,
							" · ",
							o.status
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-mute",
							children: [money(o.amountCents), o.endsAt ? ` · until ${String(o.endsAt).slice(0, 10)}` : ""]
						})]
					}, o.id))
				})]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-emerald-800",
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
export { EmployerBrandingPage as component };

//# sourceMappingURL=branding-DK2VSVJS.js.map