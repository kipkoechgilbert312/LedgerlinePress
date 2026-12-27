import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as franchiseDeskFn, h as saveFranchiseStoryFn, m as saveFranchiseFn } from "./franchise-CP7KwHjL.js";
//#region src/routes/desk/franchises.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var box = "w-full rounded-lg border border-line bg-card p-2";
var btn = "rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white";
var emptyF = {
	id: "",
	name: "",
	slug: "",
	description: "",
	guidelines: "",
	cover_image: "",
	icon: "",
	accent: "#be123c",
	sort_order: 100,
	active: true,
	author_submissions: true,
	show_on_home: true,
	seo_title: "",
	seo_description: ""
};
var emptyS = {
	franchiseId: "",
	title: "",
	dek: "",
	image: "",
	body: ""
};
function Page() {
	const [data, setData] = (0, import_react.useState)(null);
	const [f, setF] = (0, import_react.useState)(null);
	const [s, setS] = (0, import_react.useState)(emptyS);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = () => franchiseDeskFn().then(setData).catch((e) => setMsg(e.message));
	(0, import_react.useEffect)(() => void load(), []);
	async function run(job, after) {
		setBusy(true);
		try {
			const r = await job();
			setMsg(r?.message || "Saved.");
			after();
			await load();
		} catch (e) {
			setMsg(e?.message || "Could not save");
		}
		setBusy(false);
	}
	const chosen = data?.franchises.find((x) => x.id === s.franchiseId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl space-y-4 p-4 pb-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/desk",
				className: "text-sm font-bold",
				children: "← Back to dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl font-bold",
				children: "Editorial Franchises"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "sticky top-2 rounded-lg bg-amber-100 p-3 text-neutral-900",
				children: msg
			}) : null,
			data?.staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: btn,
					onClick: () => setF(emptyF),
					children: "Add Franchise"
				}), data.franchises.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 rounded-lg border border-line p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						x.icon,
						" ",
						x.name
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-xs",
						children: [
							x.active ? "Active" : "Disabled",
							" · ",
							x.published,
							" published · ",
							x.pending,
							" pending"
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/franchises/$slug",
							params: { slug: x.slug },
							children: "View"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setF(x),
							children: "Edit"
						})]
					})]
				}, x.id))]
			}) : null,
			f ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border-2 border-slate-900 p-3",
				children: [
					[
						["name", "Franchise name"],
						["slug", "Slug (leave blank to create from name)"],
						["description", "Short description"],
						["guidelines", "Editorial guidelines"],
						["cover_image", "Cover image link"],
						["icon", "Icon (emoji)"],
						["accent", "Accent colour"],
						["sort_order", "Display order"],
						["seo_title", "SEO title"],
						["seo_description", "SEO description"]
					].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: box,
							value: f[k],
							onChange: (e) => setF({
								...f,
								[k]: e.target.value
							})
						})]
					}, k)),
					[
						["active", "Active"],
						["author_submissions", "Allow author submissions"],
						["show_on_home", "Show on homepage"]
					].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: f[k],
							onChange: (e) => setF({
								...f,
								[k]: e.target.checked
							})
						}), label]
					}, k)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						className: btn,
						onClick: () => void run(() => saveFranchiseFn({ data: f }), () => setF(null)),
						children: "Save franchise"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setF(null),
						children: "Cancel"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "Add Franchise Story"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: box,
						value: s.franchiseId,
						onChange: (e) => setS({
							...s,
							franchiseId: e.target.value
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select franchise"
						}), data?.franchises.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: x.id,
							children: x.name
						}, x.id))]
					}),
					chosen?.guidelines ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: chosen.guidelines
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: box,
						placeholder: "Story title",
						value: s.title,
						onChange: (e) => setS({
							...s,
							title: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: box,
						rows: 2,
						placeholder: "Short summary",
						value: s.dek,
						onChange: (e) => setS({
							...s,
							dek: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: box,
						placeholder: "Featured image link",
						value: s.image,
						onChange: (e) => setS({
							...s,
							image: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: box,
						rows: 12,
						placeholder: "Story",
						value: s.body,
						onChange: (e) => setS({
							...s,
							body: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						className: btn,
						onClick: () => void run(() => saveFranchiseStoryFn({ data: {
							...s,
							submit: false
						} }), () => setS(emptyS)),
						children: "Save draft"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						className: btn,
						onClick: () => void run(() => saveFranchiseStoryFn({ data: {
							...s,
							submit: true
						} }), () => setS(emptyS)),
						children: data?.staff ? "Publish now" : "Submit for review"
					})
				]
			}),
			data?.mine.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold",
				children: "My franchise stories"
			}), data.mine.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "border-b border-line py-2 text-sm",
				children: [
					m.title,
					": ",
					m.franchise,
					", ",
					m.status === "approved" ? "published" : m.status
				]
			}, i))] }) : null
		]
	});
}
//#endregion
export { Page as component };

//# sourceMappingURL=franchises-CrMq9zZk.js.map