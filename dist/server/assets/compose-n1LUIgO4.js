import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { n as uploadImageFn } from "./image-upload-BFtiSph-.js";
import { t as Route } from "./compose-BNMxGAzn.js";
import { r as RequireAuth } from "./gates-Be_vb3vI.js";
import { n as OperaThumbPicker, r as fileToBase64, t as OperaStyleEditor } from "./opera-style-editor-Dw2ath-N.js";
//#region src/components/admin-article-compose.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AdminArticleCompose({ initial, onSave, busy }) {
	const [title, setTitle] = (0, import_react.useState)(initial?.title || "");
	const [dek, setDek] = (0, import_react.useState)(initial?.dek || "");
	const [body, setBody] = (0, import_react.useState)(initial?.bodyHtml || "");
	const [photos, setPhotos] = (0, import_react.useState)(initial?.photos || []);
	const [thumbMode, setThumbMode] = (0, import_react.useState)(initial?.thumbMode || "single");
	const [topic, setTopic] = (0, import_react.useState)(initial?.topic || "");
	const [premium, setPremium] = (0, import_react.useState)(!!initial?.premium);
	const [monetized, setMonetized] = (0, import_react.useState)(!!initial?.monetized);
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(initial?.coverUrl || "");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const editing = Boolean(initial?.id);
	(0, import_react.useEffect)(() => {
		if (!initial) return;
		setTitle(initial.title || "");
		setDek(initial.dek || "");
		setBody(initial.bodyHtml || "");
		setPhotos(initial.photos || []);
		setThumbMode(initial.thumbMode || "single");
		setTopic(initial.topic || "");
		setPremium(!!initial.premium);
		setMonetized(!!initial.monetized);
		setCoverUrl(initial.coverUrl || "");
	}, [initial?.id]);
	function payload(status) {
		return {
			id: initial?.id,
			title: title.trim(),
			dek: dek.trim(),
			bodyHtml: body,
			photos,
			thumbMode,
			topic: topic.trim(),
			premium,
			monetized,
			status,
			coverUrl: coverUrl || photos[0] || ""
		};
	}
	async function run(action) {
		setErr("");
		setMsg("");
		if (!title.trim()) {
			setErr("Add a headline.");
			return;
		}
		try {
			await onSave(payload(action === "publish" ? "published" : action === "review" ? "review" : "draft"), action);
			setMsg(action === "publish" ? editing ? "Article updated and published." : "Article published." : action === "review" ? "Sent for review." : "Draft saved.");
		} catch (e) {
			setErr(e?.message || "Could not save");
		}
	}
	async function replaceCover(file) {
		const b64 = await fileToBase64(file);
		const res = await uploadImageFn({ data: {
			keepName: true,
			fileName: file.name,
			contentType: file.type || "image/jpeg",
			base64Data: b64
		} });
		const url = res?.url || res?.publicUrl;
		if (url) {
			setCoverUrl(url);
			setPhotos((p) => [url, ...p.filter((x) => x !== url)].slice(0, thumbMode === "triple" ? 3 : 1));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-5 px-3 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-claret",
				children: [editing ? "Edit published / draft" : "Create article", " · Admin"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-ink",
				children: editing ? "Update article" : "New article"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Headline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass + " text-lg font-medium",
					value: title,
					onChange: (e) => setTitle(e.target.value),
					placeholder: "Headline"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Dek (short summary)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: areaClass,
					rows: 2,
					value: dek,
					onChange: (e) => setDek(e.target.value),
					placeholder: "One or two lines for cards and SEO"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 text-xs font-semibold text-mute",
				children: "Body"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OperaStyleEditor, {
				value: body,
				onChange: setBody,
				placeholder: "Add content…"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OperaThumbPicker, {
				mode: thumbMode,
				onModeChange: (m) => {
					setThumbMode(m);
					setPhotos((p) => p.slice(0, m === "triple" ? 3 : 1));
				},
				photos,
				onPhotosChange: setPhotos
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 text-xs font-semibold text-mute",
				children: "Cover / replace image"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [coverUrl || photos[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: coverUrl || photos[0],
					alt: "",
					className: "h-20 w-28 rounded-lg object-cover border border-line"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: btnLine + " cursor-pointer",
					children: [editing ? "Change image" : "Upload cover from phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif",
						className: "hidden",
						onChange: (e) => {
							const f = e.target.files?.[0];
							if (f) replaceCover(f);
						}
					})]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Topic",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass,
					value: topic,
					onChange: (e) => setTopic(e.target.value),
					placeholder: "Add topic…"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: premium,
						onChange: (e) => setPremium(e.target.checked)
					}), "Mark as premium"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: monetized,
						onChange: (e) => setMonetized(e.target.checked)
					}), "Monetized"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 border-t border-line pt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: busy,
						onClick: () => void run("draft"),
						children: "Save draft"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: busy,
						onClick: () => void run("review"),
						children: "Review before submit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("publish"),
						children: editing ? "Update & publish" : "Submit for publish"
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-red-800",
				children: err
			}) : null
		]
	});
}
//#endregion
//#region src/routes/desk/compose.tsx?tsr-split=component
function DeskComposePage() {
	const { id } = Route.useSearch();
	const [initial, setInitial] = (0, import_react.useState)(void 0);
	(0, import_react.useEffect)(() => {
		if (!id) return;
		(async () => {
			try {
				const res = await fetch(`/api/v1/article-edit?id=${encodeURIComponent(id)}`).catch(() => null);
				if (res && res.ok) {
					const j = await res.json();
					setInitial({
						id: j.id,
						title: j.title,
						dek: j.dek || "",
						bodyHtml: j.body_html || j.body_md || "",
						photos: j.photos || [],
						topic: j.topic || "",
						premium: !!j.premium,
						monetized: !!j.monetized,
						coverUrl: j.cover_url || "",
						status: j.status || "draft"
					});
				} else setInitial({
					id,
					title: "",
					bodyHtml: "",
					photos: []
				});
			} catch {
				setInitial({
					id,
					title: "",
					bodyHtml: "",
					photos: []
				});
			}
		})();
	}, [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
		redirectTo: "/login",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminArticleCompose, {
			initial: id ? initial : void 0,
			onSave: async (payload) => {
				const { adminSaveArticleFn } = await import("./author-compose-function-DRplsZMF.js");
				await adminSaveArticleFn({ data: {
					id: payload.id,
					title: payload.title,
					dek: payload.dek,
					bodyHtml: payload.bodyHtml,
					photos: payload.photos,
					topic: payload.topic,
					premium: payload.premium,
					monetized: payload.monetized,
					status: payload.status,
					coverUrl: payload.coverUrl
				} });
			}
		})
	});
}
//#endregion
export { DeskComposePage as component };

//# sourceMappingURL=compose-n1LUIgO4.js.map