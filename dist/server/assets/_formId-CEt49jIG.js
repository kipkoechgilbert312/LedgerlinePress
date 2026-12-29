import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CFSt0ucL.js";
import { u as getLeadFormPublicFn } from "./phase2-completion-function-BZtKEUyv.js";
//#region src/routes/leads/$formId.tsx
var $$splitComponentImporter = () => import("./_formId-DivjE8J2.js");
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

//# sourceMappingURL=_formId-CEt49jIG.js.map