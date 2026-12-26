import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome, rr as getCertificateFn } from "./api-functions-woi-5jPn.js";
//#region src/routes/courses/certificate.$code.tsx
var $$splitComponentImporter = () => import("./certificate._code-BzwnqQw_.js");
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

//# sourceMappingURL=certificate._code-9wI0aroa.js.map