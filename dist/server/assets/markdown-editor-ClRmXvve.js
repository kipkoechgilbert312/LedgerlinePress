import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as clientSeoQualityGate } from "./seo-schema-zWzH76PF.js";
import { t as renderMarkdownSafe } from "./markdown-safe-Bmdp2yE1.js";
//#region src/components/seo-quality-panel.tsx
var import_jsx_runtime = require_jsx_runtime();
function SeoQualityPanel({ title, summary, body, imageUrl, noindex, className }) {
	const result = clientSeoQualityGate({
		title,
		summary,
		body,
		imageUrl,
		noindex
	});
	const tone = result.passed ? "border-teal-200 bg-teal-50 text-teal-950" : "border-amber-200 bg-amber-50 text-amber-950";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border p-4 text-sm " + tone + (className ? " " + className : ""),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "SEO quality gate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "tabular-nums text-xs font-bold",
					children: [
						"Score ",
						result.score,
						"/100 · ",
						result.passed ? "Ready to publish" : "Required — fix blockers before Publish"
					]
				})]
			}),
			result.blockers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 list-disc space-y-1 pl-5",
				children: result.blockers.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: "Blocker:"
					}),
					" ",
					b
				] }, b))
			}) : null,
			result.warnings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 list-disc space-y-1 pl-5 opacity-90",
				children: result.warnings.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: w }, w))
			}) : null,
			result.passed && !result.warnings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs",
				children: "Title, description, and body meet partner-friendly indexing rules. Publish is allowed."
			}) : null
		]
	});
}
//#endregion
//#region src/components/markdown-editor.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var btnLine = "inline-flex h-9 items-center justify-center border border-ink bg-card px-3 text-xs font-semibold text-ink disabled:opacity-50";
/** Minimal safe Markdown → HTML for preview (headings, bold, italic, lists, links, images, code, paragraphs). */
function renderMarkdown(src) {
	return renderMarkdownSafe(src);
}
function MarkdownEditor({ value, onChange, photos, onPhotosChange, showSeoGate = false, maxPhotos = 3, allowVideos = false, videoUrl = "", onVideoChange, disabled = false, allowImageUrls = true, allowImageUploads = true, maxUploadMb = 4 }) {
	const [tab, setTab] = (0, import_react.useState)("split");
	const [urlInput, setUrlInput] = (0, import_react.useState)("");
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	const previewHtml = (0, import_react.useMemo)(() => renderMarkdown(value), [value]);
	const canAddMore = photos.length < maxPhotos;
	function insert(snippet, selectHint) {
		if (disabled) return;
		const el = document.getElementById("md-body");
		if (!el) {
			onChange(value + snippet);
			return;
		}
		const start = el.selectionStart;
		const end = el.selectionEnd;
		onChange(value.slice(0, start) + snippet + value.slice(end));
		requestAnimationFrame(() => {
			el.focus();
			const pos = start + (selectHint ? snippet.indexOf(selectHint) : snippet.length);
			el.setSelectionRange(pos, pos + (selectHint ? selectHint.length : 0));
		});
	}
	function wrapSelection(prefix, suffix, placeholder) {
		if (disabled) return;
		const el = document.getElementById("md-body");
		if (!el) {
			onChange(value + prefix + placeholder + suffix);
			return;
		}
		const start = el.selectionStart;
		const end = el.selectionEnd;
		const selected = value.slice(start, end);
		const snippet = prefix + (selected || placeholder) + suffix;
		onChange(value.slice(0, start) + snippet + value.slice(end));
		requestAnimationFrame(() => {
			el.focus();
			if (selected) el.setSelectionRange(start, start + snippet.length);
			else {
				const i = start + prefix.length;
				el.setSelectionRange(i, i + placeholder.length);
			}
		});
	}
	function addPhotoUrl(url, alt = "image") {
		if (!url || !canAddMore) return;
		const clean = url.trim();
		if (!clean.startsWith("http://") && !clean.startsWith("https://") && !clean.startsWith("data:") && !clean.startsWith("/api/media/") && !clean.startsWith("/uploads/")) {
			alert("Please enter a valid image URL (https://… or uploaded media path).");
			return;
		}
		onPhotosChange([...photos, clean].slice(0, maxPhotos));
	}
	function addUrlFromInput() {
		if (!allowImageUrls || disabled || !urlInput.trim()) return;
		addPhotoUrl(urlInput.trim());
		setUrlInput("");
	}
	async function onFile(files) {
		if (!files || disabled || !allowImageUploads) return;
		const remaining = maxPhotos - photos.length;
		const list = Array.from(files).slice(0, remaining);
		const maxBytes = maxUploadMb * 1024 * 1024;
		for (const file of list) {
			if (!file.type.startsWith("image/")) {
				alert("Only image files are allowed.");
				continue;
			}
			if (file.size > maxBytes) {
				alert(`Image too large (max ${maxUploadMb} MB).`);
				continue;
			}
			setUploading(true);
			try {
				const reader = new FileReader();
				const dataUrl = await new Promise((resolve, reject) => {
					reader.onload = () => resolve(String(reader.result || ""));
					reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read file"));
					reader.readAsDataURL(file);
				});
				let finalUrl = "";
				try {
					const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
					const { uploadImageFn } = await import("./api-functions-CFSt0ucL.js").then((n) => n.r);
					const result = await uploadImageFn({ data: {
						keepName: true,
						fileName: file.name,
						contentType: file.type,
						base64Data: base64
					} });
					if (result?.url) finalUrl = result.url;
				} catch (upErr) {
					const msg = upErr instanceof Error ? upErr.message : "Could not store image.";
					throw new Error(/sign in|unauthorized/i.test(msg) ? "Could not store image. Sign in and try again." : msg);
				}
				if (!finalUrl) throw new Error("Upload did not return a URL.");
				onPhotosChange([...photos, finalUrl].slice(0, maxPhotos));
			} catch (e) {
				alert(e instanceof Error ? e.message : "Upload failed");
			} finally {
				setUploading(false);
			}
		}
	}
	function removePhoto(i) {
		onPhotosChange(photos.filter((_, idx) => idx !== i));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			showSeoGate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoQualityPanel, {
				title: value.slice(0, 90),
				summary: value.slice(0, 180),
				body: value,
				imageUrl: photos[0]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1 border border-line bg-card p-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => wrapSelection("**", "**", "bold"),
						title: "Bold",
						children: "B"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => wrapSelection("*", "*", "italic"),
						title: "Italic",
						children: "I"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => insert("\n## Heading\n", "Heading"),
						title: "Heading",
						children: "H"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => insert("\n- list item\n", "list item"),
						title: "List",
						children: "• List"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => insert("\n> quote\n", "quote"),
						title: "Quote",
						children: "“"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled,
						onClick: () => insert("[link text](https://)", "link text"),
						title: "Link",
						children: "Link"
					}),
					allowImageUploads && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: disabled || !canAddMore || uploading,
						onClick: () => fileRef.current?.click(),
						title: "Upload image",
						children: uploading ? "Uploading…" : `Upload (${photos.length}/${maxPhotos})`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/*",
						multiple: true,
						className: "hidden",
						onChange: (e) => {
							onFile(e.target.files);
							e.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto flex gap-1",
						children: [
							"write",
							"split",
							"preview"
						].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine + (tab === t ? " bg-ink text-paper" : ""),
							onClick: () => setTab(t),
							children: t
						}, t))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: tab === "split" ? "grid gap-3 lg:grid-cols-2" : "grid gap-3",
				children: [(tab === "write" || tab === "split") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: "md-body",
					className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none font-mono text-sm min-h-[22rem]",
					value,
					disabled,
					onChange: (e) => onChange(e.target.value),
					placeholder: "Write your story… Use the toolbar for Bold, Heading, and lists. Tap 📷 to attach photos from your phone."
				}), (tab === "preview" || tab === "split") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "story-body min-h-[22rem] border border-line bg-card px-4 py-3 text-base leading-relaxed",
					dangerouslySetInnerHTML: { __html: previewHtml }
				})]
			}),
			(allowImageUrls || allowImageUploads) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-2 flex flex-wrap items-end justify-between gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wider text-mute",
						children: "Photos"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-mute",
						children: [
							photos.length,
							"/",
							maxPhotos,
							" · Open your phone gallery or camera to attach photos"
						]
					})] })
				}),
				allowImageUploads && canAddMore && !disabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 flex flex-wrap gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine + " h-11 rounded-lg bg-claret px-4 text-white",
						disabled: uploading,
						onClick: () => fileRef.current?.click(),
						children: uploading ? "Uploading…" : "📷 Choose photos from phone"
					})
				}),
				allowImageUrls && canAddMore && !disabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "cursor-pointer text-xs font-semibold text-mute",
						children: "Optional: paste image URL instead"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-col gap-2 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-10 flex-1 rounded-lg border border-line bg-card px-3 text-sm text-ink outline-none focus:border-claret",
							value: urlInput,
							onChange: (e) => setUrlInput(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), addUrlFromInput()),
							placeholder: "https://… image URL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine + " h-10 shrink-0 rounded-lg",
							onClick: addUrlFromInput,
							disabled: !urlInput.trim(),
							children: "Add URL"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3",
					children: [photos.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative h-24 w-32 overflow-hidden border border-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src,
							alt: "",
							className: "h-full w-full object-cover"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "absolute right-1 top-1 bg-ink/80 px-1.5 text-xs text-paper",
							onClick: () => removePhoto(i),
							disabled,
							children: "×"
						})]
					}, i)), allowImageUploads && canAddMore && !disabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "flex h-24 w-32 items-center justify-center border border-dashed border-line text-sm text-mute hover:border-ink",
						onClick: () => fileRef.current?.click(),
						disabled: uploading,
						children: uploading ? "…" : "+ Upload"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-mute",
					children: allowImageUploads ? `Attached images appear here immediately as previews (max ${maxUploadMb} MB each). They are saved with your story — not as raw markdown in the body.` : allowImageUrls ? "Paste an image URL to attach a preview." : "Image attachments are disabled."
				})
			] }),
			allowVideos && onVideoChange && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 text-xs font-semibold tracking-widest text-mute uppercase",
				children: "Video URL (optional)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
				value: videoUrl,
				disabled,
				onChange: (e) => onVideoChange(e.target.value),
				placeholder: "https://www.youtube.com/watch?v=… or direct mp4"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
        .md-pre { background: #f4f1ea; padding: 0.75rem; overflow-x: auto; margin: 0.75rem 0; font-size: 0.9rem; }
        .md-code { background: #f4f1ea; padding: 0.1em 0.35em; font-size: 0.9em; }
        .md-img { max-width: 100%; height: auto; margin: 0.75rem 0; display: block; }
        .md-link { color: #8B1A2B; text-decoration: underline; }
        .md-ul { padding-left: 1.25rem; margin: 0.5rem 0; list-style: disc; }
        .md-quote { border-left: 3px solid #8B1A2B; padding-left: 0.75rem; color: #5c5346; margin: 0.75rem 0; }
        .md-hr { border: none; border-top: 1px solid #d4cfc4; margin: 1rem 0; }
        .story-body h1, .story-body h2, .story-body h3 { font-family: Georgia, serif; margin: 1rem 0 0.4rem; }
        .story-body p { margin: 0.6rem 0; }
      ` })
		]
	});
}
//#endregion
export { renderMarkdown as n, MarkdownEditor as t };

//# sourceMappingURL=markdown-editor-ClRmXvve.js.map