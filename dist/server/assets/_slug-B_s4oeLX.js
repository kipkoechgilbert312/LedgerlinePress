import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { i as submitCareerApplicationFn } from "./career-staff-function-hHuC2fco.js";
import { t as Route } from "./_slug-DPuK4-wO.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
//#region src/routes/careers/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CareerDetail() {
	const { chrome, position } = Route.useLoaderData();
	const [form, setForm] = (0, import_react.useState)({
		fullName: "",
		email: "",
		phone: "",
		city: "",
		country: "",
		skills: "",
		qualificationsMd: "",
		experienceMd: "",
		coverMd: "",
		portfolioUrl: ""
	});
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!position) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Position not found or closed."
		})
	});
	function set(k, v) {
		setForm((f) => ({
			...f,
			[k]: v
		}));
	}
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		try {
			const r = await submitCareerApplicationFn({ data: {
				positionId: position.id,
				...form
			} });
			setNote(r.message);
		} catch (err) {
			setNote(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "careers",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/careers",
					className: "text-sm text-claret",
					children: "← All careers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-claret",
					children: position.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mute",
					children: [
						position.department,
						" · ",
						position.location,
						" · ",
						position.employment_type
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: position.summary
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-6 font-semibold",
					children: "Requirements"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-2 whitespace-pre-wrap text-sm",
					children: position.requirements_md
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-6 font-semibold",
					children: "Responsibilities"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-2 whitespace-pre-wrap text-sm",
					children: position.responsibilities_md
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-serif text-xl text-ink",
					children: "Apply"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-4 space-y-3 rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							required: true,
							placeholder: "Full name",
							value: form.fullName,
							onChange: (e) => set("fullName", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							required: true,
							type: "email",
							placeholder: "Email",
							value: form.email,
							onChange: (e) => set("email", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Phone",
							value: form.phone,
							onChange: (e) => set("phone", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "City",
								value: form.city,
								onChange: (e) => set("city", e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Country",
								value: form.country,
								onChange: (e) => set("country", e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Skills (comma-separated)",
							value: form.skills,
							onChange: (e) => set("skills", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							placeholder: "Qualifications",
							value: form.qualificationsMd,
							onChange: (e) => set("qualificationsMd", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							placeholder: "Experience",
							value: form.experienceMd,
							onChange: (e) => set("experienceMd", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							placeholder: "Cover note",
							value: form.coverMd,
							onChange: (e) => set("coverMd", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Portfolio URL (optional)",
							value: form.portfolioUrl,
							onChange: (e) => set("portfolioUrl", e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy,
							children: busy ? "Sending…" : "Submit application"
						})
					]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: note
				}) : null
			]
		})
	});
}
//#endregion
export { CareerDetail as component };

//# sourceMappingURL=_slug-B_s4oeLX.js.map