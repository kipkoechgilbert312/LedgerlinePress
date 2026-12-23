import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { u as getLeadFormPublicFn } from "./phase2-completion-function-DC3z6GAl.js";
//#region src/routes/leads/$formId.tsx
var $$splitComponentImporter = () => import("./_formId-E1eTaMfI.js");
var Route = createFileRoute("/leads/$formId")({
	loader: async ({ params }) => {
		const [home, form] = await Promise.all([getHome(), getLeadFormPublicFn({ data: { formId: params.formId } }).catch(() => ({ form: null }))]);
		return {
			chrome: home.chrome,
			form: form.form,
			formId: params.formId
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_formId-Cv_IA6km.js.map