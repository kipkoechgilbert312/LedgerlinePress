import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserShell } from "@/components/advertiser-shell";
import { AdvertiserAuth } from "@/components/advertiser-auth";

export const Route = createFileRoute("/register/advertiser")({
  head: () => ({ meta: [{ title: "Advertiser registration · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <AdvertiserShell signedIn={false}>
      <AdvertiserAuth mode="register" />
    </AdvertiserShell>
  ),
});
