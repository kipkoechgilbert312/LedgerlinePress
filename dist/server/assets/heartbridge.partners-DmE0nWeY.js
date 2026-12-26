import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { bn as listHeartBridgeProfilesFn, vn as likeHeartBridgeProfileFn } from "./api-functions-CuxPHAhH.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { t as RequireAuthButton } from "./require-auth-action-BTk1C0e9.js";
import { t as ProfileAvatar } from "./profile-avatar-BskWsxOj.js";
import { t as ReportActivityButton } from "./report-activity-B9WEHwQ0.js";
//#region src/routes/heartbridge.partners.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FindPartnerPage() {
	const [profiles, setProfiles] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [gender, setGender] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		try {
			const res = await listHeartBridgeProfilesFn({ data: {
				q: q || void 0,
				gender: gender || void 0,
				limit: 36
			} });
			setProfiles(res.profiles || []);
		} catch {
			setProfiles([]);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [gender]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/heartbridge/home",
						className: "text-xs text-claret hover:underline",
						children: "← HeartBridge"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-3xl text-ink",
						children: "Find a Partner"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mute",
						children: "Serious singles seeking commitment. Contact details stay private until you unlock."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/heartbridge/dashboard",
					className: btnClass + " bg-claret text-white",
					children: "My profile"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-2",
				children: [[
					{
						id: "",
						label: "All"
					},
					{
						id: "woman",
						label: "Women"
					},
					{
						id: "man",
						label: "Men"
					}
				].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setGender(g.id),
					className: `rounded-full border px-3 py-1 text-xs ${gender === g.id ? "border-claret bg-claret/10 text-claret" : "border-line text-mute"}`,
					children: g.label
				}, g.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "ml-auto flex gap-2",
					onSubmit: (e) => {
						e.preventDefault();
						load();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Search town, name…",
						value: q,
						onChange: (e) => setQ(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Search"
					})]
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-mute",
				children: "Loading profiles…"
			}) : null,
			!loading && profiles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-12 text-center text-sm text-mute",
				children: [
					"No public profiles yet.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/heartbridge/dashboard",
						className: "text-claret underline",
						children: "Create yours"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
				children: profiles.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:border-claret/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-[4/5] bg-sand",
						children: p.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: p.avatarUrl,
							alt: "",
							className: "h-full w-full object-cover object-[center_15%]",
							loading: "lazy"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-full items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
								name: p.displayName,
								size: "xl",
								style: "full"
							})
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-serif text-xl text-ink",
									children: [p.displayName, p.age ? `, ${p.age}` : ""]
								}), p.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800",
									children: "Verified"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-0.5 text-xs text-mute",
								children: [[
									p.town,
									p.county,
									p.country
								].filter(Boolean).join(", "), p.occupation ? ` · ${p.occupation}` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 line-clamp-3 text-sm text-ink/90",
								children: p.bio || "Member of HeartBridge."
							}),
							p.tags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-1",
								children: [p.tags.slice(0, 4).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-sand px-2 py-0.5 text-[10px] text-mute",
									children: t
								}, t)), p.intention ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rounded-full bg-claret/10 px-2 py-0.5 text-[10px] text-claret",
									children: ["Seeking ", p.intention]
								}) : null]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActivityButton, {
									targetType: "profile",
									targetId: p.userId,
									label: "Report profile"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
									className: "rounded-xl border border-line py-2 text-center text-sm hover:border-claret",
									onClick: async () => {
										try {
											await likeHeartBridgeProfileFn({ data: { userId: p.userId } });
										} catch {}
									},
									children: "♥ Like Profile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/heartbridge/profile/$userId",
									params: { userId: p.userId },
									className: "rounded-xl border border-claret bg-claret/5 py-2 text-center text-sm text-claret",
									children: "View · Unlock"
								})]
							})
						]
					})]
				}, p.userId))
			})
		]
	}) });
}
//#endregion
export { FindPartnerPage as component };

//# sourceMappingURL=heartbridge.partners-DmE0nWeY.js.map