import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-Bm_HFQTF.js";
import { r as listOnboardingIntentsFn } from "./verification-seo-function-DfHwzZPm.js";
//#region src/routes/onboarding.tsx
var $$splitComponentImporter = () => import("./onboarding-O4eEVjY0.js");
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

//# sourceMappingURL=onboarding-C-ZQM2mI.js.map