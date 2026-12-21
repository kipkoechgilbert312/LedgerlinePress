import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { a as btnLine, i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { r as RequireAuth } from "./gates-zGuhkLqV.js";
import { n as OperaThumbPicker, t as OperaStyleEditor } from "./opera-style-editor-BSzcNPu-.js";
//#region src/components/author-simple-compose.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AuthorSimpleCompose({ onSubmit, busy, initial, rejectionReason }) {
	const [title, setTitle] = (0, import_react.useState)(initial?.title || "");
	const [body, setBody] = (0, import_react.useState)(initial?.bodyHtml || "");
	const [photos, setPhotos] = (0, import_react.useState)(initial?.photos || []);
	const [thumbMode, setThumbMode] = (0, import_react.useState)(initial?.thumbMode || "single");
	const [topic, setTopic] = (0, import_react.useState)(initial?.topic || "");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [preview, setPreview] = (0, import_react.useState)(false);
	const [working, setWorking] = (0, import_react.useState)(false);
	const isBusy = busy || working;
	const editId = initial?.id;
	(0, import_react.useEffect)(() => {
		if (editId || initial?.title) return;
		try {
			const raw = localStorage.getItem("ll-author-compose-draft");
			if (!raw) return;
			const d = JSON.parse(raw);
			if (d?.title) setTitle(String(d.title));
			if (d?.body) setBody(String(d.body));
			if (Array.isArray(d?.photos)) setPhotos(d.photos.filter(Boolean));
			if (d?.thumbMode === "triple" || d?.thumbMode === "single") setThumbMode(d.thumbMode);
			if (d?.topic) setTopic(String(d.topic));
		} catch {}
	}, [editId, initial?.title]);
	(0, import_react.useEffect)(() => {
		const t = window.setInterval(() => {
			try {
				if (!title.trim() && !body.trim() && !photos.some(Boolean)) return;
				localStorage.setItem("ll-author-compose-draft", JSON.stringify({
					title,
					body,
					photos,
					thumbMode,
					topic,
					savedAt: Date.now()
				}));
			} catch {}
		}, 4e3);
		return () => window.clearInterval(t);
	}, [
		title,
		body,
		photos,
		thumbMode,
		topic
	]);
	async function run(status) {
		setErr("");
		setMsg("");
		if (!title.trim()) {
			setErr("Add a title.");
			return;
		}
		if (status === "pending" && (!photos.length || !photos[0])) {
			setErr("Attach at least one image. Author submissions require a photo for editorial review.");
			return;
		}
		setWorking(true);
		try {
			await onSubmit({
				title: title.trim(),
				bodyHtml: body,
				photos,
				thumbMode,
				topic: topic.trim(),
				status,
				id: editId
			});
			if (status === "draft") setMsg("Draft saved. You can come back and submit for review later.");
			else {
				setMsg(editId ? "Resubmitted for review. Opening your dashboard…" : "Submitted for review. Opening your dashboard…");
				try {
					localStorage.removeItem("ll-author-compose-draft");
				} catch {}
			}
			setPreview(false);
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Save failed");
		} finally {
			setWorking(false);
		}
	}
	if (preview) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-3xl flex-col gap-0 min-h-[70vh] bg-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-line px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-[#1a73e8]",
					children: "Preview"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-medium text-mute hover:text-ink",
					onClick: () => setPreview(false),
					children: "← Back to edit"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "space-y-4 px-4 py-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl font-semibold text-ink",
						children: title || "Untitled"
					}),
					topic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-claret",
						children: topic
					}) : null,
					photos.filter(Boolean).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `grid gap-2 ${photos.filter(Boolean).length > 1 ? "grid-cols-3" : "grid-cols-1"}`,
						children: photos.filter(Boolean).map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src,
							alt: "",
							className: "w-full rounded-lg object-cover max-h-72 border border-line"
						}, i))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-amber-700",
						children: "No image attached yet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "story-body prose prose-sm max-w-none text-ink leading-relaxed",
						dangerouslySetInnerHTML: { __html: body || "<p class='text-mute'>No content yet.</p>" }
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky bottom-0 flex flex-wrap gap-2 border-t border-line bg-white px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: isBusy,
						onClick: () => setPreview(false),
						children: "Edit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine,
						disabled: isBusy,
						onClick: () => void run("draft"),
						children: isBusy ? "Saving…" : "Save draft"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: isBusy,
						onClick: () => void run("pending"),
						children: isBusy ? "Submitting…" : "Submit for review"
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-3xl flex-col gap-0 min-h-[70vh] bg-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-b border-line px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-mute mb-1",
				children: "Autosaves on this device every few seconds if the network drops."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-[#1a73e8]",
				children: editId ? "Edit article" : "Article"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-4 px-4 py-4",
			children: [
				rejectionReason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "This post was rejected"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 whitespace-pre-wrap",
							children: rejectionReason
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-amber-800",
							children: "Edit and resubmit when ready."
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OperaStyleEditor, {
					title,
					onTitleChange: setTitle,
					value: body,
					onChange: setBody,
					placeholder: "Add content…"
				}),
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
					className: "mb-1 text-sm font-medium text-ink",
					children: "Topic"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass,
					value: topic,
					onChange: (e) => setTopic(e.target.value),
					placeholder: "Add topic…"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine + " w-full sm:w-auto",
							disabled: isBusy,
							onClick: () => setPreview(true),
							children: "Preview"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine + " w-full sm:w-auto",
							disabled: isBusy,
							onClick: () => void run("draft"),
							children: isBusy ? "Saving…" : "Save draft"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " w-full sm:flex-1",
							disabled: isBusy,
							onClick: () => void run("pending"),
							children: isBusy ? "Submitting…" : editId ? "Resubmit for review" : "Submit article"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500",
					children: "Image required to submit for review — drafts can be saved without a photo. Tap + to pick from your phone gallery."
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
		})]
	});
}
//#endregion
//#region src/routes/author/compose.tsx?tsr-split=component
function AuthorComposePage() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
		redirectTo: "/login/author",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-[80] overflow-y-auto bg-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorSimpleCompose, { onSubmit: async (payload) => {
				const { authorSubmitArticleFn } = await import("./author-compose-function-DzUrgl6O.js");
				const res = await authorSubmitArticleFn({ data: {
					title: payload.title,
					bodyHtml: payload.bodyHtml,
					photos: payload.photos,
					thumbMode: payload.thumbMode,
					topic: payload.topic,
					status: payload.status || "pending",
					id: payload.id
				} });
				try {
					localStorage.removeItem("ll-author-compose-draft");
				} catch {}
				if (payload.status === "pending") navigate({ to: "/author/dashboard" });
				return res;
			} })
		})
	});
}
//#endregion
export { AuthorComposePage as component };

//# sourceMappingURL=compose-CXThaFP4.js.map