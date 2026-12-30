import { SeoRedirectsPanel } from "@/components/seo-redirects-panel";
import { SeoPartnersPanel } from "@/components/seo-partners-panel";
import { SeoControlPanel } from "@/components/seo-control-panel";
import { SeoManagerPanel } from "@/components/seo-manager-panel";
import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  getSeoIntelligenceSettingsFn,
  saveSeoIntelligenceSettingsFn,
  syncGscFn,
  runPageSpeedFn,
  runInternalSeoAuditFn,
  listSeoDashboardFn,
  generateSeoRecommendationsFn,
} from "@/lib/news/seo-intelligence-function";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/desk/seo")({
  component: DeskSeoPage,
});

function DeskSeoPage() {
  const [settings, setSettings] = useState<any>(null);
  const [dash, setDash] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [saJson, setSaJson] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [origin, setOrigin] = useState("");
  const [psiKey, setPsiKey] = useState("");
  const [psiUrl, setPsiUrl] = useState("");
  const [clearGsc, setClearGsc] = useState(false);
  const [clearPsi, setClearPsi] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([getSeoIntelligenceSettingsFn(), listSeoDashboardFn()]);
      setSettings(s);
      setDash(d);
      setSiteUrl(s.gscSiteUrl || "");
      setOrigin(s.siteOrigin || "");
      if (!s.gscConfigured && !s.psiConfigured) setShowSettings(true);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed to load SEO Intelligence");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fn();
      setMsg(typeof r === "object" && r && "message" in (r as any) ? String((r as any).message) : `${label} done.`);
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : `${label} failed`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl text-claret">SEO Intelligence</h1>
          <p className="text-sm text-mute">
            Search Console (optional), PageSpeed, internal audits, and content opportunities. Admin only —
            secrets never leave the server.
          </p>
        </div>
        <button type="button" className={btnClass} onClick={() => setShowSettings((v) => !v)}>
          {showSettings ? "Hide settings" : "Settings"}
        </button>
      </div>

      {showSettings ? (
        <form
          className="space-y-3 rounded-xl border border-line bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void run("Save settings", () =>
              saveSeoIntelligenceSettingsFn({
                data: {
                  gscServiceAccountJson: clearGsc ? "CLEAR" : saJson || undefined,
                  gscSiteUrl: siteUrl,
                  siteOrigin: origin,
                  psiApiKey: clearPsi ? "CLEAR" : psiKey || undefined,
                  clearGsc,
                  clearPsi,
                },
              }),
            );
          }}
        >
          <p className="text-xs text-mute">
            GSC: paste service account JSON (Search Console access). PSI: optional API key. Site origin limits
            audit fetches (same-origin only).
          </p>
          <label className="block text-xs font-semibold">
            GSC property URL
            <input className={inputClass + " mt-1 w-full"} value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} placeholder="https://www.example.com/ or sc-domain:example.com" />
          </label>
          <label className="block text-xs font-semibold">
            Site origin (audit allow-list)
            <input className={inputClass + " mt-1 w-full"} value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="https://www.example.com" />
          </label>
          <label className="block text-xs font-semibold">
            Service account JSON
            <textarea className={areaClass + " mt-1 w-full font-mono text-xs"} rows={4} value={saJson} onChange={(e) => setSaJson(e.target.value)} placeholder={settings?.gscConfigured ? "(leave blank to keep existing)" : "{ ... }"} />
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={clearGsc} onChange={(e) => setClearGsc(e.target.checked)} />
            Remove saved service account
          </label>
          <label className="block text-xs font-semibold">
            PageSpeed API key (optional)
            <input className={inputClass + " mt-1 w-full"} value={psiKey} onChange={(e) => setPsiKey(e.target.value)} placeholder={settings?.psiConfigured ? "••••••••" : ""} />
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={clearPsi} onChange={(e) => setClearPsi(e.target.checked)} />
            Remove PSI key
          </label>
          <button type="submit" className={btnClass + " bg-claret text-white"} disabled={busy}>
            Save settings
          </button>
          {settings ? (
            <p className="text-xs text-mute">
              Status: GSC {settings.gscConfigured ? `configured (${settings.gscServiceAccountEmail})` : "not set"} · PSI{" "}
              {settings.psiConfigured ? "configured" : "not set"} · Last GSC sync {settings.lastGscSyncAt || "—"} · Last
              audit {settings.lastAuditAt || "—"}
            </p>
          ) : null}
        </form>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnClass} disabled={busy} onClick={() => void run("GSC sync", () => syncGscFn())}>
          Sync Search Console
        </button>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void run("Audit", () => runInternalSeoAuditFn())}>
          Run internal audit
        </button>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void run("Recommendations", () => generateSeoRecommendationsFn())}>
          Generate recommendations
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <input className={inputClass} placeholder="URL for PageSpeed" value={psiUrl} onChange={(e) => setPsiUrl(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            disabled={busy || !psiUrl}
            onClick={() => void run("PSI mobile", () => runPageSpeedFn({ data: { url: psiUrl, strategy: "mobile" } }))}
          >
            PSI mobile
          </button>
          <button
            type="button"
            className={btnClass}
            disabled={busy || !psiUrl}
            onClick={() => void run("PSI desktop", () => runPageSpeedFn({ data: { url: psiUrl, strategy: "desktop" } }))}
          >
            PSI desktop
          </button>
        </div>
      </div>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

      {dash ? (
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-line p-3">
            <h2 className="text-sm font-semibold">Top queries</h2>
            <ul className="mt-2 max-h-64 overflow-auto text-xs">
              {(dash.topQueries || []).map((r: any, i: number) => (
                <li key={i} className="border-b border-line py-1">
                  {r.query} · {r.clicks} clicks · pos {Number(r.position).toFixed(1)}
                </li>
              ))}
              {!(dash.topQueries || []).length ? <li className="text-mute">Sync GSC to populate.</li> : null}
            </ul>
          </section>
          <section className="rounded-xl border border-line p-3">
            <h2 className="text-sm font-semibold">Top pages</h2>
            <ul className="mt-2 max-h-64 overflow-auto text-xs">
              {(dash.topPages || []).map((r: any, i: number) => (
                <li key={i} className="border-b border-line py-1 truncate">
                  {r.page} · {r.clicks} clicks
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-line p-3 md:col-span-2">
            <h2 className="text-sm font-semibold">Audit issues</h2>
            <ul className="mt-2 max-h-48 overflow-auto text-xs">
              {(dash.issues || []).map((r: any, i: number) => (
                <li key={i} className="border-b border-line py-1">
                  <span className="font-semibold">{r.severity}</span> · {r.issue_type} · {r.url} — {r.detail}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-line p-3 md:col-span-2">
            <h2 className="text-sm font-semibold">Recommendations</h2>
            <ul className="mt-2 max-h-48 overflow-auto text-xs">
              {(dash.recommendations || []).map((r: any) => (
                <li key={r.id} className="border-b border-line py-1">
                  <strong>{r.query}</strong> — {r.reason}
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
      <SeoManagerPanel />
      <SeoControlPanel />
      <SeoRedirectsPanel />
      <SeoPartnersPanel />
    </div>
  );
}
