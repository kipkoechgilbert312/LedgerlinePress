import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
//#region src/routes/entertainment/$id.tsx
var $$splitComponentImporter = () => import("./_id-CSDzBuS6.js");
var Route = createFileRoute("/entertainment/$id")({
	loader: async ({ params }) => {
		try {
			const { getEntertainmentPostFn } = await import("./api-functions-CuxPHAhH.js").then((n) => n.r);
			return await getEntertainmentPostFn({ data: { id: params.id } });
		} catch {
			return null;
		}
	},
	head: ({ loaderData }) => {
		const p = loaderData?.post || loaderData;
		const title = p?.title || "Entertainment";
		const desc = (p?.caption || title || "").slice(0, 200);
		const raw = p?.mediaUrl || p?.media_url || "/og.jpg";
		const origin = typeof process !== "undefined" && (process.env.SITE_URL || process.env.BETTER_AUTH_URL || process.env.PUBLIC_SITE_URL) || "";
		const abs = (u) => {
			if (!u) return "";
			if (String(u).startsWith("http")) return String(u);
			if (!origin) return String(u);
			return `${String(origin).replace(/\/$/, "")}${String(u).startsWith("/") ? u : `/${u}`}`;
		};
		const image = abs(String(raw));
		const url = abs(`/entertainment/${p?.id || ""}`);
		return { meta: [
			{ title: `${title} · Entertainment · LedgerlinePress` },
			{
				name: "description",
				content: desc
			},
			{
				property: "og:type",
				content: "article"
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: desc
			},
			{
				property: "og:url",
				content: url
			},
			{
				property: "og:image",
				content: image
			},
			{
				property: "og:image:secure_url",
				content: image
			},
			{
				property: "og:image:width",
				content: "1200"
			},
			{
				property: "og:image:height",
				content: "630"
			},
			{
				property: "og:image:alt",
				content: title
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: title
			},
			{
				name: "twitter:description",
				content: desc
			},
			{
				name: "twitter:image",
				content: image
			},
			{
				name: "twitter:image:alt",
				content: title
			}
		] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_id-tktlKr4l.js.map