import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { s as getServiceFn } from "./services-BDBAShu2.js";
import { Oi as jobCvSettingsFn, m as getPage } from "./api-functions-B-o5bB8W.js";
//#region src/routes/services/cv-builder.tsx
var $$splitComponentImporter = () => import("./cv-builder-DgTLJmLU.js");
var Route = createFileRoute("/services/cv-builder")({
	loader: async () => {
		const [service, page, cvSettings] = await Promise.all([
			getServiceFn({ data: { slug: "cv-builder" } }).catch(() => null),
			getPage({ data: "about" }).catch(() => null),
			jobCvSettingsFn().catch(() => null)
		]);
		return {
			service,
			chrome: page?.chrome,
			adsEnabled: cvSettings?.cvBuilderAdsEnabled !== false
		};
	},
	head: () => ({ meta: [{ title: "CV builder · Ledgerline" }, {
		name: "description",
		content: "Build a professional executive-style CV. Preview free. Pay to download — no watermark."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=cv-builder-DS3sxYh4.js.map