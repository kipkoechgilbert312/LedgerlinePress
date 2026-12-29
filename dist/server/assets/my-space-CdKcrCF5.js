import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { i as mySpaceList, n as SiteFrame, s as getMySpaceRolesFn } from "./site-frame-p84fnHUG.js";
//#region src/routes/my-space.tsx?tsr-split=component
/**
* My Space (decision 4): the page behind the contextual bottom-bar tab. It lists
* every role the reader holds, so no one is forced into a single role. Signed-out
* visitors see a sign-in prompt. Explore stays available to everyone.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MySpace() {
	const { user, isPending } = useCurrentUserState();
	const [roles, setRoles] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!user) {
			setRoles([]);
			return;
		}
		let cancelled = false;
		getMySpaceRolesFn().then((r) => {
			if (!cancelled) setRoles(Array.isArray(r) ? r : []);
		}).catch(() => {
			if (!cancelled) setRoles([]);
		});
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	const list = roles ? mySpaceList(roles) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-[900px] px-3 py-6 sm:px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl font-bold",
				children: "My Space"
			}),
			!user && !isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm text-neutral-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "font-semibold text-rose-700 underline",
					children: "Sign in"
				}), " to see your saved items, stories, jobs and events in one place."]
			}) : null,
			user && roles && list.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 grid gap-3 sm:grid-cols-2",
				children: list.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: d.href,
					className: "block h-full rounded-2xl border border-neutral-200 bg-white p-4 no-underline shadow-sm hover:border-rose-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs font-bold uppercase tracking-wide text-neutral-500",
						children: d.role
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block font-serif text-base font-bold text-neutral-900",
						children: d.label
					})]
				}) }, d.role))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-8 text-sm text-neutral-700",
				children: [
					"Every service stays available to everyone in",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explore-services",
						className: "font-semibold text-rose-700 underline",
						children: "Explore"
					}),
					"."
				]
			})
		]
	}) });
}
//#endregion
export { MySpace as component };

//# sourceMappingURL=my-space-CdKcrCF5.js.map