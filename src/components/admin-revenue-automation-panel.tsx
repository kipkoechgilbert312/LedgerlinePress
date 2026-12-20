/**
 * Desk panel: enable/disable every daily revenue feature, set prices,
 * and toggle automatic fulfillment after payment.
 */
import { useEffect, useState } from "react";
import {
  adminGetRevenueAutomationFn,
  adminSetRevenueAutomationFn,
} from "@/lib/news/revenue-all-complete-function";
import { adminSetDailyRevenueSettingFn, listDailyRevenueSettingsFn } from "@/lib/news/daily-revenue-function";
import { btnClass, inputClass } from "@/components/ui";

export function AdminRevenueAutomationPanel() {
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [settings, setSettings] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const r = await adminGetRevenueAutomationFn();
      setFlags(r.flags || {});
      setSettings((r.settings as any[]) || []);
    } catch {
      const s = await listDailyRevenueSettingsFn().catch(() => []);
      setSettings(s as any[]);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveFlags() {
    setBusy(true);
    try {
      await adminSetRevenueAutomationFn({ data: { flags } });
      setMsg("Automation flags saved.");
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeature(key: string, enabled: boolean) {
    setBusy(true);
    try {
      await adminSetDailyRevenueSettingFn({
        data: { featureKey: key, enabled },
      } as any);
      setMsg(`${key} ${enabled ? "enabled" : "disabled"}.`);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function setPrice(key: string, priceCents: number) {
    setBusy(true);
    try {
      await adminSetDailyRevenueSettingFn({
        data: { featureKey: key, priceCents },
      } as any);
      setMsg(`Price updated for ${key}.`);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Daily revenue features</h2>
        <p className="text-xs text-mute mt-1">
          Enable/disable services, set prices, and choose which ones auto-activate after successful payment.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left">
            <tr>
              <th className="p-2">Feature</th>
              <th className="p-2">Enabled</th>
              <th className="p-2">Price (KES)</th>
              <th className="p-2">Auto after pay</th>
            </tr>
          </thead>
          <tbody>
            {settings.map((s) => {
              const key = s.feature_key;
              const kes = Math.round(Number(s.price_cents || 0) / 100);
              return (
                <tr key={key} className="border-t border-line">
                  <td className="p-2">
                    <div className="font-medium">{s.label || key}</div>
                    <div className="text-[11px] text-mute">{key}</div>
                  </td>
                  <td className="p-2">
                    <input
                      type="checkbox"
                      checked={s.enabled !== false}
                      onChange={(e) => void toggleFeature(key, e.target.checked)}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      className={inputClass + " w-28"}
                      type="number"
                      defaultValue={kes}
                      onBlur={(e) => {
                        const v = Math.round(Number(e.target.value) * 100);
                        if (Number.isFinite(v) && v !== Number(s.price_cents)) void setPrice(key, v);
                      }}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="checkbox"
                      checked={flags[key] !== false}
                      onChange={(e) => setFlags((f) => ({ ...f, [key]: e.target.checked }))}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button type="button" className={btnClass} disabled={busy} onClick={() => void saveFlags()}>
        {busy ? "Saving…" : "Save automation flags"}
      </button>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
    </div>
  );
}
