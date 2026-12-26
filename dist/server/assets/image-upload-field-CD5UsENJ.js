import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as btnLine, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/security/security-admin.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var loadSecuritySettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("92b69f7cdcbad3b8c4264441f5af0d3cf0f16acdeddcc4361a00ffede7da4fb2"));
var saveSecuritySettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("f61df0f7ad4abc25d29d2ccd9cd1d3425c705be44e2546e22f45458eba4ab666"));
/** Public and non-sensitive: the browser needs these to compress before upload. */
var imageSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c77c2a227b33b1c24e28631aee6d2f8b7100cf4c697824f2f33e89de96540abb"));
//#endregion
//#region src/lib/client/compress-image.ts
/** Resize and re-encode to WebP in the browser. Returns the original if that is not smaller. */
async function compressImage(file) {
	if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
	try {
		const { imageMaxWidth, imageQuality } = await imageSettingsFn();
		const bitmap = await createImageBitmap(file);
		const scale = Math.min(1, imageMaxWidth / bitmap.width);
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(bitmap.width * scale);
		canvas.height = Math.round(bitmap.height * scale);
		canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		const blob = await new Promise((done) => canvas.toBlob(done, "image/webp", imageQuality / 100));
		if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
		return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
	} catch {
		return file;
	}
}
//#endregion
//#region src/components/image-upload-field.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Paste a URL or upload from phone/computer.
* Always stores via server (local public/uploads or optional S3) — never temporary data URLs.
*/
function ImageUploadField({ value, onChange, label = "Image", disabled = false }) {
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	async function onFile(picked) {
		if (!picked || disabled) return;
		let file = picked;
		if (!file.type.startsWith("image/")) {
			setNote("Only image files are allowed (JPG, PNG, WebP, GIF, …).");
			return;
		}
		setBusy(true);
		file = await compressImage(file);
		setBusy(false);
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
			const { uploadImageFn } = await import("./api-functions-BH0vJHAf.js").then((n) => n.r);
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
					loading: "lazy",
					decoding: "async",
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
export { loadSecuritySettingsFn as n, saveSecuritySettingsFn as r, ImageUploadField as t };

//# sourceMappingURL=image-upload-field-CD5UsENJ.js.map