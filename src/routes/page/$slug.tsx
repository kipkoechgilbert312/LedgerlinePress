import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";
import { getHome, getMePageDetailFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/page/$slug")({
  loader: async ({ params }) => {
    const [home, page] = await Promise.all([
      getHome().catch(() => ({ chrome: {} })),
      getMePageDetailFn({ data: { slug: params.slug } }).catch(() => null),
    ]);
    return {
      data: {
        chrome: (home as any)?.chrome,
        title: (page as any)?.title || params.slug,
        summary: (page as any)?.summary || "",
        body: (page as any)?.body || "",
      },
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.data?.title || "Page"} · LedgerlinePress` },
      { name: "description", content: loaderData?.data?.summary || "" },
    ],
  }),
  component: function PageSlug() {
    const { data } = Route.useLoaderData();
    return <InfoPage data={data as any} />;
  },
});
