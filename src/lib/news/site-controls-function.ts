import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./site-controls.server");

export const DASHBOARD_KEYS = [
  { key: "heartbridge", label: "HeartBridge / Advice" },
  { key: "reporters", label: "Community Reporters" },
  { key: "classifieds", label: "SokoHub / Classifieds" },
  { key: "jobs", label: "CareerBridge / Jobs" },
  { key: "courses", label: "StudyHub / Courses" },
  { key: "open_feed", label: "Open feed" },
  { key: "community", label: "Community" },
  { key: "earn", label: "Reader Rewards" },
  { key: "services", label: "Career services (CV builder)" },
  { key: "account", label: "Account dashboard" },
  { key: "employer", label: "Employer dashboard" },
] as const;

export const siteControlsPublicFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).siteControlsPublicFn());

export const siteControlsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).siteControlsAdminFn());

export const saveSiteControlsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<{
    registrationDisabled: boolean;
    allDashboardsDisabled: boolean;
    disabledDashboards: string[];
    maintenanceMode: boolean;
    maintenanceMessage: string;
    maintenanceStartsAt: string | null;
    maintenanceEndsAt: string | null;
    maintenanceNotifyMessage: string;
  }>) => d)
  .handler(async ({ data }) => (await server()).saveSiteControlsFn({ data }));

export const notifyMaintenanceEmailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).notifyMaintenanceEmailFn());

export const assertRegistrationAllowedFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).assertRegistrationAllowedFn());

export const troubleshootSiteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { action: "health" | "safe_update" | "restart_hint" }) => d)
  .handler(async ({ data }) => (await server()).troubleshootSiteFn({ data }));
