import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/info-page";
import { getPage } from "@/lib/news/api-functions";

export const Route = createFileRoute("/corrections")({
  loader: () => getPage({ data: "corrections" }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Corrections · Ledgerline" },
      { name: "description", content: loaderData?.summary ?? "How Ledgerline corrects the record." },
    ],
  }),
    component: function Page() {
    const data = Route.useLoaderData();
    if (!data) {
      return (
        <InfoPage
          data={{
            key: "page",
            title: "Ledgerline",
            summary: "",
            body: "This page is loading or temporarily unavailable. Please try again from the front page.",
            chrome: {
              siteName: "Ledgerline",
              tagline: "Press. Community. Progress.",
              contactEmail: "",
              contactPhone: "",
              contactAddress: "",
              adsEnabled: false,
              adsenseClient: "",
              adSlotHome: "",
              adSlotStory: "",
              adSlotRail: "",
              adNetworks: [],
              logoUrl: "/logo.svg",
              showLogo: true,
              showSiteName: true,
              showTagline: true,
              rates: { currency: "KES", post: 0, view: 0, like: 0, share: 0, comment: 0, referral: 0, payoutDay: 25, autoPayout: false, minPayout: 0 },
              minWords: 300,
              maxWords: 2500,
              allowVideos: true,
              autoApproveThreshold: 0,
              requirePhoneOtp: false,
              requireEmailVerify: false,
              categories: [],
              socialLinks: [],
            },
          }}
        />
      );
    }
    return <InfoPage data={data} />;
  },
});
