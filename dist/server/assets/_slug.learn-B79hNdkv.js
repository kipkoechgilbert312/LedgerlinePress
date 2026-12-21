import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { c as markCoursePaidFn, d as startExamFn, l as markNoteCompleteFn, n as getCourseLearningFn, o as issueCertificateFn } from "./course-learning-function-B3kjBjY7.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { t as Route } from "./_slug.learn-B7npkJZp.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { t as MpesaStkPrompt } from "./mpesa-stk-prompt-C6E25coV.js";
import { t as PageAd } from "./page-ad-DkduxW3M.js";
//#region src/routes/courses/$slug.learn.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LearnPage() {
	const { chrome, learning: initial, methods, slug } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [learning, setLearning] = (0, import_react.useState)(initial);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function refresh() {
		try {
			const l = await getCourseLearningFn({ data: { slug } });
			setLearning(l);
		} catch (e) {
			setNote(String(e?.message || e));
		}
	}
	if (!learning?.course) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Course not found."
		})
	});
	const c = learning.course;
	const accessMode = c.access_mode || "pay_first";
	const price = c.price_cents || 0;
	async function markPaid() {
		if (!user) {
			setNote("Sign in first.");
			return;
		}
		setBusy(true);
		try {
			await markCoursePaidFn({ data: {
				courseId: c.id,
				method: "manual",
				paidCents: price
			} });
			setNote("Access granted. You can continue learning.");
			await refresh();
		} catch (e) {
			setNote(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	async function completeNote(noteId) {
		setBusy(true);
		try {
			await markNoteCompleteFn({ data: { noteId } });
			await refresh();
		} catch (e) {
			setNote(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	async function startExam(examId) {
		setBusy(true);
		try {
			const res = await startExamFn({ data: { examId } });
			window.location.href = `/courses/${slug}/exam/${res.attemptId}`;
		} catch (e) {
			setNote(String(e?.message || e));
			setBusy(false);
		}
	}
	async function getCert() {
		setBusy(true);
		try {
			const res = await issueCertificateFn({ data: { courseId: c.id } });
			if (res.certificate?.certificate_code) window.location.href = `/courses/certificate/${res.certificate.certificate_code}`;
		} catch (e) {
			setNote(String(e?.message || e));
			setBusy(false);
		}
	}
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: c.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mute",
					children: [
						(learning.notesCount ?? learning.notes?.length) || 0,
						" notes ·",
						" ",
						(learning.examsCount ?? learning.exams?.length) || 0,
						" exam(s)"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "courses" },
						className: "text-claret underline",
						children: "Click here to read how courses work"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: btnClass,
						children: "Register to continue"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "rounded-lg border border-line px-4 py-2 text-sm font-semibold",
						children: "Sign in"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "learn",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses/$slug",
					params: { slug },
					className: "text-sm text-claret",
					children: "← Course overview"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-claret",
					children: c.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mute",
					children: [
						"Mode: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: accessMode === "study_first" ? "Study first" : "Pay first" }),
						" · ",
						"Pass mark: ",
						c.pass_percent || 70,
						"%",
						price > 0 ? ` · KSh ${(price / 100).toLocaleString()}` : " · Free"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "courses" },
						className: "text-sm font-semibold text-claret underline",
						children: "Click here to read how it works →"
					})
				}),
				price > 0 && !learning.accessNotes && accessMode === "pay_first" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-xl border border-claret/30 bg-claret/5 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Payment required to unlock notes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: ["Methods: ", (methods || []).map((m) => m.method_code).join(", ") || "Contact LedgerlinePress"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							disabled: busy,
							onClick: () => void markPaid(),
							children: "Mark paid / unlock (after payment)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MpesaStkPrompt, {
								featureKey: "courses",
								amountCents: price,
								refId: c.id,
								description: "Course access",
								onPrompted: () => setNote("Complete the M-Pesa prompt on your phone. Access unlocks when payment confirms.")
							})
						})
					]
				}) : null,
				price > 0 && accessMode === "study_first" && learning.enrollment && !learning.enrollment.access_granted && !learning.enrollment.paid_cents ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 rounded-lg border border-line bg-card p-3 text-sm text-mute",
					children: [
						"You can study notes free. Pay before the certificate (and exam if LedgerlinePress requires).",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "font-semibold text-claret underline",
							disabled: busy,
							onClick: () => void markPaid(),
							children: "Unlock paid access"
						})
					]
				}) : null,
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-claret",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-8 font-serif text-xl",
					children: "Course notes"
				}),
				!learning.accessNotes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Unlock access to read notes."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "mt-3 space-y-2",
					children: [(learning.notes || []).map((n, i) => {
						const done = (learning.completedNoteIds || []).includes(n.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-mute",
									children: ["Lesson ", i + 1]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-sm",
									children: n.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-mute",
									children: [
										"~",
										n.estimated_minutes || 5,
										" min"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/courses/$slug/note/$noteId",
									params: {
										slug,
										noteId: n.id
									},
									className: "rounded border border-line px-3 py-1 text-xs font-semibold text-claret",
									children: "Read"
								}), !done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rounded bg-claret px-3 py-1 text-xs font-semibold text-paper",
									disabled: busy,
									onClick: () => void completeNote(n.id),
									children: "Mark done"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-green-700",
									children: "Completed"
								})]
							})]
						}, n.id);
					}), !learning.notes?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No notes published yet."
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-serif text-xl",
					children: "Exams"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						"Timed. Pass mark ",
						c.pass_percent || 70,
						"%.",
						" ",
						c.require_all_notes ? "Complete all notes first." : ""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-2",
					children: [(learning.exams || []).map((ex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-line bg-card p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: ex.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									ex.time_minutes || c.exam_time_minutes || 30,
									" minutes · Pass ",
									ex.pass_percent || c.pass_percent || 70,
									"%"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " mt-2",
								disabled: busy || !learning.accessExam || c.require_all_notes && !learning.notesDone,
								onClick: () => void startExam(ex.id),
								children: "Start timed exam"
							})
						]
					}, ex.id)), !learning.exams?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No exams yet. LedgerlinePress can add or auto-generate from notes."
					}) : null]
				}),
				(learning.attempts || []).filter((a) => a.status !== "in_progress").length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 text-sm text-mute",
					children: [
						"Recent attempts:",
						" ",
						learning.attempts.filter((a) => a.submitted_at).slice(0, 3).map((a) => `${a.score_percent}%${a.passed ? " (pass)" : ""}`).join(" · ")
					]
				}) : null,
				c.certificate_enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-claret",
							children: "Certificate"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: [
								"After notes + passing exam (min ",
								c.pass_percent || 70,
								"%), download your certificate stamped by the issuer set by LedgerlinePress."
							]
						}),
						learning.certificate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/courses/certificate/$code",
							params: { code: learning.certificate.certificate_code },
							className: btnClass + " mt-3 inline-block",
							children: "View / download certificate"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							disabled: busy,
							onClick: () => void getCert(),
							children: "Issue certificate"
						})
					]
				}) : null
			]
		})
	});
}
//#endregion
export { LearnPage as component };

//# sourceMappingURL=_slug.learn-B79hNdkv.js.map