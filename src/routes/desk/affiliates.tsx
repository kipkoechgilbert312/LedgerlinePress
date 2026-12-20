import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { AffiliateNetworkAdmin } from "@/components/affiliate-network-admin";

export const Route = createFileRoute("/desk/affiliates")({
  head: () => ({ meta: [{ title: "Affiliate network · Desk" }, { name: "robots", content: "noindex" }] }),
  component: function DeskAffiliates() {
    return (
      <SiteFrame>
        <AffiliateNetworkAdmin />
      </SiteFrame>
    );
  },
});
