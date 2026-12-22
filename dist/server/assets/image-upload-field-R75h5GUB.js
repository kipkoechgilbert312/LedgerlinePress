import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, o as inputClass } from "./ui-DouVoCoB.js";
//#region src/components/image-upload-field.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Paste a URL or upload from phone/computer.
* Always stores via server (local public/uploads or optional S3) — never temporary data URLs.
*/
function ImageUploadField({ value, onChange, label = "Image", disabled = false }) {
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	async function onFile(file) {
		if (!file || disabled) return;
		if (!file.type.startsWith("image/")) {
			setNote("Only image files are allowed (JPG, PNG, WebP, GIF, …).");
			return;
		}
		if (file.size > 8388608) {
			setNote("Maximum size is 8 MB.");
			return;
		}
		setBusy(true);
		setNote("");
		try {
			const dataUrl = await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(String(reader.result || ""));
				reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file"));
				reader.readAsDataURL(file);
			});
			const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
			const { uploadImageFn } = await import("./api-functions-DNmF6Jwo.js").then((n) => n.r);
			const result = await uploadImageFn({ data: {
				fileName: file.name || "photo.jpg",
				contentType: file.type || "image/jpeg",
				base64Data: base64
			} });
			if (!result?.url) throw new Error("Upload did not return a URL.");
			onChange(result.url);
			setNote("Image attached.");
		} catch (e) {
			const msg = e instanceof Error ? e.message : "Upload failed.";
			setNote(/sign in|unauthorized/i.test(msg) ? "Could not store image. Sign in and try again." : msg);
		} finally {
			setBusy(false);
			if (fileRef.current) fileRef.current.value = "";
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5 rounded-xl border border-line bg-card p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-sm font-semibold text-ink",
					children: label
				}), value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs font-medium text-mute hover:text-claret",
					disabled,
					onClick: () => onChange(""),
					children: "Remove"
				}) : null]
			}),
			value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-lg border border-line bg-paper p-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: value,
					alt: "",
					className: "mx-auto h-16 max-w-full object-contain"
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass + " h-10 w-full",
				placeholder: "https://… image URL (optional)",
				disabled: disabled || busy,
				value: value.startsWith("data:") ? "" : value,
				onChange: (e) => onChange(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: fileRef,
					type: "file",
					accept: "image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg",
					className: "hidden",
					disabled: disabled || busy,
					onChange: (e) => void onFile(e.target.files?.[0] || null)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnLine + " h-9 rounded-lg text-xs",
					disabled: disabled || busy,
					onClick: () => fileRef.current?.click(),
					children: busy ? "Uploading…" : "Upload JPG / PNG from phone or computer"
				})]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: note
			}) : null
		]
	});
}
//#endregion
export { ImageUploadField as t };

//# sourceMappingURL=image-upload-field-R75h5GUB.js.map