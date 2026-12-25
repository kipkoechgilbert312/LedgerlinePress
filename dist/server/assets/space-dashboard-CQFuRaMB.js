import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { n as deleteServiceFn, p as updateMySpaceFn, t as acceptSpaceTermsFn, u as saveServiceFn } from "./spaces-function-DhuszyX-.js";
import { t as Route } from "./space-dashboard-DucB73-j.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/space-dashboard/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dash() {
	const { chrome, mine, categories, terms } = Route.useLoaderData();
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [editSvc, setEditSvc] = (0, import_react.useState)(null);
	if (!mine) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold",
					children: "No space yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: "Request a paid space or log in with the owner account."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/space-request",
						search: {},
						className: btnClass,
						children: "Request a space"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: btnLine,
						children: "Log in"
					})]
				})
			]
		})
	});
	const { space, services, plan, stats, serviceCount, maxServices } = mine;
	const needsTerms = !space.termsAcceptedAt;
	async function acceptTerms() {
		setBusy(true);
		try {
			await acceptSpaceTermsFn();
			window.location.reload();
		} catch (e) {
			setNote(e instanceof Error ? e.message : "Failed");
		} finally {
			setBusy(false);
		}
	}
	async function saveProfile(e) {
		e.preventDefault();
		setBusy(true);
		setNote("");
		const fd = new FormData(e.currentTarget);
		try {
			await updateMySpaceFn({ data: {
				displayName: String(fd.get("displayName") || ""),
				tagline: String(fd.get("tagline") || ""),
				aboutMd: String(fd.get("aboutMd") || ""),
				city: String(fd.get("city") || ""),
				phone: String(fd.get("phone") || ""),
				email: String(fd.get("email") || ""),
				website: String(fd.get("website") || ""),
				logoUrl: String(fd.get("logoUrl") || ""),
				social: {
					whatsapp: String(fd.get("whatsapp") || ""),
					telegram: String(fd.get("telegram") || "")
				}
			} });
			setNote("Saved.");
		} catch (err) {
			setNote(err instanceof Error ? err.message : "Failed");
		} finally {
			setBusy(false);
		}
	}
	async function saveService(e) {
		e.preventDefault();
		if (!editSvc) return;
		setBusy(true);
		setNote("");
		const fd = new FormData(e.currentTarget);
		try {
			const res = await saveServiceFn({ data: {
				id: editSvc.id,
				title: String(fd.get("title") || ""),
				summary: String(fd.get("summary") || ""),
				bodyMd: String(fd.get("bodyMd") || ""),
				categoryId: String(fd.get("categoryId") || ""),
				priceCents: Math.round(Number(fd.get("price") || 0) * 100),
				priceLabel: String(fd.get("priceLabel") || ""),
				location: String(fd.get("location") || ""),
				coverUrl: String(fd.get("coverUrl") || ""),
				status: String(fd.get("status") || "draft")
			} });
			setNote(res.status === "pending" ? "Saved — pending review." : "Saved.");
			setEditSvc(null);
			window.location.reload();
		} catch (err) {
			setNote(err instanceof Error ? err.message : "Failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold",
						children: space.displayName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"Plan: ",
							plan?.name || space.planKey,
							" · ",
							space.status
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/spaces/$spaceSlug",
						params: { spaceSlug: space.slug },
						className: btnLine,
						children: "Public page"
					})]
				}),
				needsTerms ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Accept posting terms"
						}),
						terms ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap text-sm",
							children: String(terms.body_md || "")
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							disabled: busy,
							onClick: acceptTerms,
							children: "I accept"
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex gap-2 border-b border-line pb-2",
					children: [
						"overview",
						"services",
						"profile"
					].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-lg px-3 py-1.5 text-sm capitalize " + (tab === t ? "bg-claret text-white" : "border border-line"),
						onClick: () => setTab(t),
						children: t
					}, t))
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: note
				}) : null,
				tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-mute",
							children: "Services"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold",
							children: [serviceCount, maxServices > 0 ? ` / ${maxServices}` : ""]
						})]
					}), stats ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-mute",
							children: "Views (30d)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-2xl font-bold",
							children: stats.views30d
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-mute",
							children: "Clicks / enquiries"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-bold",
							children: [
								stats.clicks30d,
								" / ",
								stats.enquiries30d
							]
						})]
					})] }) : null]
				}) : null,
				tab === "services" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							disabled: needsTerms,
							onClick: () => setEditSvc({
								title: "",
								status: "draft"
							}),
							children: "Add service"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: s.title
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-mute",
										children: s.status
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnLine,
										onClick: () => setEditSvc(s),
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnLine,
										onClick: () => void deleteServiceFn({ data: s.id }).then(() => window.location.reload()),
										children: "Archive"
									})]
								})]
							}, s.id))
						}),
						editSvc ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: saveService,
							className: "mt-6 space-y-3 rounded-xl border border-line bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "title",
									className: inputClass,
									required: true,
									placeholder: "Title",
									defaultValue: editSvc.title || ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									name: "summary",
									className: areaClass,
									rows: 2,
									placeholder: "Summary",
									defaultValue: editSvc.summary || ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									name: "bodyMd",
									className: areaClass,
									rows: 5,
									placeholder: "Description",
									defaultValue: editSvc.bodyMd || ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											name: "categoryId",
											className: inputClass,
											defaultValue: editSvc.categoryId || "",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Category"
											}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: c.id,
												children: c.name
											}, c.id))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "price",
											type: "number",
											step: "0.01",
											className: inputClass,
											placeholder: "Price",
											defaultValue: editSvc.priceCents ? editSvc.priceCents / 100 : ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "priceLabel",
											className: inputClass,
											placeholder: "Price label",
											defaultValue: editSvc.priceLabel || ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "location",
											className: inputClass,
											placeholder: "Location",
											defaultValue: editSvc.location || ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											name: "coverUrl",
											className: inputClass,
											placeholder: "Cover image URL",
											defaultValue: editSvc.coverUrl || ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											name: "status",
											className: inputClass,
											defaultValue: editSvc.status || "draft",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "draft",
												children: "Draft"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "live",
												children: "Publish"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: btnClass,
										disabled: busy,
										children: "Save"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnLine,
										onClick: () => setEditSvc(null),
										children: "Cancel"
									})]
								})
							]
						}) : null
					]
				}) : null,
				tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: saveProfile,
					className: "mt-6 space-y-3 rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "displayName",
							className: inputClass,
							required: true,
							defaultValue: space.displayName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "tagline",
							className: inputClass,
							defaultValue: space.tagline,
							placeholder: "Tagline"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							name: "aboutMd",
							className: areaClass,
							rows: 4,
							defaultValue: space.aboutMd
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "city",
									className: inputClass,
									defaultValue: space.city,
									placeholder: "City"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "phone",
									className: inputClass,
									defaultValue: space.phone,
									placeholder: "Phone"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "email",
									className: inputClass,
									defaultValue: space.email,
									placeholder: "Email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "website",
									className: inputClass,
									defaultValue: space.website,
									placeholder: "Website"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "logoUrl",
									className: inputClass,
									defaultValue: space.logoUrl,
									placeholder: "Logo URL"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "whatsapp",
									className: inputClass,
									defaultValue: space.social.whatsapp || "",
									placeholder: "WhatsApp"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "telegram",
									className: inputClass,
									defaultValue: space.social.telegram || "",
									placeholder: "Telegram"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy,
							children: "Save profile"
						})
					]
				}) : null
			]
		})
	});
}
//#endregion
export { Dash as component };

//# sourceMappingURL=space-dashboard-CQFuRaMB.js.map