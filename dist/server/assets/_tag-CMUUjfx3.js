import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { n as getTagPageFn } from "./public-browse-function-BeZc89SF.js";
//#region src/routes/tag/$tag.tsx
var $$splitComponentImporter = () => import("./_tag-DCG2f5y0.js");
var Route = createFileRoute("/tag/$tag")({
	loader: async ({ params }) => {
		try {
			return await getTagPageFn({ data: { tag: params.tag } });
		} catch {
			return {
				chrome: null,
				tag: params.tag,
				stories: []
			};
		}
	},
	head: ({ loaderData }) => ({ meta: [{ title: `Tag: ${loaderData?.tag || ""} · LedgerlinePress` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_tag-CMUUjfx3.js.map