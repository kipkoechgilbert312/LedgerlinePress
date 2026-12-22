/**
 * Hope Stories Contributor Studio — collapsible sidebar, no public chrome.
 */
import type { ReactNode } from "react";
import { StudioShell } from "@/components/studio-shell";

export type HopeTab =
  | "overview"
  | "submit"
  | "stories"
  | "media"
  | "feedback"
  | "earnings"
  | "withdraw"
  | "profile"
  | "guidelines";

const NAV: { id: HopeTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "submit", label: "Share a story", icon: "✎" },
  { id: "stories", label: "My stories", icon: "☰" },
  { id: "media", label: "Media", icon: "🖼" },
  { id: "feedback", label: "Editorial notes", icon: "💬" },
  { id: "earnings", label: "Earnings", icon: "◈" },
  { id: "withdraw", label: "Withdrawals", icon: "↓" },
  { id: "profile", label: "Profile", icon: "☺" },
  { id: "guidelines", label: "Guidelines", icon: "📖" },
];

export function HopeStudioShell(shellProps: {
  active: HopeTab;
  onTab: (t: HopeTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  statusLabel?: string;
}) {
  return (
    <StudioShell
      {...shellProps}
      nav={NAV}
      subtitle="Hope Stories Studio"
      shortName="HS"
      fallbackName="Contributor"
      verifiedLabel="Verified contributor"
      actionLabel="+ Share a story"
      onAction={() => shellProps.onTab("submit")}
    />
  );
}
