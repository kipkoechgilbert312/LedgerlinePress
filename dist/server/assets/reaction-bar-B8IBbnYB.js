import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { l as reactionCountsFn, t as REACTION_TYPES, u as toggleReactionFn } from "./engagement-extra-w7mXTK3G.js";
import { t as claimReaderEarnFn } from "./reader-earn-C-GRN8n_.js";
//#region src/components/earn-by-reading.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** Call after share / like / react to award the reader (once per article). */
async function tryClaimReaderAction(articleId, kind) {
	try {
		const res = await claimReaderEarnFn({ data: {
			articleId,
			kind
		} });
		if (res.ok) return res.message || "Earned.";
		return "";
	} catch {
		return "";
	}
}
//#endregion
//#region src/components/reaction-bar.tsx
var LABELS = {
	like: "👍",
	love: "❤️",
	wow: "😮",
	sad: "😢",
	angry: "😠",
	fire: "🔥"
};
function voterKey() {
	if (typeof window === "undefined") return "ssr";
	try {
		let k = localStorage.getItem("ll-voter");
		if (!k) {
			k = crypto.randomUUID();
			localStorage.setItem("ll-voter", k);
		}
		return k;
	} catch {
		return "anon";
	}
}
function ReactionBar({ articleId }) {
	const [counts, setCounts] = (0, import_react.useState)({});
	const [mine, setMine] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		reactionCountsFn({ data: { articleId } }).then((c) => setCounts(c || {})).catch(() => setCounts({}));
		try {
			const saved = localStorage.getItem(`ll-react-${articleId}`);
			if (saved) setMine(saved);
		} catch {}
	}, [articleId]);
	function onReact(r) {
		if (busy) return;
		setBusy(true);
		setNote("");
		({ ...counts });
		const prevMine = mine;
		setCounts((c) => {
			const next = { ...c };
			if (prevMine && next[prevMine]) next[prevMine] = Math.max(0, (next[prevMine] || 0) - 1);
			if (prevMine !== r) next[r] = (next[r] || 0) + 1;
			else next[r] = Math.max(0, (next[r] || 0) - 1);
			return next;
		});
		const nextMine = prevMine === r ? null : r;
		setMine(nextMine);
		try {
			if (nextMine) localStorage.setItem(`ll-react-${articleId}`, nextMine);
			else localStorage.removeItem(`ll-react-${articleId}`);
		} catch {}
		toggleReactionFn({ data: {
			articleId,
			reaction: r,
			voterKey: voterKey()
		} }).then((serverCounts) => {
			if (serverCounts && typeof serverCounts === "object") setCounts(serverCounts);
			tryClaimReaderAction(articleId, "react");
		}).catch(() => {
			setNote("Saved on this device. Sign in to sync across devices.");
		}).finally(() => setBusy(false));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			role: "group",
			"aria-label": "Reactions",
			children: REACTION_TYPES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: busy,
				"aria-pressed": mine === r,
				className: "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition " + (mine === r ? "border-claret bg-claret/10 text-claret" : "border-line bg-card hover:border-claret"),
				onClick: () => onReact(r),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": true,
					children: LABELS[r]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-mute",
					children: counts[r] || 0
				})]
			}, r))
		}), note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-mute",
			children: note
		}) : null]
	});
}
//#endregion
export { tryClaimReaderAction as n, ReactionBar as t };

//# sourceMappingURL=reaction-bar-B8IBbnYB.js.map