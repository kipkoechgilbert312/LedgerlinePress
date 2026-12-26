import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { Yt as createEntertainmentPostFn } from "./api-functions-BH0vJHAf.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AuthModalTrigger } from "./auth-modal-C9SyvEHT.js";
import { a as SessionLoading } from "./gates-C4f8XkqO.js";
import { n as PhoneMediaUpload } from "./entertainment-creator-studio-D7yFS8yy.js";
//#region src/routes/entertainment/create.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CreatePage() {
	const { user, isPending } = useCurrentUserState();
	const nav = useNavigate();
	const [title, setTitle] = (0, import_react.useState)("");
	const [caption, setCaption] = (0, import_react.useState)("");
	const [mediaUrl, setMediaUrl] = (0, import_react.useState)("");
	const [mediaType, setMediaType] = (0, import_react.useState)("image");
	const [category, setCategory] = (0, import_react.useState)("memes");
	const [hashtags, setHashtags] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("meme");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionLoading, { label: "Opening upload…" });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "Sign in to upload"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-[#7e8299]",
				children: "Entertainment account required."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
					mode: "login",
					kind: "entertainment",
					className: btnClass + " bg-[#7f1733] text-white",
					children: "Sign in"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
					mode: "register",
					kind: "entertainment",
					className: btnLine,
					children: "Register"
				})]
			})
		]
	});
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setError("");
		setMsg("");
		try {
			if (!mediaUrl && !caption.trim()) throw new Error("Add a photo/video from your phone or write a joke.");
			const res = await createEntertainmentPostFn({ data: {
				title,
				caption,
				mediaUrl,
				mediaType,
				category,
				hashtags,
				kind
			} });
			setMsg(res.message || "Posted.");
			if (res.id) window.setTimeout(() => {
				nav({ to: "/entertainment/dashboard" });
			}, 500);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Upload failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[100dvh] bg-[#f5f8fa] px-3 py-6 sm:px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/entertainment/dashboard",
					className: "text-sm font-semibold text-[#7f1733]",
					children: "← Creator Studio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 text-2xl font-semibold text-[#181c32]",
					children: "Upload content"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-[#7e8299]",
					children: "Photos and short videos from your phone only — no media URLs."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-4 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneMediaUpload, {
							value: mediaUrl,
							mediaType,
							onChange: (url, type) => {
								setMediaUrl(url);
								setMediaType(type);
							},
							disabled: busy
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Title",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								maxLength: 160
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Caption",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass,
								rows: 4,
								value: caption,
								onChange: (e) => setCaption(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Category",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: category,
								onChange: (e) => setCategory(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "memes",
										children: "Memes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "comedy-videos",
										children: "Comedy videos"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "funny-pictures",
										children: "Funny pictures"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "viral-videos",
										children: "Viral videos"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "jokes",
										children: "Jokes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "celebrity",
										children: "Celebrity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "african",
										children: "African"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "kenya",
										children: "Kenya"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Hashtags",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: hashtags,
								onChange: (e) => setHashtags(e.target.value)
							})
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-700",
							children: error
						}) : null,
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-teal-800",
							children: msg
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass + " w-full bg-[#7f1733] text-white",
							disabled: busy,
							children: busy ? "Submitting…" : "Submit"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { CreatePage as component };

//# sourceMappingURL=create-CKDBhJNa.js.map