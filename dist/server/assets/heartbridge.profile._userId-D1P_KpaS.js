import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { Cn as recordContactUnlockFn, hn as getHeartBridgeProfileFn, vn as likeHeartBridgeProfileFn } from "./api-functions-B-o5bB8W.js";
import { t as Route } from "./heartbridge.profile._userId-fcPLGjeu.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as RequireAuthButton } from "./require-auth-action-B7341EY0.js";
import { t as ReportActivityButton } from "./report-activity-D7qXe99f.js";
//#region src/routes/heartbridge.profile.$userId.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProfileDetailPage() {
	const { userId } = Route.useParams();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	async function load() {
		try {
			const res = await getHeartBridgeProfileFn({ data: { userId } });
			setData(res);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Not found");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [userId]);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-amber-800",
		children: error
	}) });
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute",
		children: "Loading…"
	}) });
	const p = data.profile;
	const price = ((data.unlockPriceCents || 1e4) / 100).toFixed(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/heartbridge/partners",
			className: "text-xs text-claret hover:underline",
			children: "← Find a Partner"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "aspect-[4/5] bg-sand",
				children: p.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.avatarUrl,
					alt: "",
					className: "h-full w-full object-cover object-[center_15%]"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-full items-center justify-center text-4xl text-mute",
					children: (p.displayName || "?")[0]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "font-serif text-2xl",
							children: [p.displayName, p.age ? `, ${p.age}` : ""]
						}), p.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800",
							children: "Verified"
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-mute",
						children: [[
							p.town,
							p.county,
							p.country
						].filter(Boolean).join(", "), p.occupation ? ` · ${p.occupation}` : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 whitespace-pre-wrap text-sm leading-relaxed",
						children: p.bio
					}),
					p.lookingFor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 rounded-xl bg-sand/50 p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-mute",
							children: "Looking for"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: p.lookingFor
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-1",
						children: [
							p.education ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-sand px-2 py-0.5 text-[11px]",
								children: p.education
							}) : null,
							p.occupation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-sand px-2 py-0.5 text-[11px]",
								children: p.occupation
							}) : null,
							p.intention ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-claret/10 px-2 py-0.5 text-[11px] text-claret",
								children: ["Seeking ", p.intention]
							}) : null,
							(p.tags || []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-sand px-2 py-0.5 text-[11px]",
								children: t
							}, t))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
							className: "rounded-xl border border-line py-3 text-sm",
							onClick: async () => {
								try {
									await likeHeartBridgeProfileFn({ data: { userId: p.userId } });
									setMsg("Liked");
								} catch (e) {
									setMsg(e instanceof Error ? e.message : "Sign in to like");
								}
							},
							children: "♥ Like Profile"
						}), data.contactUnlocked && data.contact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-900",
							children: [data.contact.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Phone: ", data.contact.phone] }) : null, data.contact.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Email: ", data.contact.email] }) : null]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RequireAuthButton, {
							className: btnClass + " bg-claret text-white py-3",
							onClick: async () => {
								try {
									const res = await recordContactUnlockFn({ data: {
										profileUserId: p.userId,
										amountCents: data.unlockPriceCents,
										method: "platform"
									} });
									setMsg("Contact unlocked.");
									setData((d) => ({
										...d,
										contactUnlocked: true,
										contact: res.contact
									}));
								} catch (e) {
									setMsg(e instanceof Error ? e.message : "Payment required");
								}
							},
							children: [
								"🔒 Unlock Contact · ",
								price,
								" KES"
							]
						})]
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-teal-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActivityButton, {
						targetType: "profile",
						targetId: p.userId,
						label: "Report suspicious activity",
						className: "mt-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-[11px] text-mute",
						children: "Contact details are never sent to your browser until LedgerlinePress confirms payment. Profile owners choose what may be unlocked."
					})
				]
			})]
		})]
	}) });
}
//#endregion
export { ProfileDetailPage as component };

//# sourceMappingURL=heartbridge.profile._userId-D1P_KpaS.js.map