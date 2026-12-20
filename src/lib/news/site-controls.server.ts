/**
 * Site controls: registration lock, dashboard disable (view-only),
 * scheduled maintenance + email notify, admin-only during maintenance.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

async function requireAdmin(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select coalesce(role,'') as role from profiles where user_id = $1 or id = $1 limit 1`, [
    userId,
  ]);
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
  return { userId, role };
}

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

function parseDisabled(raw: unknown): string[] {
  try {
    const j = JSON.parse(text(raw) || "[]");
    return Array.isArray(j) ? j.map(String) : [];
  } catch {
    return [];
  }
}

export async function getSiteControls() {
  try {
    const rows = await q(
      `select registration_disabled, all_dashboards_disabled, disabled_dashboards,
              maintenance_mode, maintenance_message, maintenance_starts_at, maintenance_ends_at,
              maintenance_notify_sent, maintenance_notify_message
       from site_settings where id = 1 limit 1`,
    );
    const r = rows[0] || {};
    return {
      registrationDisabled: flag(r.registration_disabled),
      allDashboardsDisabled: flag(r.all_dashboards_disabled),
      disabledDashboards: parseDisabled(r.disabled_dashboards),
      maintenanceMode: flag(r.maintenance_mode),
      maintenanceMessage: text(r.maintenance_message),
      maintenanceStartsAt: text(r.maintenance_starts_at),
      maintenanceEndsAt: text(r.maintenance_ends_at),
      maintenanceNotifySent: flag(r.maintenance_notify_sent),
      maintenanceNotifyMessage: text(r.maintenance_notify_message),
    };
  } catch {
    return {
      registrationDisabled: false,
      allDashboardsDisabled: false,
      disabledDashboards: [] as string[],
      maintenanceMode: false,
      maintenanceMessage: "",
      maintenanceStartsAt: "",
      maintenanceEndsAt: "",
      maintenanceNotifySent: false,
      maintenanceNotifyMessage: "",
    };
  }
}

/** Public: is this dashboard key write-locked? */
export async function isDashboardWriteDisabled(key: string): Promise<boolean> {
  const c = await getSiteControls();
  if (c.allDashboardsDisabled) return true;
  return c.disabledDashboards.map((k) => k.toLowerCase()).includes(key.toLowerCase());
}

export const siteControlsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
  const c = await getSiteControls();
  // Never expose internal schedule details beyond what's needed for UX
  return {
    registrationDisabled: c.registrationDisabled,
    allDashboardsDisabled: c.allDashboardsDisabled,
    disabledDashboards: c.disabledDashboards,
    maintenanceMode: c.maintenanceMode,
    maintenanceMessage: c.maintenanceMessage,
    maintenanceStartsAt: c.maintenanceStartsAt,
    maintenanceEndsAt: c.maintenanceEndsAt,
  };
});

export const siteControlsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return { ...(await getSiteControls()), dashboardCatalog: DASHBOARD_KEYS };
  });

export const saveSiteControlsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: Partial<{
      registrationDisabled: boolean;
      allDashboardsDisabled: boolean;
      disabledDashboards: string[];
      maintenanceMode: boolean;
      maintenanceMessage: string;
      maintenanceStartsAt: string | null;
      maintenanceEndsAt: string | null;
      maintenanceNotifyMessage: string;
    }>) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const disabled = JSON.stringify(
      Array.isArray(data.disabledDashboards) ? data.disabledDashboards.map(String).slice(0, 40) : undefined,
    );
    await q(
      `update site_settings set
         registration_disabled = coalesce($1, registration_disabled),
         all_dashboards_disabled = coalesce($2, all_dashboards_disabled),
         disabled_dashboards = coalesce($3, disabled_dashboards),
         maintenance_mode = coalesce($4, maintenance_mode),
         maintenance_message = coalesce($5, maintenance_message),
         maintenance_starts_at = case when $6 = 'null' then null when $6 is null then maintenance_starts_at else $6::timestamptz end,
         maintenance_ends_at = case when $7 = 'null' then null when $7 is null then maintenance_ends_at else $7::timestamptz end,
         maintenance_notify_message = coalesce($8, maintenance_notify_message),
         updated_at = now()
       where id = 1`,
      [
        data.registrationDisabled == null ? null : data.registrationDisabled,
        data.allDashboardsDisabled == null ? null : data.allDashboardsDisabled,
        data.disabledDashboards == null ? null : disabled,
        data.maintenanceMode == null ? null : data.maintenanceMode,
        data.maintenanceMessage == null ? null : text(data.maintenanceMessage).slice(0, 2000),
        data.maintenanceStartsAt === null
          ? "null"
          : data.maintenanceStartsAt === undefined
            ? null
            : text(data.maintenanceStartsAt),
        data.maintenanceEndsAt === null
          ? "null"
          : data.maintenanceEndsAt === undefined
            ? null
            : text(data.maintenanceEndsAt),
        data.maintenanceNotifyMessage == null ? null : text(data.maintenanceNotifyMessage).slice(0, 4000),
      ],
    );
    return { ok: true, controls: await getSiteControls() };
  });

/** Email all known users about scheduled maintenance (best-effort). */
export const notifyMaintenanceEmailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const c = await getSiteControls();
    const subject = "Scheduled maintenance — LedgerlinePress";
    const body =
      c.maintenanceNotifyMessage ||
      c.maintenanceMessage ||
      `LedgerlinePress will undergo maintenance${c.maintenanceStartsAt ? ` from ${c.maintenanceStartsAt}` : ""}${c.maintenanceEndsAt ? ` until ${c.maintenanceEndsAt}` : ""}. Thank you for your patience.`;

    let emails: string[] = [];
    try {
      const rows = await q(
        `select distinct email from profiles where coalesce(email,'') <> '' and coalesce(email_opt_out,false) = false limit 5000`,
      );
      emails = rows.map((r) => text(r.email)).filter(Boolean);
    } catch {
      try {
        const rows = await q(`select distinct email from profiles where coalesce(email,'') <> '' limit 5000`);
        emails = rows.map((r) => text(r.email)).filter(Boolean);
      } catch {
        emails = [];
      }
    }

    let sent = 0;
    let failed = 0;
    try {
      const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
      for (const to of emails.slice(0, 2000)) {
        try {
          await sendAuthEmail({ to, subject, text: body, html: `<p>${body.replace(/\n/g, "<br/>")}</p>` });
          sent++;
        } catch {
          failed++;
        }
      }
    } catch {
      // Fallback: log only
      failed = emails.length;
    }
    await q(`update site_settings set maintenance_notify_sent = true, updated_at = now() where id = 1`);
    return {
      ok: true,
      message: `Maintenance notice processed. Attempted ${emails.length} addresses (${sent} accepted, ${failed} failed).`,
      sent,
      failed,
    };
  });

export const assertRegistrationAllowedFn = createServerFn({ method: "GET" }).handler(async () => {
  const c = await getSiteControls();
  if (c.registrationDisabled) {
    return { allowed: false, message: "New registration is temporarily disabled by LedgerlinePress." };
  }
  return { allowed: true, message: "" };
});

/** Call from dashboard mutations: throws if dashboard is view-only */
export async function assertDashboardWritable(dashboardKey: string) {
  if (await isDashboardWriteDisabled(dashboardKey)) {
    throw new Error(
      "This dashboard is view-only right now. LedgerlinePress has disabled actions on this dashboard.",
    );
  }
}

export const troubleshootSiteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { action: "health" | "safe_update" | "restart_hint" }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (data.action === "health") {
      const { getSystemHealth } = await import("./system");
      return { kind: "health", health: await getSystemHealth() };
    }
    if (data.action === "safe_update") {
      const { runSafeUpdate } = await import("./system");
      return { kind: "safe_update", ...(await runSafeUpdate("troubleshoot")) };
    }
    // Soft restart: process managers (PM2) typically restart on exit — we only document
    return {
      kind: "restart_hint",
      message:
        "Application soft-check completed. To fully restart the Node process, run on the VPS: npm run pm2:restart   or   pm2 restart ledgerline. Data was not modified.",
    };
  });
