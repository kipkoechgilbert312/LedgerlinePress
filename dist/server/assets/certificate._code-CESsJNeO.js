import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Gn as getCertificateFn, p as getHome } from "./api-functions-CFSt0ucL.js";
//#region src/routes/courses/certificate.$code.tsx
var $$splitComponentImporter = () => import("./certificate._code-s3PnL3cG.js");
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

//# sourceMappingURL=certificate._code-CESsJNeO.js.map