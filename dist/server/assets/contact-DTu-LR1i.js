import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { M as messageFn, Nn as getSiteLocationFn } from "./api-functions-CuxPHAhH.js";
import { n as getSupportStatusFn } from "./verification-seo-function-X55mIbGO.js";
import { t as Route } from "./contact-CiaNY1Cr.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
//#region src/components/site-location-block.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** Map + address + contact when admin has configured them */
function SiteLocationBlock({ className = "" }) {
	const [loc, setLoc] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getSiteLocationFn().then(setLoc).catch(() => null);
	}, []);
	if (!loc) return null;
	const hasMap = loc.mapEmbedUrl || loc.lat && loc.lng;
	if (!loc.address && !loc.email && !loc.phone && !hasMap) return null;
	const mapsSrc = loc.mapEmbedUrl || (loc.lat && loc.lng ? `https://maps.google.com/maps?q=${encodeURIComponent(loc.lat + "," + loc.lng)}&z=15&output=embed` : loc.address ? `https://maps.google.com/maps?q=${encodeURIComponent(loc.address)}&z=15&output=embed` : "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `rounded-xl border border-line bg-card p-4 ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-lg text-claret",
				children: "Find us"
			}),
			loc.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm whitespace-pre-wrap",
				children: loc.address
			}) : null,
			loc.hours ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-mute",
				children: loc.hours
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-2 space-y-1 text-sm",
				children: [loc.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-mute",
					children: "Email: "
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-claret",
					href: `mailto:${loc.email}`,
					children: loc.email
				})] }) : null, loc.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-mute",
					children: "Phone: "
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-claret",
					href: `tel:${loc.phone}`,
					children: loc.phone
				})] }) : null]
			}),
			mapsSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-hidden rounded-lg border border-line aspect-video",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					title: "Map",
					src: mapsSrc,
					className: "h-full w-full border-0",
					loading: "lazy",
					referrerPolicy: "no-referrer-when-downgrade"
				})
			}) : null
		]
	});
}
//#endregion
//#region src/routes/contact.tsx?tsr-split=component
function ContactPage() {
	const data = Route.useLoaderData();
	const [support, setSupport] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getSupportStatusFn().then(setSupport).catch(() => null);
	}, []);
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [trap, setTrap] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/",
			className: "text-claret",
			children: "Home"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4",
			children: "Contact page temporarily unavailable."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-10 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteLocationBlock, { className: "lg:col-span-2" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-5xl",
						children: "Contact"
					}),
					support && !support.online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950",
						children: support.offlineMessage
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "story-body mt-4 whitespace-pre-wrap",
						children: data.body
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-6 space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "font-semibold",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "text-claret",
								href: `mailto:${data.chrome.contactEmail}`,
								children: data.chrome.contactEmail
							}) })] }),
							data.chrome.contactPhone && data.chrome.showContactPhone !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "font-semibold",
								children: "Phone"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "text-claret",
								href: `tel:${String(data.chrome.contactPhone).replace(/\s/g, "")}`,
								children: data.chrome.contactPhone
							}) })] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "font-semibold",
								children: "Desk"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: data.chrome.contactAddress })] })
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-4 border border-line bg-card p-5",
					onSubmit: (event) => {
						event.preventDefault();
						setError("");
						setNote("");
						messageFn({ data: {
							name,
							email,
							body,
							trap
						} }).then((res) => {
							if (!res.ok) setError(res.error);
							else {
								setNote(res.message);
								setName("");
								setEmail("");
								setBody("");
							}
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: name,
								onChange: (e) => setName(e.target.value),
								required: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Email",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								className: inputClass,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								required: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Message",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass,
								value: body,
								onChange: (e) => setBody(e.target.value),
								required: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "sr-only",
							tabIndex: -1,
							autoComplete: "off",
							value: trap,
							onChange: (e) => setTrap(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: "Send to the desk"
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-claret",
							children: error
						}) : null,
						note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: note
						}) : null
					]
				})
			]
		})
	});
}
//#endregion
export { ContactPage as component };

//# sourceMappingURL=contact-DTu-LR1i.js.map