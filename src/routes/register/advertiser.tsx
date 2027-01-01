import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { AdvertiserAuth } from "@/components/advertiser-auth";

export const Route = createFileRoute("/register/advertiser")({
  head: () => ({ meta: [{ title: "Advertiser · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <SiteFrame>
      <div className="px-4 py-8"><AdvertiserAuth mode="register" /></div>
    </SiteFrame>
  ),
});
