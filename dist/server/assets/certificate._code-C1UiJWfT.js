import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome, rr as getCertificateFn } from "./api-functions-B-o5bB8W.js";
//#region src/routes/courses/certificate.$code.tsx
var $$splitComponentImporter = () => import("./certificate._code-Bs6tbVbE.js");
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

//# sourceMappingURL=certificate._code-C1UiJWfT.js.map