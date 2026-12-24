import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, t as Field } from "./ui-DouVoCoB.js";
import { m as previewCvHtmlFn, r as downloadCvHtmlFn, t as createOrderFn } from "./services-Dx4DrIIm.js";
import { _i as matchCvTextFn, hi as analyzeAtsFn } from "./api-functions-C-4pwt1W.js";
import { r as money } from "./format-DeylY8FQ.js";
import { n as AutoRotatingAd } from "./ad-slot-WTV8v0vF.js";
import { t as Route } from "./cv-builder-PApdiBbI.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/services/cv-builder.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function emptyJob() {
	return {
		title: "",
		company: "",
		location: "",
		start: "",
		end: "",
		scope: "",
		sections: [{
			heading: "",
			bullets: [""]
		}],
		tools: "",
		achievements: [""]
	};
}
var emptyCv = () => ({
	fullName: "",
	headline: "",
	email: "",
	phone: "",
	location: "",
	linkedin: "",
	website: "",
	summary: "",
	skillsProfile: "",
	experience: [emptyJob()],
	education: [{
		degree: "",
		school: "",
		year: "",
		detail: ""
	}],
	personalSkills: [],
	areasOfExpertise: "",
	skills: [],
	languages: [],
	certifications: [],
	refereeList: [{
		name: "",
		title: "",
		organisation: "",
		phone: "",
		email: ""
	}],
	referees: "Available upon request.",
	templateId: "executive",
	tagline: ""
});
var TEMPLATE_CHOICES = [
	{
		id: "executive",
		name: "Executive Navy",
		blurb: "CEO/COO style — navy banner, key qualifications, selected contributions."
	},
	{
		id: "sales",
		name: "Sales & Growth",
		blurb: "Color accent bars, two-column qualifications, achievement highlights."
	},
	{
		id: "hr_classic",
		name: "HR Classic",
		blurb: "Clean title bar, subsection roles, select accomplishments."
	},
	{
		id: "modern_clean",
		name: "Modern Clean",
		blurb: "Centered name, minimal rules — general professional."
	}
];
function CvBuilderPage() {
	const { service, chrome, adsEnabled } = Route.useLoaderData();
	const [cv, setCv] = (0, import_react.useState)(emptyCv);
	const [personalText, setPersonalText] = (0, import_react.useState)("");
	const [langsText, setLangsText] = (0, import_react.useState)("");
	const [certsText, setCertsText] = (0, import_react.useState)("");
	const [previewHtml, setPreviewHtml] = (0, import_react.useState)("");
	const [token, setToken] = (0, import_react.useState)("");
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [payPhone, setPayPhone] = (0, import_react.useState)("");
	const [paid, setPaid] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [step, setStep] = (0, import_react.useState)("edit");
	const [ats, setAts] = (0, import_react.useState)(null);
	const [jobMatch, setJobMatch] = (0, import_react.useState)(null);
	const [jobText, setJobText] = (0, import_react.useState)("");
	const [jobTitle, setJobTitle] = (0, import_react.useState)("");
	const [atsBusy, setAtsBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const { getTypographyFn } = await import("./typography-function-qQxWS_0w.js").then((n) => n.n);
				const t = await getTypographyFn();
				setCv((c) => ({
					...c,
					themeFont: c.themeFont || t.cvBodyFont,
					themeHeadingFont: c.themeHeadingFont || t.cvHeadingFont,
					nameSizePt: c.nameSizePt || Math.round(t.cvNameSizePx * .75),
					sectionSizePt: c.sectionSizePt || Math.round(t.cvSectionSizePx * .75),
					bodySizePt: c.bodySizePt || Math.round(t.cvBodySizePx * .75),
					lineHeight: c.lineHeight || t.cvLineHeight,
					sectionSpacingPx: c.sectionSpacingPx || t.cvSectionSpacingPx
				}));
			} catch {}
		})();
	}, []);
	const priceLabel = service ? money(service.priceCents, service.currency) : "—";
	function buildPayload() {
		return {
			...cv,
			personalSkills: personalText.split("\n").map((s) => s.trim()).filter(Boolean),
			languages: langsText.split(/[,;]/).map((s) => s.trim()).filter(Boolean),
			certifications: certsText.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
		};
	}
	async function runAts() {
		setAtsBusy(true);
		setErr("");
		try {
			const payload = buildPayload();
			setCv(payload);
			const report = await analyzeAtsFn({ data: { payload } });
			setAts(report);
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "ATS check failed.");
		} finally {
			setAtsBusy(false);
		}
	}
	async function runJobMatch() {
		if (!jobText.trim()) {
			setErr("Paste a job description to match against.");
			return;
		}
		setAtsBusy(true);
		setErr("");
		try {
			const payload = buildPayload();
			setCv(payload);
			const match = await matchCvTextFn({ data: {
				payload,
				jobText: jobText.trim(),
				jobTitle: jobTitle.trim() || void 0
			} });
			setJobMatch(match);
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Job match failed.");
		} finally {
			setAtsBusy(false);
		}
	}
	async function doPreview() {
		setBusy(true);
		setErr("");
		try {
			const payload = buildPayload();
			setCv(payload);
			try {
				const report = await analyzeAtsFn({ data: { payload } });
				setAts(report);
			} catch {}
			const res = await previewCvHtmlFn({ data: {
				payload,
				locked: true
			} });
			setPreviewHtml(res.html);
			setStep("preview");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Preview failed.");
		} finally {
			setBusy(false);
		}
	}
	async function createAndPay() {
		if (!service) return;
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const payload = buildPayload();
			const order = await createOrderFn({ data: {
				serviceId: service.id,
				customerName: payload.fullName || "CV customer",
				customerEmail: payload.email || "customer@example.com",
				customerPhone: payload.phone,
				brief: "CV builder self-serve",
				payload
			} });
			setToken(order.downloadToken);
			setOrderId(order.id);
			setPayPhone(payload.phone || "");
			setStep("pay");
			setMsg(`Order ${order.id.slice(0, 8)} created. Pay ${money(order.amountCents, order.currency)}. After the desk confirms payment, download unlocks — no watermark.`);
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Could not create order.");
		} finally {
			setBusy(false);
		}
	}
	async function unlockDownload() {
		if (!token) return;
		setBusy(true);
		setErr("");
		try {
			const res = await downloadCvHtmlFn({ data: { token } });
			setPaid(true);
			const blob = new Blob([res.html], { type: "text/html;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = res.filename || "CV.html";
			a.click();
			URL.revokeObjectURL(url);
			setMsg("Download started. Open the file → Print → Save as PDF. No watermark.");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Payment not confirmed yet.");
		} finally {
			setBusy(false);
		}
	}
	function updateJob(i, patch) {
		const experience = [...cv.experience];
		experience[i] = {
			...experience[i],
			...patch
		};
		setCv({
			...cv,
			experience
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services",
					className: "text-sm text-mute",
					children: "← Services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-4xl",
					children: "Professional CV builder"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-mute",
					children: [
						"Premium professional layouts (executive, sales, HR, modern). Build, review on-screen, then pay the admin-set fee to download a clean CV with ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "no watermark" }),
						". Use it for LedgerlinePress job applications or external employers. Download price:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: priceLabel })
					]
				}),
				adsEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
						placement: "jobs",
						slotIndex: 0,
						className: "rounded-xl border border-line bg-card px-3 py-3"
					})
				}) : null,
				step === "edit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded border border-line bg-card p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-xl",
									children: "ATS optimization"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Check how applicant tracking systems will read your CV, then paste a job description to align keywords."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
										disabled: atsBusy,
										onClick: () => void runAts(),
										children: atsBusy ? "Checking…" : "Run ATS score"
									})
								}),
								ats ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 bg-slate-50 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap items-end justify-between gap-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-bold uppercase tracking-wide text-slate-500",
													children: "ATS readiness"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-serif text-3xl font-bold text-slate-900",
													children: [
														ats.score,
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-lg text-slate-500",
															children: "/100"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ml-2 text-base font-semibold text-blue-800",
															children: ["Grade ", ats.grade]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm text-slate-600",
													children: ats.summary
												})
											] })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "mt-3 grid gap-2 sm:grid-cols-2",
											children: (ats.checks || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "rounded-lg border px-3 py-2 text-xs " + (c.pass ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-950"),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-semibold",
													children: [
														c.pass ? "✓" : "!",
														" ",
														c.label
													]
												}), !c.pass ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-1 block opacity-90",
													children: c.tip
												}) : null]
											}, c.id))
										}),
										(ats.nextSteps || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-bold uppercase text-slate-500",
												children: "Next steps"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "mt-1 list-disc pl-5 text-sm text-slate-700",
												children: ats.nextSteps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s }, i))
											})]
										}) : null,
										(ats.keywordHints || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-3 text-xs text-slate-500",
											children: ["Detected terms: ", ats.keywordHints.join(" · ")]
										}) : null
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-t border-line pt-3 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-slate-900",
											children: "Match a job description"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
											placeholder: "Job title (optional)",
											value: jobTitle,
											onChange: (e) => setJobTitle(e.target.value)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
											rows: 5,
											placeholder: "Paste the full job description / requirements from LedgerlinePress or any external site…",
											value: jobText,
											onChange: (e) => setJobText(e.target.value)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
											disabled: atsBusy,
											onClick: () => void runJobMatch(),
											children: atsBusy ? "Matching…" : "Score against this job"
										}),
										jobMatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-slate-200 bg-white p-4 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-semibold text-slate-900",
													children: [
														"Match ",
														jobMatch.score,
														"% · ",
														jobMatch.advice === "apply" ? "Ready to apply" : jobMatch.advice === "revamp" ? "Revamp recommended" : "Borderline"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-slate-600",
													children: jobMatch.message
												}),
												(jobMatch.missingKeywords || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-2 text-xs text-amber-800",
													children: ["Missing keywords to weave in: ", jobMatch.missingKeywords.slice(0, 12).join(", ")]
												}) : null,
												(jobMatch.matchedKeywords || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-1 text-xs text-emerald-800",
													children: ["Matched: ", jobMatch.matchedKeywords.slice(0, 12).join(", ")]
												}) : null,
												(jobMatch.suggestions || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
													className: "mt-2 list-disc pl-5 text-xs text-slate-700",
													children: jobMatch.suggestions.slice(0, 5).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: s.replace(/\*\*/g, "") }, i))
												}) : null
											]
										}) : null
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded border border-line bg-card p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-xl",
									children: "Choose a premium template"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Layouts inspired by professional executive, sales, and HR resumes. Preview free; download after payment."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: TEMPLATE_CHOICES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setCv({
											...cv,
											templateId: t.id
										}),
										className: "rounded-xl border p-3 text-left transition " + (cv.templateId === t.id ? "border-slate-900 bg-slate-900 text-white shadow-sm" : "border-line bg-white hover:border-slate-400"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-sm font-semibold",
											children: t.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-xs " + (cv.templateId === t.id ? "text-white/80" : "text-mute"),
											children: t.blurb
										})]
									}, t.id))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded border border-line bg-card p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-xl",
									children: "CV fonts & sizes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Choose how your CV looks. Subheadings (section titles like Experience) use the heading font and size."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Body font", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.themeFont || "Calibri",
												onChange: (e) => setCv({
													...cv,
													themeFont: e.target.value
												}),
												children: [
													"Calibri",
													"Arial",
													"Georgia",
													"Times New Roman",
													"Garamond",
													"Verdana",
													"Tahoma",
													"Segoe UI",
													"Helvetica",
													"Roboto",
													"Open Sans",
													"Lato",
													"Source Sans 3"
												].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: f,
													children: f
												}, f))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Heading font", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.themeHeadingFont || cv.themeFont || "Calibri",
												onChange: (e) => setCv({
													...cv,
													themeHeadingFont: e.target.value
												}),
												children: [
													"Calibri",
													"Arial",
													"Georgia",
													"Times New Roman",
													"Garamond",
													"Verdana",
													"Tahoma",
													"Segoe UI",
													"Helvetica",
													"Roboto",
													"Open Sans",
													"Lato",
													"Source Sans 3",
													"Playfair Display",
													"Merriweather"
												].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: f,
													children: f
												}, f))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Name size (pt)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 12,
												max: 28,
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.nameSizePt ?? 16,
												onChange: (e) => setCv({
													...cv,
													nameSizePt: Number(e.target.value) || 16
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Section heading size (pt)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 9,
												max: 16,
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.sectionSizePt ?? 10.5,
												onChange: (e) => setCv({
													...cv,
													sectionSizePt: Number(e.target.value) || 10.5
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Body text size (pt)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 8,
												max: 14,
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.bodySizePt ?? 10,
												onChange: (e) => setCv({
													...cv,
													bodySizePt: Number(e.target.value) || 10
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Line height", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 1.1,
												max: 2,
												step: .05,
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.lineHeight ?? 1.38,
												onChange: (e) => setCv({
													...cv,
													lineHeight: Number(e.target.value) || 1.38
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm",
											children: ["Section spacing (px)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 6,
												max: 28,
												className: "mt-1 w-full border border-line bg-paper px-2 py-2",
												value: cv.sectionSpacingPx ?? 14,
												onChange: (e) => setCv({
													...cv,
													sectionSpacingPx: Number(e.target.value) || 14
												})
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Full name",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.fullName,
										onChange: (e) => setCv({
											...cv,
											fullName: e.target.value
										}),
										placeholder: "GILBERT KIPKOECH"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Headline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.headline,
										onChange: (e) => setCv({
											...cv,
											headline: e.target.value
										}),
										placeholder: "ICT & Digital Systems Professional | 6+ Years Experience"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.email,
										onChange: (e) => setCv({
											...cv,
											email: e.target.value
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Phone",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.phone,
										onChange: (e) => setCv({
											...cv,
											phone: e.target.value
										}),
										placeholder: "+254 …"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Location",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.location,
										onChange: (e) => setCv({
											...cv,
											location: e.target.value
										}),
										placeholder: "Nairobi, Kenya"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "LinkedIn / portfolio (optional)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										value: cv.linkedin,
										onChange: (e) => setCv({
											...cv,
											linkedin: e.target.value
										})
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Professional summary (use **bold** for emphasis)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
								rows: 6,
								value: cv.summary,
								onChange: (e) => setCv({
									...cv,
									summary: e.target.value
								}),
								placeholder: "Insightful, results-driven professional whose **notable success** lies in…"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Skills profile (single line, separate with | )",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
								rows: 3,
								value: cv.skillsProfile,
								onChange: (e) => setCv({
									...cv,
									skillsProfile: e.target.value
								}),
								placeholder: "ICT Leadership | Systems & Network Administration | Excel & Microsoft 365 | …"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "Professional experience"
						}),
						cv.experience.map((job, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 border border-line p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold uppercase tracking-wider text-mute",
									children: ["Role ", i + 1]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
											placeholder: "Job title",
											value: job.title,
											onChange: (e) => updateJob(i, { title: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
											placeholder: "Company",
											value: job.company,
											onChange: (e) => updateJob(i, { company: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
											placeholder: "Location",
											value: job.location,
											onChange: (e) => updateJob(i, { location: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
												placeholder: "Start",
												value: job.start,
												onChange: (e) => updateJob(i, { start: e.target.value })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
												placeholder: "End / Present",
												value: job.end,
												onChange: (e) => updateJob(i, { end: e.target.value })
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Scope (metrics line)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										placeholder: "Team of 6 | 400+ daily transactions | 95% delivery-success target",
										value: job.scope,
										onChange: (e) => updateJob(i, { scope: e.target.value })
									})
								}),
								(job.sections || []).map((sec, si) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 border border-line/60 bg-paper/50 p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										placeholder: "Subsection heading (e.g. CARGO HANDLING, SHIPMENT PROCESSING & DATA ACCURACY)",
										value: sec.heading,
										onChange: (e) => {
											const sections = [...job.sections || []];
											sections[si] = {
												...sec,
												heading: e.target.value
											};
											updateJob(i, { sections });
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
										rows: 4,
										placeholder: "Bullets — one per line. Use **bold** at the start of a point.\n**Govern data integrity** across four live platforms…",
										value: (sec.bullets || []).join("\n"),
										onChange: (e) => {
											const sections = [...job.sections || []];
											sections[si] = {
												...sec,
												bullets: e.target.value.split("\n")
											};
											updateJob(i, { sections });
										}
									})]
								}, si)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
									onClick: () => updateJob(i, { sections: [...job.sections || [], {
										heading: "",
										bullets: [""]
									}] }),
									children: "+ Add subsection"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Tools & systems",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
										placeholder: "Freightware Online, Excel, Microsoft 365…",
										value: job.tools,
										onChange: (e) => updateJob(i, { tools: e.target.value })
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Select achievements (one per line, **bold** supported)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
										rows: 4,
										value: (job.achievements || []).join("\n"),
										onChange: (e) => updateJob(i, { achievements: e.target.value.split("\n") })
									})
								})
							]
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
							onClick: () => setCv({
								...cv,
								experience: [...cv.experience, emptyJob()]
							}),
							children: "+ Add role"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "Skills and competence"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Personal skills & attributes (one per line)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
								rows: 5,
								value: personalText,
								onChange: (e) => setPersonalText(e.target.value),
								placeholder: "**Leadership and management:** allocates work, covers shifts…"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Areas of expertise (single block, use | between topics)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none",
								rows: 3,
								value: cv.areasOfExpertise,
								onChange: (e) => setCv({
									...cv,
									areasOfExpertise: e.target.value
								}),
								placeholder: "Strategic Planning | ICT Leadership | Network Security | …"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "Education"
						}),
						cv.education.map((ed, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 border border-line p-4 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Qualification",
									value: ed.degree,
									onChange: (e) => {
										const education = [...cv.education];
										education[i] = {
											...ed,
											degree: e.target.value
										};
										setCv({
											...cv,
											education
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Institution",
									value: ed.school,
									onChange: (e) => {
										const education = [...cv.education];
										education[i] = {
											...ed,
											school: e.target.value
										};
										setCv({
											...cv,
											education
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Years",
									value: ed.year,
									onChange: (e) => {
										const education = [...cv.education];
										education[i] = {
											...ed,
											year: e.target.value
										};
										setCv({
											...cv,
											education
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Key areas / detail",
									value: ed.detail,
									onChange: (e) => {
										const education = [...cv.education];
										education[i] = {
											...ed,
											detail: e.target.value
										};
										setCv({
											...cv,
											education
										});
									}
								})
							]
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
							onClick: () => setCv({
								...cv,
								education: [...cv.education, {
									degree: "",
									school: "",
									year: "",
									detail: ""
								}]
							}),
							children: "+ Add education"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Languages (comma-separated)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
								value: langsText,
								onChange: (e) => setLangsText(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Certifications (comma-separated)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
								value: certsText,
								onChange: (e) => setCertsText(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "Referees"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: "Add referees if available. Leave blank to show “Available upon request.”"
						}),
						(cv.refereeList || []).map((ref, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 border border-line p-4 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Name",
									value: ref.name,
									onChange: (e) => {
										const refereeList = [...cv.refereeList || []];
										refereeList[i] = {
											...ref,
											name: e.target.value
										};
										setCv({
											...cv,
											refereeList
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Title",
									value: ref.title,
									onChange: (e) => {
										const refereeList = [...cv.refereeList || []];
										refereeList[i] = {
											...ref,
											title: e.target.value
										};
										setCv({
											...cv,
											refereeList
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Organisation",
									value: ref.organisation,
									onChange: (e) => {
										const refereeList = [...cv.refereeList || []];
										refereeList[i] = {
											...ref,
											organisation: e.target.value
										};
										setCv({
											...cv,
											refereeList
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Phone",
									value: ref.phone,
									onChange: (e) => {
										const refereeList = [...cv.refereeList || []];
										refereeList[i] = {
											...ref,
											phone: e.target.value
										};
										setCv({
											...cv,
											refereeList
										});
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
									placeholder: "Email",
									value: ref.email,
									onChange: (e) => {
										const refereeList = [...cv.refereeList || []];
										refereeList[i] = {
											...ref,
											email: e.target.value
										};
										setCv({
											...cv,
											refereeList
										});
									}
								})
							]
						}, i)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
							onClick: () => setCv({
								...cv,
								refereeList: [...cv.refereeList || [], {
									name: "",
									title: "",
									organisation: "",
									phone: "",
									email: ""
								}]
							}),
							children: "+ Add referee"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Fallback line (if no named referees)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
								value: cv.referees,
								onChange: (e) => setCv({
									...cv,
									referees: e.target.value
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
							disabled: busy,
							onClick: () => void doPreview(),
							children: "Preview CV"
						}),
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-claret",
							children: err
						}) : null
					]
				}),
				step === "preview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
								onClick: () => setStep("edit"),
								children: "Edit details"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
								disabled: busy,
								onClick: () => void createAndPay(),
								children: [
									"Continue to payment (",
									priceLabel,
									")"
								]
							})]
						}),
						ats ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700",
							children: [
								"ATS readiness ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [ats.score, "/100"] }),
								" (grade ",
								ats.grade,
								").",
								" ",
								ats.score < 70 ? "Improve flagged items before applying at scale." : "Structure looks solid for most ATS parsers."
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: "Preview shows a notice bar. Paid download has no watermark and matches this layout."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							title: "CV preview",
							className: "h-[75vh] w-full border border-line bg-white",
							srcDoc: previewHtml
						}),
						adsEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
							placement: "jobs",
							slotIndex: 1,
							className: "rounded-xl border border-line bg-card px-3 py-3"
						}) : null,
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-claret",
							children: err
						}) : null
					]
				}),
				step === "pay" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiPayStep, {
					priceLabel,
					orderId,
					token,
					payPhone,
					setPayPhone,
					busy,
					setBusy,
					msg,
					setMsg,
					err,
					setErr,
					paid,
					setPaid,
					unlockDownload,
					onBack: () => setStep("preview")
				})
			]
		})
	});
}
function MultiPayStep(props) {
	const [cfg, setCfg] = (0, import_react.useState)(null);
	const [method, setMethod] = (0, import_react.useState)("mpesa");
	const [bankRef, setBankRef] = (0, import_react.useState)("");
	const [usdtRef, setUsdtRef] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		(async () => {
			const { servicePaymentConfigFn, paymentMethodsForCountryFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			const c = await servicePaymentConfigFn();
			setCfg(c);
			let country = "DEFAULT";
			try {
				const geo = await fetch("https://ipapi.co/json/").then((r) => r.json());
				if (geo?.country_code) country = geo.country_code;
			} catch {}
			try {
				const pm = await paymentMethodsForCountryFn({ data: { country } });
				if (pm.methods?.length) {
					setCfg({
						...c,
						methods: pm.methods
					});
					setMethod(pm.methods[0]);
					return;
				}
			} catch {}
			if (c.methods?.length) setMethod(c.methods[0]);
		})();
	}, []);
	async function pollUntilPaid() {
		const { serviceOrderStatusFn, downloadCvHtmlFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
		let tries = 0;
		const poll = async () => {
			tries += 1;
			if ((await serviceOrderStatusFn({ data: { token: props.token } }))?.unlocked) {
				props.setPaid(true);
				props.setMsg("Payment confirmed. Your CV is downloading to this device and is being emailed to the address on your order (when SMTP is configured).");
				try {
					const res = await downloadCvHtmlFn({ data: { token: props.token } });
					const blob = new Blob([res.html], { type: "text/html;charset=utf-8" });
					const url = URL.createObjectURL(blob);
					const a = document.createElement("a");
					a.href = url;
					a.download = res.filename || "CV.html";
					a.rel = "noopener";
					document.body.appendChild(a);
					a.click();
					a.remove();
					URL.revokeObjectURL(url);
					props.setMsg("Payment confirmed — CV downloaded to your device. A copy is also emailed to you when mail is configured.");
				} catch {
					props.setMsg("Payment confirmed. Tap Download CV below if the file did not start automatically. A copy is emailed when mail is configured.");
				}
				return;
			}
			if (tries < 40) setTimeout(() => void poll(), 3e3);
			else props.setMsg("Still waiting for confirmation. You can retry Download once paid.");
		};
		setTimeout(() => void poll(), 3e3);
	}
	async function payMpesa() {
		props.setBusy(true);
		props.setErr("");
		props.setMsg("");
		try {
			const { initiateServicePaymentFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			await initiateServicePaymentFn({ data: {
				orderId: props.orderId,
				phone: props.payPhone
			} });
			props.setMsg("STK push sent. Enter your M-Pesa PIN. Download unlocks when payment is confirmed.");
			pollUntilPaid();
		} catch (ex) {
			props.setErr(ex instanceof Error ? ex.message : "M-Pesa STK failed.");
		} finally {
			props.setBusy(false);
		}
	}
	async function payPaypal() {
		props.setBusy(true);
		props.setErr("");
		props.setMsg("");
		try {
			const origin = window.location.origin;
			const { createPaypalServiceOrderFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			const res = await createPaypalServiceOrderFn({ data: {
				orderId: props.orderId,
				returnUrl: `${origin}/services/paypal-return`,
				cancelUrl: `${origin}/services/cv-builder`
			} });
			window.location.href = res.approveUrl;
		} catch (ex) {
			props.setErr(ex instanceof Error ? ex.message : "PayPal failed.");
			props.setBusy(false);
		}
	}
	async function submitBank() {
		props.setBusy(true);
		props.setErr("");
		props.setMsg("");
		try {
			const { submitManualPaymentRefFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			await submitManualPaymentRefFn({ data: {
				orderId: props.orderId,
				method: "bank",
				reference: bankRef
			} });
			props.setMsg("Bank reference submitted. The desk will confirm (or auto-confirm if matched). You can poll download.");
			pollUntilPaid();
		} catch (ex) {
			props.setErr(ex instanceof Error ? ex.message : "Could not save reference.");
		} finally {
			props.setBusy(false);
		}
	}
	async function submitUsdt() {
		props.setBusy(true);
		props.setErr("");
		props.setMsg("");
		try {
			const { submitManualPaymentRefFn } = await import("./api-functions-C-4pwt1W.js").then((n) => n.r);
			await submitManualPaymentRefFn({ data: {
				orderId: props.orderId,
				method: "usdt",
				reference: usdtRef
			} });
			props.setMsg("Crypto reference submitted. Waiting for desk confirmation.");
			pollUntilPaid();
		} catch (ex) {
			props.setErr(ex instanceof Error ? ex.message : "Could not save reference.");
		} finally {
			props.setBusy(false);
		}
	}
	const methods = cfg?.methods || ["mpesa"];
	const recv = cfg?.receiving;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-8 space-y-4 border border-line p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl",
				children: "Payment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-mute",
				children: [
					"Amount: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: props.priceLabel }),
					". After payment is confirmed, your CV downloads to this device and is emailed to the order address. M-Pesa and PayPal can confirm automatically."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: methods.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: method === m ? btnClass : btnLine,
					onClick: () => setMethod(m),
					children: m === "mpesa" ? "M-Pesa" : m === "paypal" ? "PayPal" : m === "bank" ? "Bank" : "USDT"
				}, m))
			}),
			method === "mpesa" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					recv?.mpesaTill || recv?.mpesaPaybill || recv?.mpesaPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							"Till: ",
							recv.mpesaTill || "—",
							" · Paybill: ",
							recv.mpesaPaybill || "—",
							recv.mpesaPaybillAccount ? ` (acc ${recv.mpesaPaybillAccount})` : "",
							" · Phone: ",
							recv.mpesaPhone || "—"
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "M-Pesa phone (2547XXXXXXXX)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: props.payPhone,
							onChange: (e) => props.setPayPhone(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
						disabled: props.busy || !props.orderId,
						onClick: () => void payMpesa(),
						children: "Pay with M-Pesa (STK)"
					})
				]
			}),
			method === "paypal" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "You will be redirected to PayPal to complete payment. Return here to download after confirmation."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
						disabled: props.busy || !props.orderId || !cfg?.paypalEnabled,
						onClick: () => void payPaypal(),
						children: "Pay with PayPal"
					}),
					!cfg?.paypalEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-claret",
						children: "PayPal is not configured by LedgerlinePress yet."
					}) : null
				]
			}),
			method === "bank" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					recv?.bankName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							recv.bankName,
							" · ",
							recv.bankAccountName,
							" · ",
							recv.bankAccountNumber,
							recv.bankBranch ? ` · ${recv.bankBranch}` : ""
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Transfer to the bank account published by the desk, then enter the reference below."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Bank transfer reference",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: bankRef,
							onChange: (e) => setBankRef(e.target.value),
							placeholder: "Bank ref / transaction code"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
						disabled: props.busy || !bankRef,
						onClick: () => void submitBank(),
						children: "Submit bank reference"
					})
				]
			}),
			method === "usdt" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: recv?.notes || "Send USDT to the wallet provided by the desk, then paste the transaction hash."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Transaction hash / reference",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none",
							value: usdtRef,
							onChange: (e) => setUsdtRef(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
						disabled: props.busy || !usdtRef,
						onClick: () => void submitUsdt(),
						children: "Submit crypto reference"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 border-t border-line pt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					disabled: props.busy || !props.token,
					onClick: () => void props.unlockDownload(),
					children: props.paid ? "Download again" : "Download CV (when paid)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnLine,
					onClick: props.onBack,
					children: "Back to preview"
				})]
			}),
			props.msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-green-800",
				children: props.msg
			}) : null,
			props.err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-claret",
				children: props.err
			}) : null
		]
	});
}
//#endregion
export { CvBuilderPage as component };

//# sourceMappingURL=cv-builder-C4m3E7cT.js.map