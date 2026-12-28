import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { s as getServiceFn } from "./services-BXqsEK00.js";
import { Ni as jobCvSettingsFn, m as getPage } from "./api-functions-CBM3cqiq.js";
//#region src/routes/services/cv-builder.tsx
var $$splitComponentImporter = () => import("./cv-builder-BiCZ2TSD.js");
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

//# sourceMappingURL=cv-builder-K0tJQypW.js.map