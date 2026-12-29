import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { en as submitCommunityReportFn } from "./api-functions-CFSt0ucL.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { t as PageAd } from "./page-ad-CHOT1_YA.js";
//#region src/routes/reporters.new.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewReporterPage() {
	const { user, isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "reporters_new",
				className: "mb-4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/reporters",
				className: "text-xs text-claret hover:underline",
				children: "← Community Reporter Network"
			}),
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-mute",
				children: "Checking your session…"
			}) : !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-claret",
						children: "Sign in to submit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Community reports require a community reporter account so we can verify contributors and pay approved work."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/reporter",
							search: { redirect: "/reporters/new" },
							className: btnClass + " bg-claret text-white",
							children: "Sign in"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register/reporter",
							className: btnClass,
							children: "Register as community reporter"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Authors, Hope, and Heartbridge use separate registration pages — not this one."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitForm, {})
		]
	}) });
}
function SubmitForm() {
	const nav = useNavigate();
	const fileRef = (0, import_react.useRef)(null);
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("local");
	const [locationName, setLocationName] = (0, import_react.useState)("");
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [consent, setConsent] = (0, import_react.useState)(false);
	const [consentNote, setConsentNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	async function onFiles(files) {
		if (!files?.length) return;
		const max = 6 - photos.length;
		const list = Array.from(files).slice(0, max);
		setUploading(true);
		const next = [...photos];
		try {
			for (const file of list) {
				if (!file.type.startsWith("image/")) continue;
				if (file.size > 6291456) {
					setMsg(`Skip ${file.name}: max 6 MB per photo.`);
					continue;
				}
				let url = "";
				try {
					const dataUrl = await new Promise((resolve, reject) => {
						const r = new FileReader();
						r.onload = () => resolve(String(r.result || ""));
						r.onerror = () => reject(/* @__PURE__ */ new Error("read failed"));
						r.readAsDataURL(file);
					});
					try {
						const { uploadImageFn } = await import("./api-functions-CFSt0ucL.js").then((n) => n.r);
						const result = await uploadImageFn({ data: {
							keepName: true,
							fileName: file.name,
							contentType: file.type,
							base64Data: dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl
						} });
						url = String(result?.url || result?.publicUrl || "");
					} catch {}
					if (!url) url = dataUrl;
					if (url) next.push(url);
				} catch {}
			}
			setPhotos(next.slice(0, 6));
		} finally {
			setUploading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-3 font-serif text-2xl text-claret",
			children: "Submit community update"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-mute",
			children: "Local news, photos, or verified community updates. LedgerlinePress reviews submissions. Obtain consent from people featured before you submit."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-6 space-y-3",
			onSubmit: async (e) => {
				e.preventDefault();
				setBusy(true);
				setMsg("");
				try {
					if (!consent) {
						setMsg("Confirm consent before submitting.");
						setBusy(false);
						return;
					}
					if (title.trim().length < 4) {
						setMsg("Add a clearer headline.");
						setBusy(false);
						return;
					}
					if (body.trim().length < 40) {
						setMsg("Write a fuller update (at least 40 characters).");
						setBusy(false);
						return;
					}
					const res = await submitCommunityReportFn({ data: {
						title: title.trim(),
						body: body.trim(),
						category,
						locationName: locationName.trim(),
						mediaUrls: photos,
						consentGiven: true,
						consentNote: consentNote.trim()
					} });
					setMsg(res?.message || "Submitted for review.");
					setTimeout(() => void nav({ to: "/reporters" }), 1500);
				} catch (err) {
					const m = err instanceof Error ? err.message : String(err || "");
					if (/unauth|sign in|login|session|Unauthorized/i.test(m)) setMsg("Please sign in again with your community reporter account, then submit.");
					else setMsg(m || "Could not submit. Check your connection and try again.");
				} finally {
					setBusy(false);
				}
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						required: true,
						maxLength: 200,
						placeholder: "What happened?"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Category", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass + " mt-1 w-full",
						value: category,
						onChange: (e) => setCategory(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "local",
								children: "Local news"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "counties",
								children: "Counties"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "education",
								children: "Education"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "health",
								children: "Health"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "environment",
								children: "Environment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "business",
								children: "Business"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "politics",
								children: "Politics"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Location", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: locationName,
						onChange: (e) => setLocationName(e.target.value),
						placeholder: "e.g. Kitui, Nairobi"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Your update", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " mt-1 min-h-40 w-full",
						value: body,
						onChange: (e) => setBody(e.target.value),
						required: true,
						minLength: 40,
						placeholder: "Describe what happened, who was involved, and when. Plain text is fine — no need for ** or ##."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Photos from your phone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-mute",
						children: "Open gallery or camera. Up to 6 images."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [photos.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative h-20 w-20 overflow-hidden rounded-lg border border-line",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src,
								alt: "",
								className: "h-full w-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "absolute right-0.5 top-0.5 rounded bg-ink/80 px-1 text-xs text-white",
								onClick: () => setPhotos(photos.filter((_, j) => j !== i)),
								children: "×"
							})]
						}, i)), photos.length < 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50 h-20 w-20 border-dashed text-xs",
							disabled: uploading,
							onClick: () => fileRef.current?.click(),
							children: uploading ? "…" : "📷 Add"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/*",
						multiple: true,
						className: "hidden",
						onChange: (e) => {
							onFiles(e.target.files);
							e.target.value = "";
						}
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-start gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: "mt-1",
						checked: consent,
						onChange: (e) => setConsent(e.target.checked),
						required: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I confirm I have the right to share this update and any photos, and people shown consented where required." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-semibold",
					children: ["Consent note (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: consentNote,
						onChange: (e) => setConsentNote(e.target.value),
						placeholder: "e.g. Verbal consent from ward admin"
					})]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm " + (msg.toLowerCase().includes("submitted") || msg.toLowerCase().includes("published") ? "text-green-700" : "text-red-700"),
					children: msg
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: btnClass + " w-full bg-claret text-white",
					disabled: busy || uploading,
					children: busy ? "Submitting…" : "Submit an update"
				})
			]
		})
	] });
}
//#endregion
export { NewReporterPage as component };

//# sourceMappingURL=reporters.new-tGN6wf8M.js.map