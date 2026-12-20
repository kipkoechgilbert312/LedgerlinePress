import { useEffect, useState } from "react";
import { AdminPhase4OwnershipPanel } from "@/components/admin-phase4-ownership-panel";
import {
  siteControlsAdminFn,
  saveSiteControlsFn,
  notifyMaintenanceEmailFn,
  troubleshootSiteFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export function AdminSiteControlsPanel() {
  const [c, setC] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setC(await siteControlsAdminFn());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  if (!c) return <p className="text-sm text-mute">Loading site controls…</p>;

  const disabled: string[] = c.disabledDashboards || [];

  return (
    <div className="max-w-2xl space-y-6">
      <AdminPhase4OwnershipPanel />
      <div>
        <h2 className="text-lg font-semibold">Site controls</h2>
        <p className="text-xs text-mute mt-1">
          Registration lock, dashboard view-only mode, scheduled maintenance emails, and troubleshoot tools.
          During maintenance only administrators can use the desk.
        </p>
      </div>

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h3 className="text-sm font-semibold">Registration</h3>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!c.registrationDisabled}
            onChange={(e) => setC({ ...c, registrationDisabled: e.target.checked })}
          />
          Disable all new registration
        </label>
      </section>

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h3 className="text-sm font-semibold">Dashboards</h3>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!c.allDashboardsDisabled}
            onChange={(e) => setC({ ...c, allDashboardsDisabled: e.target.checked })}
          />
          Disable actions on <strong>all</strong> user dashboards (view-only)
        </label>
        <p className="text-xs text-mute">Or select specific dashboards:</p>
        <div className="flex flex-wrap gap-2">
          {(c.dashboardCatalog || []).map((d: any) => {
            const on = disabled.includes(d.key);
            return (
              <label key={d.key} className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-xs">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => {
                    const next = on ? disabled.filter((k) => k !== d.key) : [...disabled, d.key];
                    setC({ ...c, disabledDashboards: next });
                  }}
                />
                {d.label}
              </label>
            );
          })}
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h3 className="text-sm font-semibold">Maintenance schedule</h3>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!c.maintenanceMode}
            onChange={(e) => setC({ ...c, maintenanceMode: e.target.checked })}
          />
          Maintenance mode is ON (public offline; admin desk only)
        </label>
        <textarea
          className={areaClass + " w-full"}
          rows={2}
          value={c.maintenanceMessage || ""}
          onChange={(e) => setC({ ...c, maintenanceMessage: e.target.value })}
          placeholder="Public maintenance message"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-xs">
            Starts at (ISO)
            <input
              className={inputClass + " mt-1 w-full"}
              value={c.maintenanceStartsAt || ""}
              onChange={(e) => setC({ ...c, maintenanceStartsAt: e.target.value })}
              placeholder="2026-10-28T02:00:00+03:00"
            />
          </label>
          <label className="text-xs">
            Ends at (ISO)
            <input
              className={inputClass + " mt-1 w-full"}
              value={c.maintenanceEndsAt || ""}
              onChange={(e) => setC({ ...c, maintenanceEndsAt: e.target.value })}
              placeholder="2026-10-28T06:00:00+03:00"
            />
          </label>
        </div>
        <textarea
          className={areaClass + " w-full"}
          rows={2}
          value={c.maintenanceNotifyMessage || ""}
          onChange={(e) => setC({ ...c, maintenanceNotifyMessage: e.target.value })}
          placeholder="Email body for users about the schedule"
        />
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void notifyMaintenanceEmailFn()
              .then((r) => setMsg(r.message))
              .catch((e) => setMsg(e instanceof Error ? e.message : "Notify failed"))
              .finally(() => setBusy(false));
          }}
        >
          Email users about maintenance
        </button>
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnClass + " bg-claret text-white"}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void saveSiteControlsFn({
              data: {
                registrationDisabled: c.registrationDisabled,
                allDashboardsDisabled: c.allDashboardsDisabled,
                disabledDashboards: c.disabledDashboards,
                maintenanceMode: c.maintenanceMode,
                maintenanceMessage: c.maintenanceMessage,
                maintenanceStartsAt: c.maintenanceStartsAt || null,
                maintenanceEndsAt: c.maintenanceEndsAt || null,
                maintenanceNotifyMessage: c.maintenanceNotifyMessage,
              },
            })
              .then(() => {
                setMsg("Site controls saved.");
                return load();
              })
              .catch((e) => setMsg(e instanceof Error ? e.message : "Save failed"))
              .finally(() => setBusy(false));
          }}
        >
          Save controls
        </button>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void troubleshootSiteFn({ data: { action: "health" } })
              .then((r) => setMsg(JSON.stringify((r as any).health?.checks || r, null, 0).slice(0, 400)))
              .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
              .finally(() => setBusy(false));
          }}
        >
          Troubleshoot health
        </button>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void troubleshootSiteFn({ data: { action: "safe_update" } })
              .then((r) => setMsg((r as any).message || "OK"))
              .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
              .finally(() => setBusy(false));
          }}
        >
          Safe system stamp
        </button>
        <button
          type="button"
          className={btnClass}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void troubleshootSiteFn({ data: { action: "restart_hint" } })
              .then((r) => setMsg((r as any).message || "OK"))
              .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
              .finally(() => setBusy(false));
          }}
        >
          Restart instructions
        </button>
      </div>
      {msg ? <p className="text-sm whitespace-pre-wrap text-teal-900">{msg}</p> : null}
    </div>
  );
}
