import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";
import { getPage } from "@/lib/news/api-functions";

export const Route = createFileRoute("/guide")({
  loader: () => getPage({ data: "guide" }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Write for us · Ledgerline" },
      { name: "description", content: loaderData?.summary ?? "How Ledgerline pays writers." },
    ],
  }),
  component: function Guide() {
    const data = Route.useLoaderData();
    if (!data) return null;
    return <InfoPage data={data} showRates />;
  },
});
