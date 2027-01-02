import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserLayout } from "@/components/advertiser-layout";
import { AdWalletPanel } from "@/components/ad-wallet-panel";
import { AdActivationCard } from "@/components/ad-activation-card";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getMyAdsFn, myAdAccountStatusFn } from "@/lib/news/ad-advertiser";
import { AdOverview, errText, Panel } from "@/components/ad-dashboard";
import { AdCampaignForm, type CampaignDraft } from "@/components/ad-campaign-form";
import { AdCampaignList } from "@/components/ad-campaign-list";
import { AdAnalytics } from "@/components/ad-analytics";
import { AdBillingPanel } from "@/components/ad-billing-panel";
import { AdBusinessForm } from "@/components/ad-business-form";
import { AdCreatives } from "@/components/ad-creatives";
import { AdSafeSection } from "@/components/ad-safe-section";
import { SupportThreads } from "@/components/support-threads";

/**
 * Advertiser dashboard. Signed-out visitors are sent to sign in.
 * Every advertiser can use every tab; business details are kept on the Business tab.
 */
export const Route = createFileRoute("/advertiser")({
  head: () => ({ meta: [{ title: "Advertiser dashboard · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: AdvertiserPortal,
});

const TITLES: Record<string, [string, string]> = {
  overview: ["Overview", "How your campaigns are performing."],
  campaigns: ["Campaigns", "Every campaign, its stage and its results."],
  create: ["New campaign", "Choose a placement, upload your advert, pick dates and pay."],
  wallet: ["Wallet", "Add money and pay for campaigns."],
  billing: ["Billing", "Payments, invoices, refunds and prepaid campaigns."],
  profile: ["Business", "Your business details and contact information."],
  support: ["Support", "Ask us about a campaign or your account."],
  analytics: ["Analytics", "Views and clicks by day, with date and campaign filters."],
  creatives: ["Creatives", "Your uploaded adverts, ready to reuse."],
};

function AdvertiserPortal() {
  const { user, isPending } = useCurrentUserState();
  const [tab, setTab] = useState("overview");
  const [ads, setAds] = useState<any[]>([]);
  const [account, setAccount] = useState<any>(null);
  const [access, setAccess] = useState<any>(null);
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
    window.scrollTo({ top: 0 });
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
    const [r, st] = await Promise.all([getMyAdsFn(), myAdAccountStatusFn()]);
    setAds(r?.ads || []);
    setAccount(r?.account || null);
    setAccess(st);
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

  const notice = access?.stage === "suspended"
    ? "Suspended"
    : access?.active
      ? "Active account"
      : "Not active yet";

  const firstName = String(access?.contactPerson || user?.displayName || account?.business_name || "there").trim().split(/\s+/)[0];
  const active = Boolean(access?.active);

  const [title, baseSubtitle] = TITLES[tab] || TITLES.overview!;
  const subtitle = tab === "overview" ? `Welcome back, ${firstName}. ${baseSubtitle}` : baseSubtitle;
  const navTab = tab === "create" ? "campaigns" : tab;

  function renderTab() {
    switch (tab) {
      case "overview":
        return (
          <div className="adv-stack">
            {!active && access ? <AdActivationCard access={access} userId={user?.id || ""} onRefresh={() => load().catch(() => {})} /> : null}
            <AdOverview ads={ads} onNew={newCampaign} onOpen={show} />
          </div>
        );
      case "create":
        if (access && !active) {
          return (
            <div className="adv-stack">
              <button type="button" className="adv-btn-link adv-back" onClick={() => show("overview")}>← Back to overview</button>
              <AdActivationCard access={access} userId={user?.id || ""} onRefresh={() => load().catch(() => {})} />
            </div>
          );
        }
        return (
          <div className="adv-stack">
            <button type="button" className="adv-btn-link adv-back" onClick={() => show("campaigns")}>← Back to campaigns</button>
            <AdCampaignForm key={formKey} draft={draft} defaultBusiness={account?.business_name || ""} onSaved={() => load().catch(() => {})} />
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
      case "wallet":
        return <AdWalletPanel userId={user?.id || ""} />;
      case "billing":
        return <AdBillingPanel ads={ads} onChanged={() => load()} />;
      case "profile":
        return <AdBusinessForm account={account} notice={notice} onSaved={() => load()} />;
      case "support":
        return <Panel title="Your support tickets"><SupportThreads /></Panel>;
      case "analytics":
        return <AdAnalytics ads={ads} />;
      case "creatives":
        return <AdCreatives onUse={(image) => prefill({ image })} />;
      default:
        return null;
    }
  }

  return (
    <AdvertiserLayout
      active={navTab}
      onNavigate={show}
      onNewCampaign={newCampaign}
      businessName={account?.business_name || ""}
      signedIn={Boolean(user)}
      title={title}
      subtitle={subtitle}
      actions={
        user ? (
          <button type="button" className="adv-btn" onClick={newCampaign}>+ New campaign</button>
        ) : null
      }
    >
      {isPending ? (
        <p className="adv-muted">Loading…</p>
      ) : !user ? (
        <p className="adv-muted">
          Taking you to sign in. <a href="/login/advertiser">Sign in</a>
        </p>
      ) : (
        <div className="adv-stack">
          {error ? <p role="alert" className="adv-alert">{error}</p> : null}
          {msg ? <p role="status" className="adv-notice">{msg}</p> : null}
          <AdSafeSection key={tab}>
            {!loaded && !error && tab !== "support" && tab !== "create" ? <p className="adv-muted">Loading your campaigns…</p> : renderTab()}
          </AdSafeSection>
        </div>
      )}
    </AdvertiserLayout>
  );
}
