/**
 * BizConnect business studio — collapsible sidebar, no public chrome.
 */
import type { ReactNode } from "react";
import { StudioShell } from "@/components/studio-shell";

export type BizTab =
  | "overview"
  | "listings"
  | "add"
  | "leads"
  | "featured"
  | "profile"
  | "payments"
  | "guidelines";

const NAV: { id: BizTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "listings", label: "My listings", icon: "☰" },
  { id: "add", label: "Add business", icon: "+" },
  { id: "leads", label: "Enquiries", icon: "✉" },
  { id: "featured", label: "Featured", icon: "★" },
  { id: "profile", label: "Profile", icon: "☺" },
  { id: "payments", label: "Payouts & billing", icon: "💳" },
  { id: "guidelines", label: "Guidelines", icon: "📖" },
];

export function BizConnectStudioShell(shellProps: {
  active: BizTab;
  onTab: (t: BizTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  statusLabel?: string;
}) {
  return (
    <StudioShell
      {...shellProps}
      nav={NAV}
      brand="BizConnect"
      subtitle="Business Studio"
      shortName="BC"
      fallbackName="Business"
      verifiedLabel="Verified listing"
      actionLabel="+ Add business"
      onAction={() => shellProps.onTab("add")}
    />
  );
}
