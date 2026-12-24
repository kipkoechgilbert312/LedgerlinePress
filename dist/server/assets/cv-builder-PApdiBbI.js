import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { o as getServiceFn } from "./services-Dx4DrIIm.js";
import { gi as jobCvSettingsFn, p as getPage } from "./api-functions-C-4pwt1W.js";
//#region src/routes/services/cv-builder.tsx
var $$splitComponentImporter = () => import("./cv-builder-C4m3E7cT.js");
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

//# sourceMappingURL=cv-builder-PApdiBbI.js.map