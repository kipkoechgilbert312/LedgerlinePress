import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { s as recordShareEventFn } from "./growth-function-DrvkoEHg.js";
//#region src/lib/news/growth-client.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function buildShareUrls(pageUrl, text) {
	const u = encodeURIComponent(pageUrl);
	const t = encodeURIComponent(text.slice(0, 200));
	return {
		whatsapp: `https://wa.me/?text=${t}%20${u}`,
		facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
		x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
		telegram: `https://t.me/share/url?url=${u}&text=${t}`,
		linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
		copy: pageUrl
	};
}
//#endregion
//#region src/components/share-buttons.tsx
/**
* Viral share bar — WhatsApp, Facebook, X, Telegram, copy link.
*/
var import_jsx_runtime = require_jsx_runtime();
function ShareButtons({ url, title, entityType, entityId, referralCode, className = "" }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const tagged = (source) => `${url}${url.includes("?") ? "&" : "?"}utm_source=${source}&utm_medium=share`;
	const share = (source) => buildShareUrls(tagged(source), title);
	const links = {
		whatsapp: share("whatsapp").whatsapp,
		facebook: share("facebook").facebook,
		x: share("x").x,
		telegram: share("telegram").telegram
	};
	async function track(channel) {
		try {
			await recordShareEventFn({ data: {
				entityType,
				entityId: entityId || "",
				channel,
				referralCode: referralCode || ""
			} });
		} catch {}
	}
	async function copy() {
		try {
			await navigator.clipboard?.writeText(url);
			setCopied(true);
			track("copy");
			setTimeout(() => setCopied(false), 2e3);
		} catch {
			setCopied(false);
		}
	}
	const btn = "inline-flex items-center rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold hover:border-claret/40";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-wrap gap-2 ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: btn,
				href: links.whatsapp,
				target: "_blank",
				rel: "noopener noreferrer",
				onClick: () => void track("whatsapp"),
				children: "WhatsApp"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: btn,
				href: links.facebook,
				target: "_blank",
				rel: "noopener noreferrer",
				onClick: () => void track("facebook"),
				children: "Facebook"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: btn,
				href: links.x,
				target: "_blank",
				rel: "noopener noreferrer",
				onClick: () => void track("x"),
				children: "X"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: btn,
				href: links.telegram,
				target: "_blank",
				rel: "noopener noreferrer",
				onClick: () => void track("telegram"),
				children: "Telegram"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btn,
				onClick: () => void copy(),
				children: copied ? "Copied" : "Copy link"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "self-center text-[10px] text-mute underline",
				onClick: () => {
					navigator.clipboard?.writeText(tagged("tiktok"));
					track("tiktok");
				},
				children: "Copy link for TikTok"
			})
		]
	});
}
//#endregion
export { ShareButtons as t };

//# sourceMappingURL=share-buttons-jf19ATCq.js.map