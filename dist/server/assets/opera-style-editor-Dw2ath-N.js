import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as uploadImageFn } from "./image-upload-BFtiSph-.js";
//#region src/lib/client/file-to-base64.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Convert a File / Blob to a base64 string without using spread on large
* Uint8Arrays (which causes "Maximum call stack size exceeded" on phone photos).
*/
function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const result = String(reader.result || "");
			const comma = result.indexOf(",");
			resolve(comma >= 0 ? result.slice(comma + 1) : result);
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file"));
		reader.readAsDataURL(file);
	});
}
//#endregion
//#region src/components/opera-style-editor.tsx
/**
* Opera Mini Hub–style article editor:
* clean title field, simple formatting toolbar (H1 H2 B I link image),
* large content area, single/triple thumbs, topic — no Markdown asterisks/## in the UI.
* Output is sanitized HTML (semantic tags only) so the front page never shows ## or **.
*/
var import_jsx_runtime = require_jsx_runtime();
function sanitizeHtml(html) {
	if (typeof document === "undefined") return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").replace(/ on\w+="[^"]*"/gi, "");
	const div = document.createElement("div");
	div.innerHTML = html;
	div.querySelectorAll("script, style, iframe, object, embed").forEach((n) => n.remove());
	div.querySelectorAll("*").forEach((el) => {
		[...el.attributes].forEach((attr) => {
			if (attr.name.startsWith("on") || attr.name === "style") el.removeAttribute(attr.name);
		});
	});
	return div.innerHTML;
}
/** Convert paste that includes markdown markers into clean text */
function stripMarkdownArtifacts(text) {
	return text.replace(/^#{1,6}\s+/gm, "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/_([^_]+)_/g, "$1").replace(/`([^`]+)`/g, "$1");
}
function OperaStyleEditor({ title, onTitleChange, value, onChange, placeholder = "Add content…", disabled, onUploadImage }) {
	const ref = (0, import_react.useRef)(null);
	const fileRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!ref.current) return;
		if (ref.current.innerHTML !== value) ref.current.innerHTML = value || "";
	}, [value]);
	const emit = (0, import_react.useCallback)(() => {
		if (!ref.current) return;
		onChange(sanitizeHtml(ref.current.innerHTML));
	}, [onChange]);
	function cmd(command, val) {
		if (disabled) return;
		document.execCommand(command, false, val);
		ref.current?.focus();
		emit();
	}
	async function onFiles(files) {
		if (!files?.length || disabled) return;
		setUploading(true);
		try {
			for (const file of Array.from(files).slice(0, 6)) {
				if (!file.type.startsWith("image/")) continue;
				const b64 = await fileToBase64(file);
				const res = await uploadImageFn({ data: {
					keepName: true,
					fileName: file.name,
					contentType: file.type || "image/jpeg",
					base64Data: b64
				} });
				const url = res?.url || res?.publicUrl;
				if (url) {
					document.execCommand("insertImage", false, url);
					onUploadImage?.(url);
					emit();
				}
			}
		} catch (e) {
			console.error(e);
			alert(e instanceof Error ? e.message : "Upload failed");
		} finally {
			setUploading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "overflow-hidden rounded-xl border border-line bg-white",
		children: [
			onTitleChange != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "w-full border-b border-line px-4 py-3 text-lg font-medium text-ink outline-none placeholder:text-mute",
				placeholder: "Add title to your article…",
				value: title || "",
				onChange: (e) => onTitleChange(e.target.value),
				disabled
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-1 border-b border-line bg-[#fafafa] px-2 py-1.5",
				children: [[
					{
						label: "H1",
						action: () => cmd("formatBlock", "h1")
					},
					{
						label: "H2",
						action: () => cmd("formatBlock", "h2")
					},
					{
						label: "B",
						action: () => cmd("bold"),
						className: "font-bold"
					},
					{
						label: "I",
						action: () => cmd("italic"),
						className: "italic"
					},
					{
						label: "• List",
						action: () => cmd("insertUnorderedList")
					},
					{
						label: "1. List",
						action: () => cmd("insertOrderedList")
					},
					{
						label: "Link",
						action: () => {
							const u = prompt("Link URL");
							if (u) cmd("createLink", u);
						}
					},
					{
						label: uploading ? "…" : "📷",
						action: () => fileRef.current?.click()
					}
				].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled,
					className: "rounded px-2.5 py-1 text-xs font-semibold text-[#444] hover:bg-white " + (b.className || ""),
					onClick: b.action,
					children: b.label
				}, b.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: fileRef,
					type: "file",
					accept: "image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif",
					multiple: true,
					className: "hidden",
					onChange: (e) => void onFiles(e.target.files)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref,
				contentEditable: !disabled,
				className: "story-body min-h-[220px] px-4 py-3 text-[15px] leading-relaxed text-ink outline-none empty:before:pointer-events-none empty:before:text-mute empty:before:content-[attr(data-placeholder)]",
				"data-placeholder": placeholder,
				onInput: emit,
				onPaste: (e) => {
					e.preventDefault();
					const text = e.clipboardData.getData("text/plain");
					document.execCommand("insertText", false, stripMarkdownArtifacts(text));
					emit();
				},
				suppressContentEditableWarning: true
			})
		]
	});
}
function OperaThumbPicker({ mode, onModeChange, photos, onPhotosChange, max = 3, disabled }) {
	const fileRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const slots = mode === "triple" ? 3 : 1;
	const [activeSlot, setActiveSlot] = (0, import_react.useState)(0);
	async function onFiles(files) {
		if (!files?.length || disabled) return;
		setUploading(true);
		try {
			const next = Array.from({ length: slots }, (_, i) => photos[i] || "");
			let slot = Math.min(activeSlot, slots - 1);
			if (next[slot]) {
				const empty = next.findIndex((x) => !x);
				if (empty >= 0) slot = empty;
			}
			for (const file of Array.from(files)) {
				if (slot >= slots) break;
				if (!file.type.startsWith("image/")) continue;
				const localUrl = URL.createObjectURL(file);
				next[slot] = localUrl;
				onPhotosChange([...next]);
				try {
					const b64 = await fileToBase64(file);
					const res = await uploadImageFn({ data: {
						keepName: true,
						fileName: file.name,
						contentType: file.type || "image/jpeg",
						base64Data: b64
					} });
					const url = res?.url || res?.publicUrl;
					if (url) {
						try {
							URL.revokeObjectURL(localUrl);
						} catch {}
						next[slot] = url;
						onPhotosChange([...next]);
					}
				} catch (upErr) {
					console.warn("image upload", upErr);
				}
				slot += 1;
			}
		} catch (e) {
			alert(e instanceof Error ? e.message : "Upload failed");
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = "";
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-ink",
						children: "Thumbs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							checked: mode === "single",
							onChange: () => onModeChange("single"),
							disabled
						}), "Single"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							checked: mode === "triple",
							onChange: () => onModeChange("triple"),
							disabled
						}), "Triple"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: Array.from({ length: slots }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: disabled || uploading,
					onClick: () => {
						setActiveSlot(i);
						fileRef.current?.click();
					},
					className: "flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-dashed border-line bg-[#fafafa] text-2xl text-mute hover:border-claret",
					children: photos[i] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: photos[i],
						alt: "",
						className: "h-full w-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploading ? "…" : "+" })
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif",
				multiple: mode === "triple",
				className: "hidden",
				onChange: (e) => void onFiles(e.target.files)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-mute",
				children: "Tap + to choose from your phone gallery (or take a new photo). Gallery opens first — no forced camera."
			})
		]
	});
}
//#endregion
export { OperaThumbPicker as n, fileToBase64 as r, OperaStyleEditor as t };

//# sourceMappingURL=opera-style-editor-Dw2ath-N.js.map