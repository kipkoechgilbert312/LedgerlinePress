import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as getPressReleaseFn } from "./press-wire-function-Ej3iFwH8.js";
import { t as Route } from "./_slug-BDdE3PUl.js";
//#region src/routes/press/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PressDetail() {
	const { slug } = Route.useParams();
	const [release, setRelease] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getPressReleaseFn({ data: { slug } }).then((r) => setRelease(r.release)).catch((e) => setError(e instanceof Error ? e.message : "Not found"));
	}, [slug]);
	if (error && !release) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/press",
			className: "mt-4 inline-block text-claret underline",
			children: "Back to wire"
		})]
	});
	if (!release) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-center text-mute",
		children: "Loading…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/press",
				className: "text-sm text-claret",
				children: "← Press wire"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-xs font-semibold uppercase tracking-wide text-mute",
				children: "Press release"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-display text-3xl font-semibold",
				children: release.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-mute",
				children: [release.companyName, release.publishedAt ? ` · ${String(release.publishedAt).slice(0, 10)}` : ""]
			}),
			release.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm font-medium leading-relaxed",
				children: release.summary
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "prose mt-6 max-w-none whitespace-pre-wrap text-sm leading-relaxed",
				children: release.body
			}),
			release.media?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid gap-2",
				children: release.media.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					loading: "lazy",
					decoding: "async",
					src: url,
					alt: "",
					className: "rounded-lg"
				}, i))
			}) : null
		]
	});
}
//#endregion
export { PressDetail as component };

//# sourceMappingURL=_slug-C5yZ8Og6.js.map