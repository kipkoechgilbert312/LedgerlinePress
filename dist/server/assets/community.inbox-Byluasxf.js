import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-o5bB8W.js";
//#region src/routes/community.inbox.tsx
var $$splitComponentImporter = () => import("./community.inbox-BrxAQJVd.js");
var Route = createFileRoute("/community/inbox")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Inbox · Community" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community.inbox-Byluasxf.js.map