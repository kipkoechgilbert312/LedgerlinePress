import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
import { t as Route } from "./compose-Cp-lQAHX.js";
import { r as RequireAuth } from "./gates-Be_vb3vI.js";
import { n as seoChecks } from "./seo-checks-BXV7dh1Y.js";
import { n as OperaThumbPicker, t as OperaStyleEditor } from "./opera-style-editor-Dw2ath-N.js";
import { s as listRecipeCategoriesFn } from "./recipe-admin-function-CgzSuE6S.js";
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
				setMsg(editId ? "Resubmitted for review." : "Submitted for review.");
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
		children: [
			(title || body) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Search tips" }), seoChecks({
					title,
					body
				}).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• ", c] }, c))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-line px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-mute mb-1",
					children: "Autosaves on this device every few seconds if the network drops."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-[#1a73e8]",
					children: editId ? "Edit article" : "Article"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
			})
		]
	});
}
//#endregion
//#region src/lib/news/author-recipe-function.ts
var authorSubmitRecipeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2811235a7e1e74058208db3a6e2bed64e9b2d6fe9e4dc7082fc9629225be96c"));
//#endregion
//#region src/components/author-recipe-compose.tsx
/**
* Author recipe composer — title, photo, category (admin-managed list),
* cuisine/course/difficulty, times, servings, ingredients, method, tips.
* Saves as draft or submits to the same desk review as articles.
*/
var COURSES = [
	"Breakfast",
	"Lunch",
	"Dinner",
	"Side",
	"Snack",
	"Dessert",
	"Drink"
];
function numberOr(v, fallback) {
	const n = Number(v);
	return Number.isFinite(n) && n >= 0 ? n : fallback;
}
function AuthorRecipeCompose({ onSubmitted }) {
	const [recipeId, setRecipeId] = (0, import_react.useState)(void 0);
	const [title, setTitle] = (0, import_react.useState)("");
	const [dek, setDek] = (0, import_react.useState)("");
	const [categorySlug, setCategorySlug] = (0, import_react.useState)("");
	const [cats, setCats] = (0, import_react.useState)([]);
	const [cuisine, setCuisine] = (0, import_react.useState)("");
	const [course, setCourse] = (0, import_react.useState)("");
	const [difficulty, setDifficulty] = (0, import_react.useState)("easy");
	const [servings, setServings] = (0, import_react.useState)("4");
	const [prepMin, setPrepMin] = (0, import_react.useState)("15");
	const [cookMin, setCookMin] = (0, import_react.useState)("30");
	const [calories, setCalories] = (0, import_react.useState)("");
	const [ingredients, setIngredients] = (0, import_react.useState)(["", ""]);
	const [steps, setSteps] = (0, import_react.useState)(["", ""]);
	const [tips, setTips] = (0, import_react.useState)("");
	const [nutritionNote, setNutritionNote] = (0, import_react.useState)("");
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [thumbMode, setThumbMode] = (0, import_react.useState)("single");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [working, setWorking] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		listRecipeCategoriesFn().then((rows) => {
			if (cancelled || !Array.isArray(rows)) return;
			setCats(rows.filter((r) => r.enabled !== false).map((r) => ({
				slug: String(r.slug),
				label: String(r.label)
			})));
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	function updateList(list, setList, i, value) {
		const next = [...list];
		next[i] = value;
		setList(next);
	}
	async function run(status) {
		setErr("");
		setMsg("");
		if (!title.trim()) return setErr("Add a recipe title.");
		const cleanIngs = ingredients.map((s) => s.trim()).filter(Boolean);
		const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);
		const cleanPhotos = photos.filter(Boolean);
		if (status === "pending") {
			if (!cleanPhotos.length) return setErr("Add at least one photo of the finished dish.");
			if (!categorySlug) return setErr("Choose a recipe category.");
			if (cleanIngs.length < 2) return setErr("Add at least 2 ingredients.");
			if (cleanSteps.length < 2) return setErr("Add at least 2 method steps.");
		}
		const prep = numberOr(prepMin, 0);
		const cook = numberOr(cookMin, 0);
		setWorking(true);
		try {
			const res = await authorSubmitRecipeFn({ data: {
				id: recipeId,
				title: title.trim(),
				dek: dek.trim(),
				categorySlug,
				photos: cleanPhotos,
				status,
				recipe: {
					prepTimeMin: prep,
					cookTimeMin: cook,
					totalTimeMin: prep + cook,
					servings: Math.max(1, numberOr(servings, 4)),
					difficulty,
					cuisine: cuisine.trim(),
					course: course.trim(),
					calories: numberOr(calories, 0),
					ingredients: cleanIngs,
					steps: cleanSteps,
					tips: tips.trim(),
					nutritionNote: nutritionNote.trim()
				}
			} });
			if (res?.id) setRecipeId(String(res.id));
			if (status === "draft") setMsg("Recipe draft saved. Submit it for review when it's ready.");
			else {
				setMsg("Recipe submitted for review.");
				onSubmitted?.("pending");
			}
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Could not save recipe");
		} finally {
			setWorking(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-3xl flex-col bg-white pb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-b border-line px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-[#1a73e8]",
				children: "New recipe"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-[11px] text-mute",
				children: "Recipes go through the same review as articles. Photos and clear steps help your recipe get approved and read."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 space-y-5 px-4 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-sm font-medium text-ink",
					children: "Recipe title"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass,
					value: title,
					onChange: (e) => setTitle(e.target.value),
					placeholder: "e.g. Sukuma wiki with garlic and tomato"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-sm font-medium text-ink",
					children: "Short description"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: areaClass,
					rows: 2,
					value: dek,
					onChange: (e) => setDek(e.target.value),
					placeholder: "One or two lines that make people want to cook it."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: categorySlug,
							onChange: (e) => setCategorySlug(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose a category…"
							}), cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.slug,
								children: c.label
							}, c.slug))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1 block text-sm font-medium text-ink",
								children: "Course"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								list: "recipe-course-options",
								value: course,
								onChange: (e) => setCourse(e.target.value),
								placeholder: "Dinner, Breakfast…"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "recipe-course-options",
								children: COURSES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: c }, c))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Cuisine"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: cuisine,
							onChange: (e) => setCuisine(e.target.value),
							placeholder: "Kenyan, Coastal, Italian…"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Difficulty"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: difficulty,
							onChange: (e) => setDifficulty(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "easy",
									children: "Easy"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "medium",
									children: "Medium"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "hard",
									children: "Hard"
								})
							]
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-4 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Prep (min)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							min: 0,
							value: prepMin,
							onChange: (e) => setPrepMin(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Cook (min)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							min: 0,
							value: cookMin,
							onChange: (e) => setCookMin(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Servings"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							min: 1,
							value: servings,
							onChange: (e) => setServings(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium text-ink",
							children: "Calories / serving"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							min: 0,
							value: calories,
							onChange: (e) => setCalories(e.target.value),
							placeholder: "Optional"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1 text-sm font-medium text-ink",
						children: "Photos"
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-slate-500",
						children: "Use a clear photo of the finished dish. The first photo is the cover."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1 text-sm font-medium text-ink",
						children: "Ingredients"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: ingredients.map((ing, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: ing,
								onChange: (e) => updateList(ingredients, setIngredients, i, e.target.value),
								placeholder: `Ingredient ${i + 1} — e.g. 2 tbsp cooking oil`
							}), ingredients.length > 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => setIngredients(ingredients.filter((_, j) => j !== i)),
								children: "✕"
							}) : null]
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine + " mt-2",
						onClick: () => setIngredients([...ingredients, ""]),
						children: "+ Add ingredient"
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-1 text-sm font-medium text-ink",
						children: "Method"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: steps.map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-2 w-6 shrink-0 text-sm font-bold text-orange-700",
									children: [i + 1, "."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: areaClass,
									rows: 2,
									value: st,
									onChange: (e) => updateList(steps, setSteps, i, e.target.value),
									placeholder: "One clear action per step"
								}),
								steps.length > 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnLine,
									onClick: () => setSteps(steps.filter((_, j) => j !== i)),
									children: "✕"
								}) : null
							]
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine + " mt-2",
						onClick: () => setSteps([...steps, ""]),
						children: "+ Add step"
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-sm font-medium text-ink",
					children: "Chef's tips"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: areaClass,
					rows: 3,
					value: tips,
					onChange: (e) => setTips(e.target.value),
					placeholder: "Substitutions, timing tricks, serving ideas…"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-sm font-medium text-ink",
					children: "Nutrition note"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass,
					value: nutritionNote,
					onChange: (e) => setNutritionNote(e.target.value),
					placeholder: "e.g. Approximate values, per serving"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnLine + " w-full sm:w-auto",
						disabled: working,
						onClick: () => void run("draft"),
						children: working ? "Saving…" : "Save draft"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " w-full sm:flex-1",
						disabled: working,
						onClick: () => void run("pending"),
						children: working ? "Submitting…" : recipeId ? "Submit recipe for review" : "Submit recipe"
					})]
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
	const { format } = Route.useSearch();
	if (format === "recipe") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
		redirectTo: "/login/author",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-[80] overflow-y-auto bg-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorRecipeCompose, { onSubmitted: (status) => {
				if (status === "pending") navigate({ to: "/author/dashboard" });
			} })
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
		redirectTo: "/login/author",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-[80] overflow-y-auto bg-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorSimpleCompose, { onSubmit: async (payload) => {
				const { authorSubmitArticleFn } = await import("./author-compose-function-DRplsZMF.js");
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

//# sourceMappingURL=compose-BQjBe9t0.js.map