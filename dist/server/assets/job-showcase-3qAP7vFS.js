import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as useCopy } from "./site-copy-5g5Dh7MV.js";
//#region src/components/job-showcase.tsx
var import_jsx_runtime = require_jsx_runtime();
var time = (v, none) => Date.parse(String(v || "")) || none;
function pick(jobs, rule) {
	const by = (fn) => [...jobs].sort((a, b) => fn(b) - fn(a));
	if (rule === "viewed") return by((j) => j.views || 0);
	if (rule === "newest") return by((j) => time(j.publishedAt || j.createdAt, 0));
	if (rule === "salary") return by((j) => j.salaryMax || j.salaryMin || 0).filter((j) => j.salaryMax || j.salaryMin);
	if (rule === "closing") return by((j) => -time(j.applicationDeadline || j.expiresAt, 9e15)).filter((j) => j.applicationDeadline || j.expiresAt);
	if (rule === "urgent") return jobs.filter((j) => j.isUrgent);
	if (rule === "featured") return jobs.filter((j) => j.isFeatured || j.isPremium || j.isBoosted);
	let match;
	try {
		match = new RegExp("\\b(" + rule + ")", "i");
	} catch {
		return [];
	}
	return jobs.filter((j) => match.test([
		j.title,
		j.category,
		j.employmentType,
		j.arrangement,
		j.experience
	].join(" ")));
}
var STYLES = {
	cards: [
		"flex gap-4 overflow-x-auto pb-2",
		"w-64 shrink-0 rounded-2xl border-t-8 border-teal-500 bg-white p-4 shadow-lg",
		""
	],
	hero: [
		"grid gap-3 sm:grid-cols-3",
		"rounded-2xl bg-amber-50 p-4",
		"!bg-slate-950 p-7 text-white text-2xl sm:col-span-3"
	],
	ranked: [
		"grid gap-3 sm:grid-cols-2",
		"flex gap-4 rounded-2xl border border-slate-200 bg-white p-4",
		""
	],
	list: [
		"divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white",
		"p-4",
		""
	],
	chips: [
		"flex flex-wrap gap-2",
		"rounded-full border border-teal-200 bg-teal-50 px-4 py-2",
		""
	],
	tiles: [
		"grid grid-cols-2 gap-3 sm:grid-cols-4",
		"aspect-square rounded-3xl bg-teal-700 p-4 text-white flex items-end",
		""
	],
	gradient: [
		"grid gap-4 sm:grid-cols-3",
		"rounded-3xl bg-gradient-to-br from-rose-600 to-orange-500 p-5 text-white shadow-xl",
		""
	],
	midnight: [
		"space-y-3 rounded-3xl bg-slate-950 p-4 text-white",
		"rounded-2xl border border-white/15 p-4",
		""
	],
	timeline: [
		"space-y-4 border-l-4 border-teal-500 pl-5",
		"rounded-2xl bg-white p-4 shadow",
		""
	],
	zigzag: [
		"space-y-3",
		"mr-10 rounded-2xl border-l-8 border-rose-500 bg-white p-4 even:ml-10 even:mr-0 even:border-l-0 even:border-r-8 even:border-blue-600",
		""
	],
	magazine: [
		"grid gap-4 sm:grid-cols-2",
		"border-b-2 border-slate-300 pb-3",
		"sm:row-span-3 !border-b-0 rounded-3xl bg-amber-100 p-6 text-2xl"
	],
	ticket: [
		"grid gap-4 sm:grid-cols-2",
		"rounded-xl border-2 border-dashed border-amber-500 bg-amber-50 p-4",
		""
	],
	snap: [
		"flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2",
		"min-w-[85%] snap-center rounded-3xl bg-blue-900 p-6 text-white sm:min-w-[45%]",
		""
	],
	mosaic: [
		"grid grid-cols-2 gap-3",
		"rounded-2xl bg-sky-100 p-4",
		"col-span-2 !bg-indigo-700 p-6 text-white text-xl"
	],
	bubbles: [
		"space-y-3",
		"w-fit max-w-[90%] rounded-3xl rounded-bl-none bg-emerald-100 p-4 even:ml-auto even:rounded-bl-3xl even:rounded-br-none even:bg-violet-100",
		""
	],
	ribbon: [
		"space-y-2",
		"rounded-r-full bg-gradient-to-r from-slate-900 to-teal-700 py-3 pl-4 pr-8 text-white",
		""
	],
	outline: [
		"grid gap-3 sm:grid-cols-3",
		"rounded-none border-2 border-slate-900 bg-white p-4 shadow-[6px_6px_0_#0f172a]",
		""
	],
	pastel: [
		"grid gap-3 sm:grid-cols-3",
		"rounded-3xl bg-pink-100 p-5 even:bg-lime-100",
		""
	],
	stack: [
		"flex flex-col",
		"-mt-2 rounded-t-3xl border border-slate-200 bg-white px-5 pb-6 pt-4 shadow-[0_-8px_20px_-12px_#0f172a] first:mt-0",
		""
	],
	banner: [
		"space-y-3",
		"rounded-2xl bg-yellow-300 p-5 text-lg text-slate-900 even:bg-slate-900 even:text-white",
		""
	]
};
/** Admin-managed job sections; a section appears only when it has jobs. */
function JobShowcase({ jobs }) {
	const copy = useCopy();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: copy.jobs_sections.split("\n").map((line, n) => {
		const [title, rule, kind = "cards"] = line.split(";").map((x) => x.trim());
		if (!title || !rule) return null;
		const found = pick(jobs, rule).slice(0, kind === "hero" ? 4 : 6);
		if (!found.length) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl font-bold",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: (STYLES[kind] || STYLES.cards)[0],
				children: found.map((j, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: (STYLES[kind] || STYLES.cards)[1] + (i === 0 ? " " + (STYLES[kind] || STYLES.cards)[2] : ""),
					children: [kind === "ranked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-3xl font-black text-rose-500",
						children: i + 1
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/jobs/$slug",
						params: { slug: j.slug },
						className: "block no-underline",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-bold",
							children: j.title
						}), kind !== "chips" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm opacity-70",
							children: [j.companyName, j.city || j.location].filter(Boolean).join(", ")
						}) : null]
					})]
				}, j.slug || j.id))
			})]
		}, n);
	}) });
}
//#endregion
export { STYLES as n, JobShowcase as t };

//# sourceMappingURL=job-showcase-3qAP7vFS.js.map