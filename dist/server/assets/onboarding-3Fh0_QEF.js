import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-xwkr_C8_.js";
import { r as listOnboardingIntentsFn } from "./verification-seo-function-xXYz72A2.js";
//#region src/routes/onboarding.tsx
var $$splitComponentImporter = () => import("./onboarding-DlavMShX.js");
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

//# sourceMappingURL=onboarding-3Fh0_QEF.js.map