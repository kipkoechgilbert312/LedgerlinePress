import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { or as getCourseNoteFn, p as getHome } from "./api-functions-B-o5bB8W.js";
//#region src/routes/courses/$slug.note.$noteId.tsx
var $$splitComponentImporter = () => import("./_slug.note._noteId-CFh8nGW0.js");
var Route = createFileRoute("/courses/$slug/note/$noteId")({
	loader: async ({ params }) => {
		const home = await getHome();
		try {
			const data = await getCourseNoteFn({ data: { noteId: params.noteId } });
			return {
				chrome: home.chrome,
				...data,
				slug: params.slug,
				error: null
			};
		} catch (e) {
			return {
				chrome: home.chrome,
				note: null,
				course: null,
				slug: params.slug,
				error: String(e?.message || e)
			};
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug.note._noteId-CEngnCkC.js.map