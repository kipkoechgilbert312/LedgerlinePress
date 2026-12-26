import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as initiateServicePaymentFn } from "./services-BDBAShu2.js";
import { r as money } from "./format-D6xgF70k.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { i as revampOrderStatusFn, r as placeOrderWithCvFn } from "./revamp-orders-function-oO4hOqE_.js";
//#region src/components/service-order-view.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Order page shared by every premium service. Layout, copy and pricing come from the
* service (admin-managed). Attachments appear only for services that accept them.
*/
function Description({ text }) {
	const out = [];
	let bullets = [];
	let steps = [];
	const flush = () => {
		if (bullets.length) {
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 space-y-3",
				children: bullets.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3 text-[16px] leading-relaxed text-slate-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2.5 h-2 w-2 shrink-0 rounded-full bg-rose-500",
						"aria-hidden": "true"
					}), b]
				}, i))
			}, `b${out.length}`));
			bullets = [];
		}
		if (steps.length) {
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-4 space-y-4",
				children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pt-1 text-[16px] leading-relaxed text-slate-700",
						children: s
					})]
				}, i))
			}, `s${out.length}`));
			steps = [];
		}
	};
	for (const raw of String(text || "").split("\n")) {
		const line = raw.trim();
		if (!line) {
			flush();
			continue;
		}
		if (line.startsWith("## ")) {
			flush();
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-10 font-serif text-2xl font-bold text-slate-950 first:mt-0",
				children: line.slice(3)
			}, `h${out.length}`));
		} else if (line.startsWith("- ")) bullets.push(line.slice(2));
		else if (/^\d+\.\s/.test(line)) steps.push(line.replace(/^\d+\.\s/, ""));
		else {
			flush();
			out.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-[16px] leading-relaxed text-slate-700",
				children: line
			}, `p${out.length}`));
		}
	}
	flush();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: out });
}
function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => resolve(String(r.result).split(",")[1] || "");
		r.onerror = () => reject(/* @__PURE__ */ new Error("Could not read the file."));
		r.readAsDataURL(file);
	});
}
var inp = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";
function ServiceOrderView({ service, chrome }) {
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [brief, setBrief] = (0, import_react.useState)("");
	const [file, setFile] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [order, setOrder] = (0, import_react.useState)(null);
	const [payPhone, setPayPhone] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!order || order.unlocked || !email) return;
		const t = window.setInterval(() => {
			revampOrderStatusFn({ data: {
				orderId: order.id,
				email
			} }).then((s) => {
				if (s) setOrder((o) => o ? {
					...o,
					...s
				} : o);
			}).catch(() => null);
		}, 6e3);
		return () => window.clearInterval(t);
	}, [
		order?.id,
		order?.unlocked,
		email
	]);
	if (!service) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-5 py-24 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl text-slate-950",
					children: "This service is not available"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-slate-600",
					children: "It may have been updated or withdrawn."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services",
					className: "mt-6 inline-block font-semibold text-rose-700",
					children: "See all services →"
				})
			]
		})
	});
	const svc = service;
	const onSale = svc.effectivePriceCents < svc.priceCents;
	const isRevamp = svc.serviceType === "cv_revamp";
	const acceptsFile = svc.allowAttachments !== false;
	const headline = svc.salesHeadline || svc.title;
	async function placeOrder(e) {
		e.preventDefault();
		setErr("");
		setNote("");
		if (acceptsFile && isRevamp && !file) return setErr("Attach your current CV so our editor can start as soon as payment is confirmed.");
		setBusy(true);
		try {
			const cvFile = acceptsFile && file ? {
				filename: file.name,
				mime: file.type,
				dataBase64: await fileToBase64(file)
			} : null;
			const o = await placeOrderWithCvFn({ data: {
				serviceId: svc.id,
				customerName: name,
				customerEmail: email,
				customerPhone: phone,
				brief,
				cvFile
			} });
			setOrder({
				id: String(o.id),
				status: String(o.status),
				amountCents: Number(o.amountCents) || 0,
				currency: String(o.currency || "KES"),
				unlocked: [
					"paid",
					"in_progress",
					"delivered"
				].includes(String(o.status)),
				cvAttached: Boolean(o.cvAttached)
			});
			setPayPhone(phone);
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "We could not place your order. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	async function payNow() {
		if (!order) return;
		setBusy(true);
		setErr("");
		try {
			const r = await initiateServicePaymentFn({ data: {
				orderId: order.id,
				phone: payPhone
			} });
			setNote(r?.message || "Check your phone and enter your M-Pesa PIN to approve the payment.");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Payment could not be started. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-rose-900 text-white",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto max-w-6xl px-5 py-14 sm:py-20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/services",
						className: "text-xs font-semibold uppercase tracking-widest text-white/60 no-underline hover:text-white",
						children: "← All services"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/90 ring-1 ring-white/20",
								children: svc.category
							}),
							svc.turnaroundText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/90 ring-1 ring-white/20",
								children: svc.turnaroundText
							}) : null,
							onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-neutral-900",
								children: svc.discountLabel || `Save ${svc.discountPercent}%`
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-5 max-w-3xl font-serif text-4xl font-bold leading-[1.1] sm:text-5xl",
						children: headline
					}),
					svc.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-2xl text-lg leading-relaxed text-white/80",
						children: svc.summary
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap items-end gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-4xl font-bold tabular-nums",
							children: money(svc.effectivePriceCents, svc.currency)
						}), onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-1 text-lg font-semibold text-white/50 line-through tabular-nums",
							children: money(svc.priceCents, svc.currency)
						}) : null]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1.35fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "space-y-12",
				children: [
					svc.salesPoints?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl font-bold text-slate-950",
							children: "What you get"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-5 grid gap-4 sm:grid-cols-2",
							children: svc.salesPoints.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3 text-[15px] leading-relaxed text-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white",
									children: "✓"
								}), h]
							}, h))
						})]
					}) : null,
					svc.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Description, { text: svc.body }) : null,
					svc.guarantee ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "flex gap-5 rounded-3xl border border-amber-200 bg-amber-50 p-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-2xl",
							children: "🛡️"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl font-bold text-slate-950",
							children: "Our promise to you"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-[15px] leading-relaxed text-slate-700",
							children: svc.guarantee
						})] })]
					}) : null,
					svc.faq?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-2xl font-bold text-slate-950",
						children: "Questions people ask before they order"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white",
						children: svc.faq.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "group px-6 py-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-950",
								children: [f.q, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xl text-rose-600 transition group-open:rotate-45",
									"aria-hidden": "true",
									children: "+"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-[15px] leading-relaxed text-slate-600",
								children: f.a
							})]
						}, f.q))
					})] }) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "lg:sticky lg:top-24 lg:self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1.5 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-500",
										children: "Your price"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 font-serif text-4xl font-bold tabular-nums text-slate-950",
										children: money(svc.effectivePriceCents, svc.currency)
									}),
									onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm font-semibold text-slate-400 line-through tabular-nums",
										children: money(svc.priceCents, svc.currency)
									}) : null
								] }), onSale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 rounded-full bg-rose-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white",
									children: svc.discountLabel || `Save ${svc.discountPercent}%`
								}) : null]
							}),
							svc.paymentNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-slate-600",
								children: svc.paymentNote
							}) : null,
							!order ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-6 space-y-4",
								onSubmit: (e) => void placeOrder(e),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Full name",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											maxLength: 120,
											value: name,
											onChange: (e) => setName(e.target.value),
											className: inp,
											autoComplete: "name"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Email (your order updates are sent here)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											required: true,
											maxLength: 190,
											value: email,
											onChange: (e) => setEmail(e.target.value),
											className: inp,
											autoComplete: "email"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "M-Pesa phone number",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: phone,
											maxLength: 20,
											inputMode: "tel",
											onChange: (e) => setPhone(e.target.value),
											className: inp,
											placeholder: "07xx xxx xxx"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: isRevamp ? "Target role and industry" : "Anything we should know",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 3,
											maxLength: 1500,
											value: brief,
											onChange: (e) => setBrief(e.target.value),
											className: inp,
											placeholder: isRevamp ? "e.g. Accounts officer, banking sector" : ""
										})
									}),
									acceptsFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: isRevamp ? "Attach your current CV" : "Attach a CV (optional)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "file",
												accept: ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
												onChange: (e) => {
													const f = e.target.files?.[0] || null;
													if (f && f.size > 4194304) {
														setErr("That file is larger than 4 MB. Please choose a smaller file.");
														e.target.value = "";
														setFile(null);
														return;
													}
													setErr("");
													setFile(f);
												},
												className: "block w-full text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-xs text-slate-500",
												children: file ? `Selected: ${file.name}` : "PDF or Word document, up to 4 MB."
											})]
										})
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: busy,
										className: "h-14 w-full rounded-full bg-gradient-to-r from-rose-600 to-orange-500 text-sm font-extrabold text-white shadow-xl transition hover:-translate-y-0.5 disabled:opacity-60",
										children: busy ? "Placing your order…" : svc.ctaLabel || "Order now"
									}),
									acceptsFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-center text-[11px] text-slate-500",
										children: "Attached files are only opened by our team after payment is confirmed."
									}) : null
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 space-y-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border p-5 " + (order.unlocked ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-900",
										children: order.unlocked ? "✓ Payment confirmed. Thank you." : "Complete your payment"
									}), !order.unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-sm text-slate-600",
											children: [
												"Pay ",
												money(order.amountCents, order.currency),
												" with M-Pesa. Reference ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "font-semibold",
													children: order.id.slice(0, 8)
												}),
												"."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: payPhone,
												onChange: (e) => setPayPhone(e.target.value),
												className: inp + " flex-1",
												placeholder: "07xx xxx xxx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => void payNow(),
												className: "h-11 shrink-0 rounded-full bg-emerald-600 px-5 text-sm font-bold text-white disabled:opacity-60",
												children: "Pay now"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-[11px] text-slate-500",
											children: "This page updates by itself once your payment is confirmed."
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-slate-700",
										children: order.cvAttached ? `Our editor has your CV and will send the finished work to ${email}.` : `Your order is being prepared. We will send the finished work to ${email}.`
									})]
								})
							}),
							note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm text-emerald-800",
								children: note
							}) : null,
							err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm text-rose-700",
								children: err
							}) : null
						]
					})]
				})
			})]
		})]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1.5 block text-xs font-semibold text-slate-700",
			children: label
		}), children]
	});
}
//#endregion
export { ServiceOrderView as t };

//# sourceMappingURL=service-order-view-v0L7FptG.js.map