import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getVerifiedCompanyFn } from "./companies-public-function-BeNchs3v.js";
//#region src/routes/companies/$id.tsx
var $$splitComponentImporter = () => import("./_id-D8S3pHaM.js");
var Route = createFileRoute("/companies/$id")({
	loader: async ({ params }) => {
		try {
			return await getVerifiedCompanyFn({ data: { id: params.id } });
		} catch {
			return {
				company: null,
				jobs: []
			};
		}
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.company ? `${loaderData.company.name} · Verified employer · CareerBridge` : "Company · CareerBridge" }, {
		name: "description",
		content: (loaderData?.company?.about || "").slice(0, 160)
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_id-C_2_ZezS.js.map