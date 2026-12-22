import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { i as relatedJobsAdFn } from "./ad-networks-BXrJoM4_.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./_slug-DrZ4AaOf.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
import { n as renderMarkdown } from "./markdown-editor-Bd4hBeom.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-XRMSWtdC.js";
//#region src/routes/jobs/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function JobDetailPage() {
	const { chrome, today, job, cvSettings } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [showPopup, setShowPopup] = (0, import_react.useState)(false);
	const [cvToken, setCvToken] = (0, import_react.useState)("");
	const [match, setMatch] = (0, import_react.useState)(null);
	const [cover, setCover] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (cvSettings?.popupEnabled && job) {
			const key = `ll-job-popup-${job.id}`;
			if (typeof sessionStorage !== "undefined" && !sessionStorage.getItem(key)) setShowPopup(true);
		}
	}, [job?.id, cvSettings?.popupEnabled]);
	(0, import_react.useEffect)(() => {
		if (user?.primaryEmail) setEmail(user.primaryEmail);
		if (user?.displayName) setName(user.displayName);
	}, [user?.primaryEmail, user?.displayName]);
	if (!job) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		today,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Job not found." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/jobs",
			children: "Back to jobs"
		})]
	});
	cvSettings?.applyMin;
	cvSettings?.revampBelow;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		today,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/jobs",
				className: "text-sm text-claret",
				children: "← All jobs"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [job.isUrgent || job.urgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white",
					children: "Urgent hire"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-teal-700/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-900",
					children: "Open role"
				}), job.isPremium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-900",
					children: "Featured"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-3xl text-ink sm:text-4xl",
				children: job.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-mute",
				children: [
					job.companyName,
					" · ",
					job.city,
					" · ",
					job.category,
					" · ",
					job.employmentType?.replace("_", " ")
				]
			}),
			job.salaryMin > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm font-semibold",
				children: [
					job.currency,
					" ",
					job.salaryMin,
					job.salaryMax ? ` – ${job.salaryMax}` : ""
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-body mt-8",
				dangerouslySetInnerHTML: { __html: renderMarkdown(job.description || "") }
			}),
			job.requirements ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-8 font-serif text-2xl",
				children: "Requirements"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-body mt-2",
				dangerouslySetInnerHTML: { __html: renderMarkdown(job.requirements) }
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-wider text-teal-800",
						children: "How to apply"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-serif text-2xl text-ink",
						children: "Application channels"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3",
						children: [
							(job.applyMode === "url" || job.applyMode === "both" || job.applyUrl) && job.applyUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: job.applyUrl,
								target: "_blank",
								rel: "noreferrer",
								className: btnClass + " inline-flex bg-teal-700 text-white no-underline",
								children: "Apply on employer site →"
							}) : null,
							(job.applyMode === "email" || job.applyMode === "both" || job.applyEmail) && job.applyEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-mute",
										children: "Email applications:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "font-semibold text-teal-800",
										href: `mailto:${job.applyEmail}?subject=${encodeURIComponent("Application: " + (job.title || ""))}`,
										children: job.applyEmail
									})
								]
							}) : null,
							job.applyPhone || job.applicationPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-mute",
										children: "Call / WhatsApp:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										className: "font-semibold text-teal-800",
										href: `tel:${job.applyPhone || job.applicationPhone}`,
										children: job.applyPhone || job.applicationPhone
									})
								]
							}) : null,
							job.applyInstructions || job.applicationInstructions ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-teal-100 bg-white/80 p-3 text-sm text-ink",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-teal-900",
									children: "Instructions from the poster"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 whitespace-pre-wrap text-mute",
									children: job.applyInstructions || job.applicationInstructions
								})]
							}) : null,
							!job.applyUrl && !job.applyEmail && !job.applyPhone && !job.applicationPhone && !job.applyInstructions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mute",
								children: "Follow the requirements above and submit using the contact details published by the employer. Application method will appear here when the poster adds one."
							}) : null
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold uppercase tracking-wide text-mute",
						children: "Share"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600",
						href: `https://wa.me/?text=${encodeURIComponent((job.title || "") + " " + (typeof window !== "undefined" ? window.location.href : ""))}`,
						target: "_blank",
						rel: "noreferrer",
						children: "WhatsApp"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600",
						href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(job.title || "")}&url=${encodeURIComponent("https://www.ledgerlinepress.com/jobs/" + (job.slug || ""))}`,
						target: "_blank",
						rel: "noreferrer",
						children: "X"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600",
						href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://www.ledgerlinepress.com/jobs/" + (job.slug || ""))}`,
						target: "_blank",
						rel: "noreferrer",
						children: "Facebook"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold hover:border-teal-600",
						onClick: () => {
							try {
								navigator.clipboard.writeText(window.location.href);
							} catch {}
						},
						children: "Copy link"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "mt-8 rounded-2xl border border-line bg-card p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-wider text-claret",
						children: "Career services"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-serif text-xl text-ink",
						children: "Strengthen your application materials"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: "Competitive roles often receive hundreds of applications. A polished CV and tailored cover letter help hiring managers see your fit quickly."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/services/cv-builder",
							search: { job: job.slug },
							className: btnClass + " bg-claret text-white no-underline",
							children: "Professional CV builder"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/services/cover-letter",
							className: btnLine + " no-underline",
							children: "Cover letter service"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelatedJobsUnit, { job }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {
				placement: "job_detail",
				kind: "job",
				category: job.category || "jobs",
				title: job.title,
				excludeIds: [job.id],
				heading: "More opportunities & career reads"
			})
		]
	});
}
function RelatedJobsUnit({ job }) {
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const list = await relatedJobsAdFn({ data: {
					category: job.category || "",
					title: job.title,
					excludeId: job.id,
					limit: 4
				} });
				setItems(list || []);
			} catch {
				setItems([]);
			}
		})();
	}, [
		job.id,
		job.category,
		job.title
	]);
	if (!items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "mt-10 rounded-2xl border border-line bg-card p-5 shadow-sm",
		"aria-label": "Related jobs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-teal-800",
				children: "Related & similar roles"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-1 font-serif text-2xl text-ink",
				children: "You may also like"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 divide-y divide-line",
				children: items.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs/$slug",
						params: { slug: j.slug },
						className: "font-semibold text-ink hover:text-teal-800",
						children: j.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							j.companyName,
							" · ",
							j.category || "—",
							" · ",
							j.city || "—",
							j.isUrgent || j.urgent ? " · Urgent" : ""
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs/$slug",
						params: { slug: j.slug },
						className: "text-xs font-semibold text-teal-800",
						children: "View →"
					})]
				}, j.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/jobs",
				className: "mt-3 inline-block text-sm font-semibold text-teal-800",
				children: "Browse all jobs →"
			})
		]
	});
}
//#endregion
export { JobDetailPage as component };

//# sourceMappingURL=_slug-CKSjndFq.js.map