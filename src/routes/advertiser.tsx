import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserShell } from "@/components/advertiser-shell";
import { EmailVerifyBanner } from "@/components/email-verify-banner";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getMyAdsFn } from "@/lib/news/ad-advertiser";
import { AdNav, AdOverview, errText } from "@/components/ad-dashboard";
import { AdCampaignForm, type CampaignDraft } from "@/components/ad-campaign-form";
import { AdCampaignList } from "@/components/ad-campaign-list";
import { AdAnalytics } from "@/components/ad-analytics";
import { AdBillingPanel } from "@/components/ad-billing-panel";
import { AdBusinessForm } from "@/components/ad-business-form";
import { AdCreatives } from "@/components/ad-creatives";
import { AdSafeSection } from "@/components/ad-safe-section";
import { SupportThreads } from "@/components/support-threads";
import { btnClass } from "@/components/ui";

/**
 * Advertiser dashboard. Signed-out visitors are sent to sign in.
 * Everything an advertiser does lives here: overview, campaigns, new campaign,
 * billing, business details, support, analytics and creatives.
 */
export const Route = createFileRoute("/advertiser")({
  head: () => ({ meta: [{ title: "Advertiser dashboard · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: AdvertiserPortal,
});

const NAV: [string, string][] = [
  ["overview", "Overview"],
  ["campaigns", "Campaigns"],
  ["billing", "Billing"],
  ["profile", "Business"],
  ["support", "Support"],
  ["analytics", "Analytics"],
  ["creatives", "Creatives"],
];
const TITLES: Record<string, string> = {
  overview: "Overview",
  campaigns: "Campaigns",
  create: "New campaign",
  billing: "Billing",
  profile: "Business",
  support: "Support",
  analytics: "Analytics",
  creatives: "Creatives",
};

function AdvertiserPortal() {
  const { user, isPending } = useCurrentUserState();
  const [tab, setTab] = useState("overview");
  const [ads, setAds] = useState<any[]>([]);
  const [account, setAccount] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [draft, setDraft] = useState<CampaignDraft | null>(null);
  const [formKey, setFormKey] = useState(0);

  // Tabs are plain state, mirrored into the URL hash so links and refresh keep the tab.
  const show = useCallback((key: string) => {
    setTab(key);
    setMsg("");
    if (typeof window !== "undefined") window.history.replaceState(null, "", `#${key}`);
  }, []);

  useEffect(() => {
    const read = () => {
      const key = window.location.hash.slice(1);
      setTab(key in TITLES ? key : "overview");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // Not signed in: go to the advertiser sign-in page, never to the homepage.
  useEffect(() => {
    if (!isPending && !user) window.location.replace("/login/advertiser");
  }, [isPending, user]);

  const load = useCallback(async () => {
    const r: any = await getMyAdsFn();
    setAds(r?.ads || []);
    setAccount(r?.account || null);
    setLoaded(true);
    setError("");
  }, []);

  useEffect(() => {
    if (!user) return;
    load().catch((e) => {
      setError(errText(e));
      setLoaded(true);
    });
  }, [Boolean(user)]);

  // Pick up admin approvals and payments when the advertiser returns to the tab.
  useEffect(() => {
    if (!user) return;
    const refresh = () => {
      if (document.visibilityState === "visible") void load().catch(() => {});
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [Boolean(user), load]);

  const newCampaign = () => {
    setDraft(null);
    setFormKey((k) => k + 1);
    show("create");
  };
  const prefill = (d: CampaignDraft) => {
    setDraft(d);
    setFormKey((k) => k + 1);
    show("create");
  };

  const notice = account?.suspended
    ? "Your account is suspended. Your ads are not showing."
    : account?.verified
      ? "Verified advertiser"
      : "";

  const navTab = tab === "create" ? "campaigns" : tab;

  function renderTab() {
    switch (tab) {
      case "overview":
        return <AdOverview ads={ads} onNew={newCampaign} onOpen={show} />;
      case "create":
        return (
          <div className="space-y-4">
            <button type="button" className="text-sm underline" onClick={() => show("campaigns")}>← Back to campaigns</button>
            <AdCampaignForm
              key={formKey}
              draft={draft}
              defaultBusiness={account?.business_name || ""}
              onSaved={() => load().catch(() => {})}
            />
          </div>
        );
      case "campaigns":
        return (
          <AdCampaignList
            ads={ads}
            onNew={newCampaign}
            onPrefill={prefill}
            onChanged={async (m) => {
              await load();
              if (m) setMsg(m);
            }}
          />
        );
      case "billing":
        return <AdBillingPanel ads={ads} onChanged={() => load()} />;
      case "profile":
        return <AdBusinessForm account={account} notice={notice} onSaved={() => load()} />;
      case "support":
        return <SupportThreads />;
      case "analytics":
        return <AdAnalytics ads={ads} />;
      case "creatives":
        return <AdCreatives onUse={(image) => prefill({ image })} />;
      default:
        return null;
    }
  }

  return (
    <AdvertiserShell signedIn={Boolean(user)}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">{TITLES[tab] || "Overview"}</h1>
            <p className="text-sm text-mute">{account?.business_name || "Advertiser dashboard"}</p>
          </div>
          <button type="button" className={btnClass} onClick={newCampaign}>
            + New campaign
          </button>
        </header>

        {isPending ? (
          <p className="text-sm">Loading…</p>
        ) : !user ? (
          <p className="text-sm">
            Taking you to sign in. <a href="/login/advertiser" className="underline">Sign in</a>
          </p>
        ) : (
          <>
            {error ? <p role="alert" className="text-sm text-claret">{error}</p> : null}
            <EmailVerifyBanner />
            {msg ? <p role="status" className="text-sm text-ink">{msg}</p> : null}

            <div className="flex items-start gap-6">
              <AdNav tabs={NAV} tab={navTab} onPick={show} />
              <div className="min-w-0 flex-1">
                <AdSafeSection key={tab}>
                  {!loaded && !error ? <p className="text-sm text-mute">Loading your campaigns…</p> : renderTab()}
                </AdSafeSection>
              </div>
            </div>
          </>
        )}
      </div>
    </AdvertiserShell>
  );
}
