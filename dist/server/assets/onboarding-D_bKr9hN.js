import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CWfW-hv-.js";
import { r as listOnboardingIntentsFn } from "./verification-seo-function-D1PCBBwL.js";
//#region src/routes/onboarding.tsx
var $$splitComponentImporter = () => import("./onboarding-CR_rvo_T.js");
var Route = createFileRoute("/onboarding")({
	loader: async () => {
		const [home, intents] = await Promise.all([getHome(), listOnboardingIntentsFn()]);
		return {
			chrome: home.chrome,
			intents: intents.intents
		};
	},
	head: () => ({ meta: [{ title: "Welcome · What are you looking for? · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=onboarding-D_bKr9hN.js.map