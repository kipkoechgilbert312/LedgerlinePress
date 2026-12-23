import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { a as getServiceFn } from "./services-CZ-po4ES.js";
import { ai as jobCvSettingsFn, f as getPage } from "./api-functions-xwkr_C8_.js";
//#region src/routes/services/cv-builder.tsx
var $$splitComponentImporter = () => import("./cv-builder-nvUaMPL4.js");
var Route = createFileRoute("/services/cv-builder")({
	loader: async () => {
		const [service, page, cvSettings] = await Promise.all([
			getServiceFn({ data: { slug: "cv-builder" } }),
			getPage({ data: "about" }),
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

//# sourceMappingURL=cv-builder-BzItqksd.js.map