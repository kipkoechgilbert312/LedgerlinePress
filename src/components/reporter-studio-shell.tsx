/**
 * Community Reporter Studio — collapsible sidebar, no public chrome.
 */
import type { ReactNode } from "react";
import { StudioShell } from "@/components/studio-shell";

export type ReporterTab =
  | "overview"
  | "submit"
  | "submissions"
  | "feedback"
  | "earnings"
  | "withdraw"
  | "profile"
  | "guidelines";

const NAV: { id: ReporterTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "submit", label: "Submit story", icon: "✎" },
  { id: "submissions", label: "My submissions", icon: "☰" },
  { id: "feedback", label: "Editorial feedback", icon: "💬" },
  { id: "earnings", label: "Earnings", icon: "◈" },
  { id: "withdraw", label: "Withdrawals", icon: "↓" },
  { id: "profile", label: "Profile", icon: "☺" },
  { id: "guidelines", label: "Handbook", icon: "📖" },
];

export function ReporterStudioShell(props: {
  active: ReporterTab;
  onTab: (t: ReporterTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  statusLabel?: string;
}) {
  return (
    <StudioShell
      {...props}
      nav={NAV}
      subtitle="Community Reporter Studio"
      shortName="CR"
      fallbackName="Reporter"
      verifiedLabel="Verified reporter"
      actionLabel="+ Submit story"
      onAction={() => props.onTab("submit")}
    />
  );
}
