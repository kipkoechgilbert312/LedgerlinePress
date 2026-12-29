import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as franchiseReviewFn, l as franchiseSaveFn, n as franchiseArchiveFn, r as franchiseDeskFn, t as debateSaveFn, u as franchiseStoryFn } from "./franchise-43OPKQ78.js";
import { t as ImageUploadField } from "./image-upload-field-bgfG3xSD.js";
import { t as FranchiseRates } from "./franchise-rates-DV4w95Cb.js";
//#region src/routes/franchise-desk.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var box = "w-full rounded-lg border border-neutral-300 bg-white p-2 text-neutral-900";
var btn = "rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white";
var NEW = {
	name: "",
	slug: "",
	description: "",
	guidelines: "",
	cover: "",
	icon: "",
	accent: "#be123c",
	active: true,
	submissions: true,
	homepage: true,
	sort: 100,
	seo_title: "",
	seo_description: ""
};
var BLANK = {
	franchise_id: "",
	title: "",
	dek: "",
	image: "",
	body: ""
};
var LABEL = {
	draft: "Draft",
	pending: "Pending review",
	approved: "Published",
	revision: "Changes requested",
	rejected: "Rejected"
};
function FranchiseDesk() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [story, setStory] = (0, import_react.useState)(BLANK);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(false);
	const [find, setFind] = (0, import_react.useState)({
		franchise: "",
		author: "",
		date: "",
		status: "pending"
	});
	const [poll, setPoll] = (0, import_react.useState)({
		question: "",
		yes: "",
		no: ""
	});
	const load = () => franchiseDeskFn().then(setDesk).catch((e) => setMsg(e.message));
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function act(run, done) {
		setBusy(true);
		try {
			await run();
			setMsg(done);
			await load();
			return true;
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Something went wrong");
			return false;
		} finally {
			setBusy(false);
		}
	}
	const input = (obj, set, k, label, rows = 0) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm font-semibold",
		children: [label, rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			rows,
			className: box,
			value: obj[k],
			onChange: (e) => set({
				...obj,
				[k]: e.target.value
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: k === "accent" ? "color" : "text",
			className: box + (k === "accent" ? " h-11" : ""),
			value: obj[k],
			onChange: (e) => set({
				...obj,
				[k]: e.target.value
			})
		})]
	}, k);
	const send = async (intent) => {
		if (await act(() => franchiseStoryFn({ data: {
			...story,
			intent
		} }), intent === "draft" ? "Draft saved." : desk.admin ? "Published." : "Sent for review.")) setStory(BLANK);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl space-y-8 p-4 pb-32",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/desk",
				className: "text-sm font-bold",
				children: "← Back to dashboard"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "fixed inset-x-3 bottom-4 z-50 rounded-xl bg-neutral-900 p-3 text-white",
				children: msg
			}) : null,
			!desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				desk.admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-3xl font-bold",
							children: "Editorial Franchises"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btn,
							onClick: () => setEdit(NEW),
							children: "Add Franchise"
						}),
						edit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 rounded-2xl border border-neutral-300 p-3",
							children: [
								[
									["name", "Name"],
									["slug", "Web address (optional)"],
									["description", "Short description"],
									["icon", "Icon (emoji)"],
									["accent", "Accent colour"],
									["sort", "Display order"],
									["seo_title", "SEO title"],
									["seo_description", "SEO description"]
								].map(([k, l]) => input(edit, setEdit, k, l)),
								input(edit, setEdit, "guidelines", "Editorial guidelines", 4),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUploadField, {
									label: "Cover image",
									value: edit.cover,
									onChange: (cover) => setEdit((e) => ({
										...e,
										cover
									}))
								}),
								[
									["active", "Active"],
									["submissions", "Authors may submit"],
									["homepage", "Show on homepage"]
								].map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: !!edit[k],
										onChange: (e) => setEdit({
											...edit,
											[k]: e.target.checked
										})
									}), l]
								}, k)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy,
									className: btn,
									onClick: () => void act(() => franchiseSaveFn({ data: edit }), "Franchise saved.").then((ok) => ok && setEdit(null)),
									children: "Save franchise"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEdit(null),
									children: "Cancel"
								})
							]
						}) : null,
						desk.franchises.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 border-b border-neutral-200 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								f.icon,
								" ",
								f.name
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-xs",
								children: [
									f.archived ? "Archived" : f.active ? "Active" : "Disabled",
									", ",
									f.published,
									" published, ",
									f.pending,
									" pending"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex gap-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `/franchises/${f.slug}`,
										children: "View"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEdit(f),
										children: "Edit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void act(() => franchiseArchiveFn({ data: {
											id: f.id,
											archived: !f.archived
										} }), f.archived ? "Restored." : "Archived."),
										children: f.archived ? "Restore" : "Archive"
									})
								]
							})]
						}, f.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "pt-3 font-bold",
							children: "Homepage debate"
						}),
						input(poll, setPoll, "question", "Question (leave empty to close the current debate)"),
						input(poll, setPoll, "yes", "First answer"),
						input(poll, setPoll, "no", "Second answer"),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							className: btn,
							onClick: () => void act(() => debateSaveFn({ data: poll }), "Debate updated."),
							children: "Save debate"
						})
					]
				}) : null,
				desk.reviewer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold",
							children: "Franchise Submissions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Franchise",
									className: box,
									value: find.franchise,
									onChange: (e) => setFind({
										...find,
										franchise: e.target.value
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All franchises"
									}), [...new Set(desk.queue.map((s) => s.franchise))].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: n }, n))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Status",
									className: box,
									value: find.status,
									onChange: (e) => setFind({
										...find,
										status: e.target.value
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All statuses"
									}), [
										"pending",
										"approved",
										"revision",
										"rejected"
									].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: k,
										children: LABEL[k]
									}, k))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: box,
									placeholder: "Author",
									value: find.author,
									onChange: (e) => setFind({
										...find,
										author: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									"aria-label": "Submitted since",
									className: box,
									value: find.date,
									onChange: (e) => setFind({
										...find,
										date: e.target.value
									})
								})
							]
						}),
						desk.queue.filter((s) => (!find.franchise || s.franchise === find.franchise) && (!find.status || s.status === find.status) && String(s.author || "").toLowerCase().includes(find.author.toLowerCase()) && (!find.date || Date.parse(s.created_at) >= Date.parse(find.date))).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "rounded-2xl border border-neutral-300 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
									className: "font-bold",
									children: [
										s.title,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-normal",
											children: [
												s.franchise,
												", ",
												s.author,
												", ",
												LABEL[s.status],
												", ",
												new Date(s.created_at).toLocaleDateString("en-GB")
											]
										})
									]
								}),
								s.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: s.image,
									alt: "",
									className: "my-2 rounded-xl"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "my-2 font-semibold",
									children: s.dek
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "whitespace-pre-wrap text-sm",
									children: s.body
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: s.status === "pending" ? "mt-3 flex flex-wrap gap-2" : "hidden",
									children: [
										["approved", "Approve & Publish"],
										["revision", "Request Changes"],
										["rejected", "Reject"]
									].map(([d, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										className: btn,
										onClick: () => {
											const note = d === "approved" ? "" : window.prompt("Feedback for the author") ?? null;
											if (note !== null) act(() => franchiseReviewFn({ data: {
												id: s.id,
												decision: d,
												note
											} }), "Decision saved.");
										},
										children: l
									}, d))
								})
							]
						}, s.id))
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold",
							children: "Add Franchise Story"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: box,
							value: story.franchise_id,
							onChange: (e) => setStory({
								...story,
								franchise_id: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose a franchise"
							}), desk.franchises.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: f.id,
								children: f.name
							}, f.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs",
							children: desk.franchises.find((f) => f.id === story.franchise_id)?.guidelines
						}),
						input(story, setStory, "title", "Headline"),
						input(story, setStory, "dek", "Summary"),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUploadField, {
							value: story.image || "",
							onChange: (image) => setStory((s) => ({
								...s,
								image
							}))
						}),
						input(story, setStory, "body", "Story", 10),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							className: btn,
							onClick: () => void send("publish"),
							children: desk.admin ? "Publish now" : "Submit for review"
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void send("draft"),
							children: "Save draft"
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPreview(!preview),
							children: preview ? "Close preview" : "Preview"
						}),
						desk.admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "datetime-local",
								"aria-label": "Publish at",
								className: box,
								value: story.when || "",
								onChange: (e) => setStory({
									...story,
									when: e.target.value
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy || !story.when,
								className: btn,
								onClick: () => {
									setStory((s) => ({
										...s,
										publish_at: new Date(s.when).toISOString()
									}));
									act(() => franchiseStoryFn({ data: {
										...story,
										intent: "schedule",
										publish_at: new Date(story.when).toISOString()
									} }), "Scheduled.").then((ok) => ok && setStory(BLANK));
								},
								children: "Schedule"
							})]
						}) : null,
						preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-2xl border border-neutral-300 bg-white p-4 text-neutral-900",
							children: [
								story.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: story.image,
									alt: "",
									className: "mb-3 rounded-xl"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-serif text-3xl font-bold",
									children: story.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "my-2 font-semibold",
									children: story.dek
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "whitespace-pre-wrap",
									children: story.body
								})
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FranchiseRates, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl font-bold",
						children: "My franchise stories"
					}),
					desk.mine.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-neutral-200 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: s.title }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs",
								children: LABEL[s.status]
							}),
							s.editor_note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: ["Editor: ", s.editor_note]
							}) : null,
							[
								"draft",
								"revision",
								"rejected"
							].includes(s.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm font-bold",
								onClick: () => setStory(s),
								children: "Edit"
							}) : null
						]
					}, s.id))
				] })
			] })
		]
	});
}
//#endregion
export { FranchiseDesk as component };

//# sourceMappingURL=franchise-desk-Emy6uZm-.js.map