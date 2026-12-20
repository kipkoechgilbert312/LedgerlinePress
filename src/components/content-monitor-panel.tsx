/**
 * Engagement + earnings charts + calendar — used on every user dashboard.
 */
import { DashboardAnalyticsSuite } from "@/components/dashboard-analytics-suite";

export function ContentMonitorPanel({
  title = "Analytics & engagement",
  defaultDays = 30,
  contentType,
  showEarnings = true,
}: {
  title?: string;
  defaultDays?: number;
  contentType?: string;
  showEarnings?: boolean;
}) {
  // contentType reserved for future filter; suite loads full owner analytics
  void contentType;
  void defaultDays;
  return <DashboardAnalyticsSuite title={title} showEarnings={showEarnings} />;
}
