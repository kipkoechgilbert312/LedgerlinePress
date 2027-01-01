import { AdminPlatformWalletPanel } from "@/components/admin-platform-wallet-panel";
import { AdminAiPartnersPanel } from "@/components/admin-ai-partners-panel";
import { AdminIntegrationsPanel } from "@/components/admin-integrations-panel";
import { AdminNavLayoutPanel } from "@/components/admin-nav-layout-panel";
import { AdminRegistrationGatesPanel } from "@/components/admin-registration-gates-panel";
import { AdminSelfServePanel } from "@/components/admin-self-serve-panel";
import { AdminMigrationsPanel } from "@/components/admin-migrations-panel";
/**
 * Super admin desk panel — role permissions, per-user overrides, dashboard feature toggles.
 */
import { useEffect, useState } from "react";
import {
  listRolePermissionsFn,
  setRolePermissionFn,
  setUserPermissionOverrideFn,
  assignStaffRoleFn,
  listDashboardFeaturesFn,
  setDashboardFeatureFn,
  growthAnalyticsFn,
} from "@/lib/news/growth-function";
import { STAFF_ROLES } from "@/lib/news/staff";
import { areaClass, btnClass, btnLine, inputClass, Field } from "@/components/ui";

const PERMISSION_KEYS = [
  "manage_staff",
  "limit_roles",
  "manage_settings",
  "manage_payments",
  "manage_users",
  "manage_content",
  "view_analytics",
  "manage_affiliates",
];

/* Migrations: <AdminMigrationsPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminNavLayoutPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminRegistrationGatesPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminIntegrationsPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminAiPartnersPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminPlatformWalletPanel />
      </section>
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminSelfServePanel /> in System tab */
export function SuperAdminPanel() {
  const [roles, setRoles] = useState<{ roleId: string; permissionKey: string; allowed: boolean }[]>([]);
  const [overrides, setOverrides] = useState<{ userId: string; permissionKey: string; allowed: boolean; note: string }[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [growth, setGrowth] = useState<any>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [targetUserId, setTargetUserId] = useState("");
  const [targetRole, setTargetRole] = useState("editor");
  const [overrideKey, setOverrideKey] = useState("manage_payments");
  const [overrideAllowed, setOverrideAllowed] = useState(false);
  const [overrideNote, setOverrideNote] = useState("");

  async function reload() {
    try {
      const [rp, feat, g] = await Promise.all([
        listRolePermissionsFn(),
        listDashboardFeaturesFn({ data: "" }),
        growthAnalyticsFn().catch(() => null),
      ]);
      setRoles(rp.roles || []);
      setOverrides(rp.overrides || []);
      setFeatures(feat || []);
      setGrowth(g);
    } catch (e: any) {
      setNote(String(e?.message || e));
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  async function toggleRolePerm(roleId: string, permissionKey: string, allowed: boolean) {
    setBusy(true);
    setNote("");
    try {
      await setRolePermissionFn({ data: { roleId, permissionKey, allowed } });
      setNote(`Updated ${roleId} · ${permissionKey}`);
      await reload();
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeature(dashboardKey: string, featureKey: string, enabled: boolean, label: string) {
    setBusy(true);
    try {
      await setDashboardFeatureFn({ data: { dashboardKey, featureKey, enabled, label } });
      setNote(`Feature ${dashboardKey}/${featureKey} ${enabled ? "on" : "off"}`);
      await reload();
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function assignRole(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    try {
      await assignStaffRoleFn({ data: { targetUserId, role: targetRole } });
      setNote(`Assigned ${targetRole} to ${targetUserId}`);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  async function saveOverride(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await setUserPermissionOverrideFn({
        data: {
          targetUserId,
          permissionKey: overrideKey,
          allowed: overrideAllowed,
          note: overrideNote,
        },
      });
      setNote("User override saved");
      await reload();
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  const roleIds = Array.from(new Set(roles.map((r) => r.roleId).filter((id) => id !== "super_admin")));
  const byDash: Record<string, typeof features> = {};
  for (const f of features) {
    (byDash[f.dashboardKey] ||= []).push(f);
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-line bg-card p-4">
        <AdminMigrationsPanel />
      </section>
      <div>
        <h2 className="font-serif text-xl text-claret">Super admin</h2>
        <p className="mt-1 text-sm text-mute">
          Limit admin powers, toggle dashboard modules, assign staff roles. Super admin cannot be restricted.
        </p>
        {note ? <p className="mt-2 text-sm text-green-800">{note}</p> : null}
      </div>

      {/* Assign role */}
      <section className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-semibold">Assign staff role</h3>
        <form onSubmit={assignRole} className="mt-3 flex flex-wrap gap-2">
          <input
            className={inputClass + " min-w-[200px]"}
            placeholder="User ID"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            required
          />
          <select className={inputClass} value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
            {STAFF_ROLES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
          <button type="submit" className={btnClass} disabled={busy}>Assign</button>
        </form>
      </section>

      {/* Per-user override */}
      <section className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-semibold">Limit a specific user</h3>
        <p className="text-xs text-mute">Override role defaults for one account (e.g. strip payments from an admin).</p>
        <form onSubmit={saveOverride} className="mt-3 grid gap-2 sm:grid-cols-2">
          <input className={inputClass} placeholder="User ID" value={targetUserId} onChange={(e) => setTargetUserId(e.target.value)} required />
          <select className={inputClass} value={overrideKey} onChange={(e) => setOverrideKey(e.target.value)}>
            {PERMISSION_KEYS.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={overrideAllowed} onChange={(e) => setOverrideAllowed(e.target.checked)} />
            Allowed
          </label>
          <input className={inputClass} placeholder="Note" value={overrideNote} onChange={(e) => setOverrideNote(e.target.value)} />
          <button type="submit" className={btnClass} disabled={busy}>Save override</button>
        </form>
        {overrides.length > 0 ? (
          <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto text-xs">
            {overrides.map((o, i) => (
              <li key={i} className="border-b border-line/50 py-1">
                {o.userId.slice(0, 12)}… · {o.permissionKey} · {o.allowed ? "allow" : "deny"} {o.note ? `· ${o.note}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Role matrix */}
      <section className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-semibold">Role permissions</h3>
        <p className="text-xs text-mute">Toggle what each role may do. Super admin is always full access.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-2">Role</th>
                {PERMISSION_KEYS.map((k) => (
                  <th key={k} className="px-1 py-2 font-normal text-mute">{k.replace(/_/g, " ")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roleIds.map((roleId) => (
                <tr key={roleId} className="border-b border-line/60">
                  <td className="py-2 pr-2 font-medium">{roleId}</td>
                  {PERMISSION_KEYS.map((pk) => {
                    const row = roles.find((r) => r.roleId === roleId && r.permissionKey === pk);
                    const allowed = row ? row.allowed : roleId === "admin" && pk !== "limit_roles";
                    return (
                      <td key={pk} className="px-1 py-2">
                        <input
                          type="checkbox"
                          checked={!!allowed}
                          disabled={busy || roleId === "super_admin"}
                          onChange={(e) => void toggleRolePerm(String(roleId), String(pk), e.target.checked)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dashboard features */}
      <section className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-semibold">Dashboard feature toggles</h3>
        <p className="text-xs text-mute">Enable or disable modules on each user-facing dashboard (editors, stats, payouts…).</p>
        <div className="mt-4 space-y-4">
          {Object.keys(byDash).sort().map((dash) => (
            <div key={dash}>
              <p className="text-sm font-semibold capitalize">{dash.replace(/_/g, " ")}</p>
              <ul className="mt-1 space-y-1">
                {byDash[dash].map((f) => (
                  <li key={f.featureKey} className="flex items-center justify-between gap-2 rounded border border-line px-3 py-1.5 text-sm">
                    <span>{f.label || f.featureKey}</span>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={!!f.enabled}
                        disabled={busy}
                        onChange={(e) => void toggleFeature(f.dashboardKey, f.featureKey, e.target.checked, f.label)}
                      />
                      {f.enabled ? "On" : "Off"}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {!features.length ? <p className="text-sm text-mute">No features loaded — run migration 0067.</p> : null}
        </div>
      </section>

      {/* Growth snapshot */}
      {growth ? (
        <section className="rounded-xl border border-line bg-card p-4">
          <h3 className="font-semibold">Growth (30 days)</h3>
          <p className="text-xs text-mute">Zero-result searches (7d): {growth.zeroResultSearches7d}</p>
          <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs">
            {(growth.days || []).slice(0, 14).map((d: any) => (
              <li key={d.day}>
                {d.day}: shares {d.shares} · share visits {d.shareVisits} · ref conv {d.referralConversions}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
