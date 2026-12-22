import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { in as heartBridgeSettingsFn, tn as createHeartBridgeRequestFn } from "./api-functions--Y-h8BAz.js";
import { t as Route } from "./heartbridge.new-dwRUz8ok.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
import { t as MarkdownEditor } from "./markdown-editor-Df5nSCau.js";
//#region src/routes/heartbridge.new.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HeartBridgeNew() {
	const nav = useNavigate();
	const search = Route.useSearch();
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [kind, setKind] = (0, import_react.useState)(search.kind || "advice");
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [teaser, setTeaser] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("family");
	const [seeking, setSeeking] = (0, import_react.useState)("");
	const [isAnonymous, setIsAnonymous] = (0, import_react.useState)(false);
	const [isPaywalled, setIsPaywalled] = (0, import_react.useState)(false);
	const [unlockPrice, setUnlockPrice] = (0, import_react.useState)(50);
	const [isPremiumPost, setIsPremiumPost] = (0, import_react.useState)(false);
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [imageConsent, setImageConsent] = (0, import_react.useState)(false);
	const [successOutcome, setSuccessOutcome] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		heartBridgeSettingsFn().then(setSettings).catch(() => {});
	}, []);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const res = await createHeartBridgeRequestFn({ data: {
				kind,
				title,
				body,
				teaser: isPaywalled ? teaser : void 0,
				isPaywalled,
				unlockPriceCents: isPaywalled ? Math.round(unlockPrice * 100) : 0,
				category,
				seeking,
				isAnonymous,
				isPremiumPost,
				imageUrl: imageUrl || void 0,
				imageConsent,
				successOutcome: kind === "success" ? successOutcome : void 0
			} });
			setMsg(res.message);
			if (res.id) setTimeout(() => {
				nav({
					to: "/heartbridge/$id",
					params: { id: res.id }
				});
			}, 1200);
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not submit");
		} finally {
			setBusy(false);
		}
	}
	const premiumFee = settings?.premiumPostCents ? (settings.premiumPostCents / 100).toFixed(0) : "0";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/heartbridge",
				className: "text-xs text-claret hover:underline",
				children: "← Advice Corner"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-serif text-2xl text-claret",
				children: "Share your story"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Seek advice, request reconciliation, or share a success story. Free to post basic stories. Optional premium & paywalled posts supported."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Type"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 flex flex-wrap gap-2",
						children: [
							{
								id: "advice",
								label: "Seek advice"
							},
							{
								id: "reconciliation",
								label: "Reconciliation"
							},
							{
								id: "success",
								label: "Success story"
							}
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setKind(k.id),
							className: `rounded-full border px-3 py-1 text-xs ${kind === k.id ? "border-claret bg-claret/10 text-claret" : "border-line"}`,
							children: k.label
						}, k.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Title"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: "e.g. I want to reconcile with my sister",
						required: true,
						maxLength: 200
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Category"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: inputClass + " mt-1 w-full",
						value: category,
						onChange: (e) => setCategory(e.target.value),
						children: [
							"love",
							"marriage",
							"family",
							"friendship",
							"breakup",
							"other"
						].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c,
							children: c
						}, c))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Seeking (short label)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: seeking,
						onChange: (e) => setSeeking(e.target.value),
						placeholder: "e.g. Family reconciliation",
						maxLength: 120
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-semibold text-mute",
							children: "Your story"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownEditor, {
								value: body,
								onChange: setBody,
								photos: imageUrl ? [imageUrl] : [],
								onPhotosChange: (photos) => setImageUrl(photos[0] || ""),
								allowImageUrls: true,
								allowImageUploads: true,
								maxPhotos: 4
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[11px] text-mute",
							children: "Same editor tools as site writers. Profile photo shows by default — you can post anonymously below."
						})
					] }),
					kind === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Outcome (with permission)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " mt-1 w-full",
						rows: 3,
						value: successOutcome,
						onChange: (e) => setSuccessOutcome(e.target.value),
						placeholder: "What happened after? Keep it respectful and consented."
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line p-3 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: isAnonymous,
									onChange: (e) => setIsAnonymous(e.target.checked)
								}), "Post anonymously (hide my name and photo)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: isPaywalled,
									onChange: (e) => setIsPaywalled(e.target.checked)
								}), "Teaser + unlock (readers pay a small amount to read the full story)"]
							}),
							isPaywalled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pl-6 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " w-full",
									value: teaser,
									onChange: (e) => setTeaser(e.target.value),
									placeholder: "Public teaser that creates suspense (optional — we can auto-cut)",
									maxLength: 500
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs text-mute",
									children: ["Unlock price (KES)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 10,
										className: inputClass + " mt-1 w-32",
										value: unlockPrice,
										onChange: (e) => setUnlockPrice(Number(e.target.value) || 50)
									})]
								})]
							}) : null,
							settings?.premiumPostCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: isPremiumPost,
										onChange: (e) => setIsPremiumPost(e.target.checked)
									}),
									"Premium post (",
									premiumFee,
									" KES) — for real-name / sensitive stories with priority review"
								]
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-mute rounded-xl border border-line bg-sand/30 p-3",
						children: [
							"Only your ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "profile photo" }),
							" appears on the story card (half or full, as you set in verification settings). Image uploads in the post body are disabled unless LedgerlinePress enables them."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-mute",
						children: "No private numbers or addresses. No intimate images. No harassment. Stories may be reviewed by LedgerlinePress before publication."
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-teal-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: btnClass + " w-full bg-claret text-white",
						children: busy ? "Submitting…" : "Submit story"
					})
				]
			})
		]
	}) });
}
//#endregion
export { HeartBridgeNew as component };

//# sourceMappingURL=heartbridge.new-BXVsZHUF.js.map