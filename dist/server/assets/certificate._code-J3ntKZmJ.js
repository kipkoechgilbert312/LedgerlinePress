import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { t as getCertificateFn } from "./course-learning-function-DzeHlvT5.js";
//#region src/routes/courses/certificate.$code.tsx
var $$splitComponentImporter = () => import("./certificate._code-DL77_I9a.js");
var Route = createFileRoute("/courses/certificate/$code")({
	loader: async ({ params }) => {
		const [home, data] = await Promise.all([getHome(), getCertificateFn({ data: { code: params.code } })]);
		return {
			chrome: home.chrome,
			certificate: data.certificate,
			branding: data.branding
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `Certificate ${loaderData?.certificate?.certificate_code || ""} · Ledgerline` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=certificate._code-J3ntKZmJ.js.map