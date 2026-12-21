import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { h as listScreeningQuestionsFn, v as submitScreeningAnswerFn } from "./employer-dashboard-function-Cy4W-qY3.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { r as RequireAuth } from "./gates-zGuhkLqV.js";
import { n as readDashCache, t as dashCacheKey } from "./dashboard-cache-JUQ_uebt.js";
import { r as DashboardShell } from "./dashboard-shell-CduUAAOp.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-VOdyGySW.js";
//#region src/lib/news/cv-seeker-employer-earn-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("7ed7dd77c40cb285d79144f61ca01b44f1def12b40f454e08552dcf1031adf78"));
createServerFn({ method: "GET" }).handler(createSsrRpc("aba5d86849fbe909e499f0d89a8c1fedcadc43aa95e3599c9728c7d353eeed78"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("6bcc3cbd79fa67a402f9e1856e78694403f0d30b72c90911d552c24dbc43b44a"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("a8bb075ce4b1d42277042ca791a6823dd52704910e85714024580db0c503947f"));
createServerFn({ method: "GET" }).handler(createSsrRpc("afd38f6f4c1eeb18e240a3d31b0f5cc324ff6fd00902b5bf83cc80b1804418ab"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("2898cbf0ece5a82089304b3bd516c530492078b597cd31e12e428c3d84665caf"));
var myCvsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("86c5ee12c37aa3fb6a30804a0f514319faa0460d3bcfacd29fda1e6dfb4e2279"));
createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("c804b705d013239f128162ca7eed1cf99740d96bda098c91aea508e149b77543"));
var startCvBoostFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("3c9850bed953bd5ae6612133a7dbb8f746da9a49a19008e4ac745e416f3a64d0"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("01b10328677ffcad8c3aacd4043e1a2acb20429b65432a78db9d31b5ccbf1c87"));
var listTopCvReviewsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c441baa78ff41cff28824df822c9e5bcf461ac3abe61d1a1fa63cd3a04d3eaa4"));
var startTopCvReviewOrderFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("68eabb9e7dc16ff343b8219724ab21205118bec04d7fd6db10300a945ce67030"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("2316f707afd4259f469d5ebf2326de8cc3ccfa1e5fd10997a15bddf1737c16c6"));
var seekerDashboardStatsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("5b2525a1010d1ce058f06e06206ed20431e3c27e82e5fc98ab942e05278a688a"));
//#endregion
//#region src/components/screening-attempt.tsx
/**
* Timed screening with anti-cheat event collection (blur, paste, visibility).
* Requires a real applicationId; one answer per question per application.
*/
var import_jsx_runtime = require_jsx_runtime();
function ScreeningAttempt({ jobId, applicationId }) {
	const [questions, setQuestions] = (0, import_react.useState)([]);
	const [idx, setIdx] = (0, import_react.useState)(0);
	const [answer, setAnswer] = (0, import_react.useState)("");
	const [left, setLeft] = (0, import_react.useState)(120);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const blurCount = (0, import_react.useRef)(0);
	const pasteCount = (0, import_react.useRef)(0);
	const tabHidden = (0, import_react.useRef)(0);
	const focusLossMs = (0, import_react.useRef)(0);
	const blurAt = (0, import_react.useRef)(null);
	const started = (0, import_react.useRef)(Date.now());
	(0, import_react.useEffect)(() => {
		if (!jobId || !applicationId) {
			setErr("Application is required to start screening.");
			setLoading(false);
			return;
		}
		setLoading(true);
		setErr("");
		listScreeningQuestionsFn({ data: { jobId } }).then((r) => {
			const list = Array.isArray(r) ? r : [];
			setQuestions(list);
			if (list[0]) setLeft(Number(list[0].time_limit_seconds) || 120);
			if (!list.length) setMsg("No screening questions for this job.");
		}).catch((e) => setErr(e instanceof Error ? e.message : "Could not load questions")).finally(() => setLoading(false));
	}, [jobId, applicationId]);
	(0, import_react.useEffect)(() => {
		const onBlur = () => {
			blurCount.current += 1;
			blurAt.current = Date.now();
		};
		const onFocus = () => {
			if (blurAt.current) {
				focusLossMs.current += Date.now() - blurAt.current;
				blurAt.current = null;
			}
		};
		const onVis = () => {
			if (document.hidden) tabHidden.current += 1;
		};
		const onPaste = () => {
			pasteCount.current += 1;
		};
		window.addEventListener("blur", onBlur);
		window.addEventListener("focus", onFocus);
		document.addEventListener("visibilitychange", onVis);
		document.addEventListener("paste", onPaste);
		return () => {
			window.removeEventListener("blur", onBlur);
			window.removeEventListener("focus", onFocus);
			document.removeEventListener("visibilitychange", onVis);
			document.removeEventListener("paste", onPaste);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!questions[idx]) return;
		setLeft(Number(questions[idx].time_limit_seconds) || 120);
		started.current = Date.now();
		const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1e3);
		return () => clearInterval(t);
	}, [idx, questions]);
	async function submit() {
		if (busy || done) return;
		const q = questions[idx];
		if (!q) return;
		if (!applicationId) {
			setErr("Application is required.");
			return;
		}
		const text = answer.trim();
		if (!text) {
			setErr("Please enter an answer.");
			return;
		}
		setBusy(true);
		setErr("");
		setMsg("");
		const timeTaken = Math.round((Date.now() - started.current) / 1e3);
		try {
			const r = await submitScreeningAnswerFn({ data: {
				questionId: q.id,
				jobId,
				applicationId,
				answer: text,
				timeTakenSeconds: timeTaken,
				blurCount: blurCount.current,
				pasteCount: pasteCount.current,
				tabHiddenCount: tabHidden.current,
				focusLossMs: focusLossMs.current
			} });
			setMsg(r?.flagged ? "Answer submitted. The employer may review integrity flags." : "Answer submitted.");
			setAnswer("");
			blurCount.current = 0;
			pasteCount.current = 0;
			tabHidden.current = 0;
			focusLossMs.current = 0;
			if (idx + 1 < questions.length) setIdx(idx + 1);
			else {
				setDone(true);
				setMsg("Screening complete. Thank you.");
			}
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Submit failed");
		} finally {
			setBusy(false);
		}
	}
	if (!applicationId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-red-700",
		children: "Screening requires a valid job application."
	});
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-mute",
		children: "Loading screening questions…"
	});
	if (err && !questions.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-red-700",
		children: err
	});
	if (!questions.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-mute",
		children: msg || "No screening questions."
	});
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm font-medium text-emerald-800",
		children: msg || "Screening complete."
	});
	const q = questions[idx];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-semibold",
					children: [
						"Question ",
						idx + 1,
						" of ",
						questions.length
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: left <= 10 ? "font-semibold text-red-700" : "text-mute",
					children: [left, "s left"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: q.question
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: inputClass + " min-h-[120px] w-full",
				value: answer,
				onChange: (e) => setAnswer(e.target.value.slice(0, 5e3)),
				placeholder: "Your answer",
				disabled: busy || left === 0,
				maxLength: 5e3
			}),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-red-700",
				children: err
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-emerald-800",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				disabled: busy || !answer.trim(),
				onClick: () => void submit(),
				children: busy ? "Submitting…" : left === 0 ? "Submit (time up)" : "Submit answer"
			})
		]
	});
}
//#endregion
//#region src/routes/seeker/dashboard.tsx?tsr-split=component
function SeekerDashboard() {
	const [stats, setStats] = (0, import_react.useState)(() => readDashCache(dashCacheKey("seeker")) || null);
	const [cvs, setCvs] = (0, import_react.useState)([]);
	const [reviews, setReviews] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		seekerDashboardStatsFn().then(setStats).catch(() => null);
		myCvsFn().then((r) => setCvs(r)).catch(() => null);
		listTopCvReviewsFn().then((r) => setReviews(r)).catch(() => null);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "Seeker dashboard",
		subtitle: "Applications, CV tools, and opportunities.",
		backHref: "/jobs",
		backLabel: "CareerBridge",
		dashboardKey: "account",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
			title: "Content & engagement",
			contentType: "job"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-gradient-to-b from-slate-50 to-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-line bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-4xl px-4 py-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-widest text-mute",
							children: "Job seeker"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-2xl text-claret",
							children: "Your career dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute mt-1",
							children: "Applications, CVs, boosts, and review-only top CV guides from LedgerlinePress."
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-4xl px-4 py-8 space-y-6",
				children: [
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-teal-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-mute",
									children: "Applications"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold",
									children: stats?.applicationsCount ?? "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-mute",
									children: "Your CVs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold",
									children: stats?.cvsCount ?? "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-mute",
									children: "Boosted CVs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold",
									children: stats?.boostedCount ?? "—"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-sm",
								children: "Your CVs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/cv/builder",
								className: "text-xs underline",
								children: "Create / edit CV"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 space-y-2 text-sm",
							children: [cvs.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap justify-between gap-2 border-b border-line py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: c.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-mute text-xs ml-2",
										children: c.label
									}),
									c.boost_until && new Date(c.boost_until) > /* @__PURE__ */ new Date() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-[10px] text-amber-700 uppercase",
										children: "Boosted"
									}) : null
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-xs underline",
									onClick: () => void startCvBoostFn({ data: { cvId: c.id } }).then((r) => setMsg(`Boost order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — pay to rank higher. Unboosted CVs stay visible.`)).catch((e) => setMsg(e?.message || "Failed")),
									children: "Boost visibility"
								})]
							}, c.id)), !cvs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-xs text-mute",
								children: [
									"No CV yet.",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/cv/builder",
										className: "underline",
										children: "Build one"
									})
								]
							}) : null]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-sm",
							children: "Applications"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2 text-sm",
							children: (stats?.applications || []).map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [a.company_logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: a.company_logo,
										alt: "",
										className: "h-8 w-8 rounded object-contain bg-white border"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-8 rounded bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: a.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-mute",
										children: [
											a.company_name,
											" · ",
											a.status
										]
									})] })]
								}), a.id && a.job_id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreeningAttempt, {
									jobId: String(a.job_id),
									applicationId: String(a.id)
								}) : null]
							}, a.id || i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border bg-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold text-sm",
								children: "Top CVs that helped candidates get hired"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute mt-1",
								children: [
									"Pay to ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "review" }),
									" structure and tips — not to download files. Rates set by LedgerlinePress."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-2",
								children: reviews.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex flex-wrap justify-between gap-2 text-sm border-b border-line py-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: r.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-mute ml-2",
										children: [
											r.label,
											" · ",
											r.hires_helped,
											" hires helped"
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: btnClass + " text-xs",
										onClick: () => void startTopCvReviewOrderFn({ data: { reviewId: r.id } }).then((o) => setMsg(`Review order ${o.orderId} · ${(o.amountCents / 100).toFixed(0)} KES — review only after payment.`)).catch((e) => setMsg(e?.message || "Failed")),
										children: [
											"Review (",
											(r.price_cents / 100).toFixed(0),
											" KES)"
										]
									})]
								}, r.id))
							})
						]
					})
				]
			})]
		})]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
	redirectTo: "/login/seeker",
	loadingLabel: "Opening seeker dashboard…",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeekerDashboard, {})
});
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=dashboard--HouGvJ-.js.map