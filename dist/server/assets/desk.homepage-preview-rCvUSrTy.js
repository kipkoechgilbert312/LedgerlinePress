import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BzDUA3nz.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
import { a as personaById, i as PERSONAS, n as filterRows, o as previewForPersona } from "./section-diagnostics-DCEZzSc4.js";
//#region src/lib/news/homepage-preview-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Admin only. Returns the public stories a persona preview ranks. Read-only. */
var homepagePreviewStoriesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("4e4cf1196070551f00facc105225542dc94cf5a8f524712588253b8d262345fb"));
//#endregion
//#region src/lib/news/homepage-diagnostics-function.ts
/** Admin only. Per-section diagnostics from the real server-side selection. Read-only. */
var homepageDiagnosticsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => {
	const o = d && typeof d === "object" ? d : {};
	return { personaId: typeof o.personaId === "string" ? o.personaId.slice(0, 60) : "" };
}).handler(createSsrRpc("fb7a9c5d78898c33301af6981c6d9ddcd1fc6aa5775cb109a79ad4205837a273"));
//#endregion
//#region src/routes/desk.homepage-preview.tsx?tsr-split=component
/**
* Admin homepage persona preview (strategy section 12). Shows what each made-up
* visitor would see. Read-only: it changes no reader's preferences and no shared
* content.
*/
var import_jsx_runtime = require_jsx_runtime();
function HomepagePreview() {
	const [stories, setStories] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [personaId, setPersonaId] = (0, import_react.useState)("first-time-anonymous");
	(0, import_react.useEffect)(() => {
		homepagePreviewStoriesFn().then((rows) => setStories(Array.isArray(rows) ? rows : [])).catch((e) => setError(e.message || "Could not load stories."));
	}, []);
	const [diag, setDiag] = (0, import_react.useState)(null);
	const [diagError, setDiagError] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	(0, import_react.useEffect)(() => {
		setDiag(null);
		setDiagError("");
		homepageDiagnosticsFn({ data: { personaId } }).then((d) => setDiag(d)).catch((e) => setDiagError(e.message || "Diagnostics could not be computed."));
	}, [personaId]);
	const persona = personaById(personaId) ?? PERSONAS[0];
	const preview = (0, import_react.useMemo)(() => stories ? previewForPersona(persona, stories.map((s) => ({
		id: s.id,
		category: s.category,
		publishedAt: s.publishedAt
	})), Date.now()) : null, [stories, persona]);
	const titleOf = (0, import_react.useMemo)(() => new Map((stories || []).map((s) => [s.id, s])), [stories]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-5xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold",
				children: "Homepage persona preview"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-neutral-600",
				children: "A preview only. It uses made-up visitors and changes nothing for real readers or the shared homepage."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "mt-4 block text-sm font-semibold",
				htmlFor: "persona",
				children: "Visitor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				id: "persona",
				value: personaId,
				onChange: (e) => setPersonaId(e.target.value),
				className: "mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-96",
				children: PERSONAS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: p.id,
					children: p.label
				}, p.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-neutral-700",
				children: persona.description
			}),
			!stories && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-neutral-500",
				children: "Loading stories…"
			}) : null,
			preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-6 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewBlock, {
						title: "Trending (left rail)",
						ids: preview.trending,
						titleOf
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewBlock, {
						title: "Must-reads (centre)",
						ids: preview.mustReads,
						titleOf
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewBlock, {
						title: "In case you missed it",
						ids: preview.missed,
						titleOf
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				"aria-labelledby": "diag-heading",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "diag-heading",
						className: "font-serif text-xl font-bold",
						children: "Section diagnostics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-neutral-600",
						children: ["Computed on the server from the same selection the homepage uses for this visitor. ", diag ? `Last refreshed ${new Date(diag.refreshedAt).toLocaleString()}.` : ""]
					}),
					diagError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-3 rounded-md bg-rose-50 p-3 text-sm text-rose-800",
						children: diagError
					}) : null,
					!diag && !diagError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-neutral-500",
						children: "Computing diagnostics…"
					}) : null,
					diag ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap items-end gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-semibold",
								htmlFor: "status-filter",
								children: "Status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "status-filter",
								value: statusFilter,
								onChange: (e) => setStatusFilter(e.target.value),
								className: "rounded border border-neutral-300 px-2 py-1 text-sm",
								children: [
									"all",
									"active",
									"hidden",
									"disabled",
									"unavailable",
									"failed"
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 grid gap-2 text-sm sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-md bg-amber-50 p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Zero results:"
										}),
										" ",
										diag.highlights.zeroResult.join(", ") || "none"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-md bg-amber-50 p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Repeated content:"
										}),
										" ",
										diag.highlights.repeated.join(", ") || "none"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-md bg-rose-50 p-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "Failed:"
										}),
										" ",
										diag.highlights.failed.join(", ") || "none"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full min-w-[900px] border-collapse text-left text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-neutral-300 uppercase tracking-wide text-neutral-600",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Section"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Key"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Eligible"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Displayed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Source"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Ranking"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Fallback"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2 pr-2",
											children: "Repeated"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "py-2",
											children: "Refreshed"
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filterRows(diag.rows, statusFilter).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-neutral-200 align-top " + (r.status === "failed" ? "bg-rose-50" : r.zeroResult ? "bg-amber-50" : ""),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2 font-semibold",
											children: r.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2 text-neutral-500",
											children: r.key
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.status
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.eligible
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.displayed
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.source
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.rankingMode
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.fallbackUsed ? r.fallbackReason : "none"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-2",
											children: r.repeated
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 text-neutral-500",
											children: new Date(r.lastRefreshed).toLocaleTimeString()
										})
									]
								}, r.key)) })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs text-neutral-500",
							children: "Themed bands are counted from the same stories and rules the homepage uses. \"By the numbers\" uses the same selection as the live page, for a visitor with the same choices."
						})
					] }) : null
				]
			}),
			preview && !preview.complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 rounded-md bg-amber-50 p-3 text-sm text-amber-900",
				children: "Not every block has stories for this visitor yet. The live page then hides empty blocks instead of showing them blank."
			}) : null
		]
	});
}
function PreviewBlock({ title, ids, titleOf }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "text-sm font-bold uppercase tracking-wide text-neutral-600",
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
		className: "mt-2 list-decimal space-y-1 pl-5 text-sm",
		children: [ids.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: titleOf.get(id)?.title || id }, id)), !ids.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "list-none pl-0 text-neutral-500",
			children: "No stories"
		}) : null]
	})] });
}
//#endregion
export { HomepagePreview as component };

//# sourceMappingURL=desk.homepage-preview-rCvUSrTy.js.map