import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { r as listOnboardingIntentsFn } from "./verification-seo-function-BsvW5vje.js";
//#region src/routes/onboarding.tsx
var $$splitComponentImporter = () => import("./onboarding-DqDWbulI.js");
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

//# sourceMappingURL=onboarding-B1iM9-w-.js.map