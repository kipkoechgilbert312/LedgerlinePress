import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, r as areaClass } from "./ui-DouVoCoB.js";
import { Dn as toggleHeartBridgeLikeFn, En as shareHeartBridgeFn, Sn as reactHeartBridgeFn, Tn as reportHeartBridgeFn, gn as getHeartBridgeRequestFn, pn as addHeartBridgeCommentFn, wn as recordHeartBridgeUnlockFn, xn as reactHeartBridgeCommentFn } from "./api-functions-B-o5bB8W.js";
import { t as Route } from "./heartbridge._id-DhbFQiIr.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { n as RequireAuthGate, t as RequireAuthButton } from "./require-auth-action-B7341EY0.js";
import { t as ProfileAvatar } from "./profile-avatar-BskWsxOj.js";
import { t as ReportActivityButton } from "./report-activity-D7qXe99f.js";
//#region src/routes/heartbridge.$id.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HeartBridgeDetail() {
	const { id } = Route.useParams();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [comment, setComment] = (0, import_react.useState)("");
	const [replyTo, setReplyTo] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [reportOpen, setReportOpen] = (0, import_react.useState)(false);
	const [reportReason, setReportReason] = (0, import_react.useState)("");
	async function load() {
		setLoading(true);
		setError("");
		try {
			const res = await getHeartBridgeRequestFn({ data: { id } });
			setData(res);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load");
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [id]);
	async function submitComment(e) {
		e.preventDefault();
		setMsg("");
		try {
			await addHeartBridgeCommentFn({ data: {
				requestId: id,
				body: comment,
				parentId: replyTo || void 0
			} });
			setComment("");
			setReplyTo(null);
			setMsg("Comment posted.");
			load();
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not post comment");
		}
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center text-sm text-mute",
		children: "Loading…"
	}) });
	if (error || !data?.request) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-amber-800",
			children: error || "Not found"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/heartbridge",
			className: "mt-4 inline-block text-claret underline",
			children: "Back to Advice Corner"
		})]
	}) });
	const r = data?.request;
	const comments = data.comments || [];
	const top = comments.filter((c) => !c.parentId);
	const repliesOf = (pid) => comments.filter((c) => c.parentId === pid);
	const settings = data?.settings || null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/heartbridge",
				className: "text-xs text-claret hover:underline",
				children: "← Advice Corner"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
					src: r.authorAvatar,
					name: r.authorName,
					style: "half",
					size: "lg"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-claret/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-claret",
						children: r.kind === "reconciliation" ? "Reconciliation Request" : r.kind === "success" ? "Success Story" : "Advice Request"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-2xl text-ink md:text-3xl",
						children: r.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-mute",
						children: [
							"Posted by ",
							r.authorName,
							r.publishedAt ? ` · ${new Date(r.publishedAt).toLocaleString(void 0, {
								day: "numeric",
								month: "short",
								hour: "2-digit",
								minute: "2-digit"
							})}` : "",
							r.seeking ? ` · Seeking: ${r.seeking}` : "",
							r.category ? ` · ${r.category}` : ""
						]
					})
				] })]
			}),
			r.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 overflow-hidden rounded-2xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: r.imageUrl,
					alt: "",
					className: "max-h-80 w-full object-cover"
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "prose prose-sm mt-6 max-w-none text-ink",
				children: [r.isPaywalled && !r.unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-pre-wrap leading-relaxed",
					children: r.teaser
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-2xl border border-claret/30 bg-claret/5 p-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-lg text-claret",
							children: "Continue reading"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: "This story continues behind a small unlock. Support the community and read the full advice request."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-2xl font-semibold text-ink",
							children: [(r.unlockPriceCents / 100).toFixed(0), " KES"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-4 bg-claret text-white",
							onClick: async () => {
								try {
									await recordHeartBridgeUnlockFn({ data: {
										requestId: id,
										amountCents: r.unlockPriceCents,
										method: "platform"
									} });
									setMsg("Unlocked. Refreshing…");
									load();
								} catch (err) {
									setMsg(err instanceof Error ? err.message : "Payment required — complete checkout");
								}
							},
							children: "Unlock full story"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-[11px] text-mute",
							children: "Payments go through LedgerlinePress. Secure checkout."
						})
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-pre-wrap leading-relaxed",
					children: r.body
				}), r.kind === "success" && r.successOutcome ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase text-teal-800",
						children: "Outcome"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 whitespace-pre-wrap text-sm text-teal-900",
						children: r.successOutcome
					})]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-full border px-3 py-1 hover:border-claret hover:text-claret",
						onClick: async () => {
							try {
								await toggleHeartBridgeLikeFn({ data: { requestId: id } });
								load();
							} catch {
								setMsg("Sign in to like");
							}
						},
						children: ["♥ ", r.likes]
					}),
					[
						"heart",
						"support",
						"insight"
					].map((re) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-full border px-3 py-1 text-xs capitalize hover:border-claret",
						onClick: async () => {
							try {
								await reactHeartBridgeFn({ data: {
									requestId: id,
									reaction: re
								} });
								load();
							} catch {
								setMsg("Sign in to react");
							}
						},
						children: [re, data.reactions?.[re] ? ` ${data.reactions[re]}` : ""]
					}, re)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-full border px-3 py-1 hover:border-claret",
						onClick: async () => {
							try {
								await shareHeartBridgeFn({ data: { requestId: id } });
								if (navigator.share) await navigator.share({
									title: r.title,
									url: window.location.href
								});
								else {
									await navigator.clipboard.writeText(window.location.href);
									setMsg("Link copied");
								}
							} catch {}
						},
						children: "Share"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ml-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActivityButton, {
							targetType: "post",
							targetId: id,
							label: "Report suspicious activity"
						})
					})
				]
			}),
			reportOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 space-y-2 rounded-xl border p-3",
				onSubmit: async (e) => {
					e.preventDefault();
					try {
						await reportHeartBridgeFn({ data: {
							requestId: id,
							reason: reportReason
						} });
						setReportOpen(false);
						setReportReason("");
						setMsg("Report received. LedgerlinePress will review it.");
					} catch (err) {
						setMsg(err instanceof Error ? err.message : "Could not report");
					}
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: areaClass,
					rows: 2,
					placeholder: "Why are you reporting this?",
					value: reportReason,
					onChange: (e) => setReportReason(e.target.value),
					required: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: btnClass,
					children: "Submit report"
				})]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-teal-800",
				children: msg
			}) : null,
			settings?.adsEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				placement: "heartbridge_inline",
				className: "my-6"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-serif text-xl text-ink",
						children: ["Advice & comments · ", r.commentsCount]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-mute",
						children: "Be constructive. Replies welcome on every comment."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitComment,
						className: "mt-4 space-y-2",
						children: [
							replyTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									"Replying to a comment",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-claret underline",
										onClick: () => setReplyTo(null),
										children: "Cancel"
									})
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass,
								rows: 3,
								placeholder: "Offer advice or encouragement…",
								value: comment,
								onChange: (e) => setComment(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " bg-claret text-white",
								children: "Post advice"
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 space-y-4",
						children: top.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-9 w-9 shrink-0 overflow-hidden rounded-full bg-sand",
									children: c.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: c.authorAvatar,
										alt: "",
										className: "h-full w-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-full w-full items-center justify-center text-xs font-semibold text-mute",
										children: (c.authorName || "?")[0]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-ink",
											children: [
												c.authorName,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-normal text-mute",
													children: ["· ", new Date(c.createdAt).toLocaleString(void 0, { dateStyle: "medium" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 whitespace-pre-wrap text-sm",
											children: c.body
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1 flex gap-3 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "text-claret hover:underline",
													onClick: () => setReplyTo(c.id),
													children: "Reply"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RequireAuthButton, {
													className: "text-mute hover:text-claret",
													onClick: async () => {
														try {
															await reactHeartBridgeCommentFn({ data: {
																commentId: c.id,
																reaction: "like"
															} });
															load();
														} catch {}
													},
													children: ["♥ Like", c.likes ? ` ${c.likes}` : ""]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
													className: "text-mute hover:text-claret",
													onClick: async () => {
														try {
															await reactHeartBridgeCommentFn({ data: {
																commentId: c.id,
																reaction: "support"
															} });
															load();
														} catch {}
													},
													children: "Support"
												})
											]
										})
									]
								})]
							}), repliesOf(c.id).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-3 border-l-2 border-sand pl-4",
								children: repliesOf(c.id).map((rep) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-7 w-7 shrink-0 overflow-hidden rounded-full bg-sand",
										children: rep.authorAvatar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: rep.authorAvatar,
											alt: "",
											className: "h-full w-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex h-full w-full items-center justify-center text-[10px] font-semibold text-mute",
											children: (rep.authorName || "?")[0]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold",
											children: [
												rep.authorName,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-normal text-mute",
													children: ["· ", new Date(rep.createdAt).toLocaleString(void 0, { dateStyle: "medium" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 whitespace-pre-wrap text-sm",
											children: rep.body
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-[11px] text-claret hover:underline",
											onClick: () => setReplyTo(rep.id),
											children: "Reply"
										})
									] })]
								}, rep.id))
							}) : null]
						}, c.id))
					})
				]
			})
		]
	}) });
}
//#endregion
export { HeartBridgeDetail as component };

//# sourceMappingURL=heartbridge._id-DuT_NwgJ.js.map