import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  seoRevenueSuiteOverviewFn,
  syncBingWebmasterFn,
  saveBingSeoSettingsFn,
  runScheduledSeoCrawlFn,
  listSeoFixQueueFn,
  updateSeoFixItemFn,
  recordGscDailyHistoryFn,
  listGscDailyHistoryFn,
  sendSeoDigestFn,
  saveDigestSettingsFn,
  generateProgrammaticPagesFn,
  saveProgrammaticTemplateFn,
  listDiscoverDeskFn,
  recordCwvSampleFn,
  listCwvHistoryFn,
} from "@/lib/news/seo-revenue-suite-function";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/desk/seo-revenue")({
  component: SeoRevenueDesk,
});

function SeoRevenueDesk() {
  const [ov, setOv] = useState<any>(null);
  const [fix, setFix] = useState<any[]>([]);
  const [daily, setDaily] = useState<any[]>([]);
  const [discover, setDiscover] = useState<any>(null);
  const [cwv, setCwv] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [bingKey, setBingKey] = useState("");
  const [bingSite, setBingSite] = useState("");
  const [cwvUrl, setCwvUrl] = useState("");
  const [counties, setCounties] = useState("Nairobi,Mombasa,Kisumu");
  const [topics, setTopics] = useState("jobs,business,news");

  async function refresh() {
    try {
      setOv(await seoRevenueSuiteOverviewFn());
      setFix((await listSeoFixQueueFn()) as any[]);
      setDaily((await listGscDailyHistoryFn()) as any[]);
      setDiscover(await listDiscoverDeskFn());
      setCwv((await listCwvHistoryFn({ data: {} })) as any[]);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }
  useEffect(() => {
    void refresh();
  }, []);

  async function run(label: string, fn: () => Promise<unknown>) {
    setMsg("");
    try {
      const r = await fn();
      setMsg(typeof r === "object" ? JSON.stringify(r).slice(0, 200) : `${label} ok`);
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : `${label} failed`);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="font-serif text-2xl text-claret">SEO Revenue Suite</h1>
      <p className="text-sm text-mute">
        Bing sync, scheduled crawls, fix queue, daily GSC history, digests, programmatic landings, CWV, Discover desk.
        Also see <a className="text-claret underline" href="/desk/seo">SEO Intelligence</a> and public{" "}
        <a className="text-claret underline" href="/seo-services">/seo-services</a>.
      </p>
      {ov ? (
        <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          <div className="rounded-lg border border-line p-3">Open fixes: <strong>{ov.openFixItems}</strong></div>
          <div className="rounded-lg border border-line p-3">Email subs: <strong>{ov.emailSubscribers}</strong></div>
          <div className="rounded-lg border border-line p-3">Local pages: <strong>{ov.programmaticPages}</strong></div>
          <div className="rounded-lg border border-line p-3">PR pending: <strong>{ov.pendingPrOrders}</strong></div>
        </div>
      ) : null}

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">Bing Webmaster</h2>
        <input className={inputClass + " w-full"} placeholder="API key" value={bingKey} onChange={(e) => setBingKey(e.target.value)} />
        <input className={inputClass + " w-full"} placeholder="Site URL" value={bingSite} onChange={(e) => setBingSite(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnClass} onClick={() => void run("Bing save", () => saveBingSeoSettingsFn({ data: { apiKey: bingKey, siteUrl: bingSite } }))}>
            Save Bing
          </button>
          <button type="button" className={btnClass} onClick={() => void run("Bing sync", () => syncBingWebmasterFn())}>
            Sync Bing
          </button>
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        <button type="button" className={btnClass} onClick={() => void run("Crawl", () => runScheduledSeoCrawlFn())}>
          Run full crawl → fix queue
        </button>
        <button type="button" className={btnClass} onClick={() => void run("GSC daily", () => recordGscDailyHistoryFn())}>
          Build daily GSC history
        </button>
        <button type="button" className={btnClass} onClick={() => void run("Digest", () => sendSeoDigestFn())}>
          Send email digest now
        </button>
        <button type="button" className={btnClass} onClick={() => void run("Digest on", () => saveDigestSettingsFn({ data: { enabled: true } }))}>
          Enable digests
        </button>
      </section>

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">Programmatic landings</h2>
        <input className={inputClass + " w-full"} value={counties} onChange={(e) => setCounties(e.target.value)} placeholder="Counties comma-separated" />
        <input className={inputClass + " w-full"} value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="Topics comma-separated" />
        <button
          type="button"
          className={btnClass}
          onClick={() =>
            void run("Generate pages", async () => {
              const t = await saveProgrammaticTemplateFn({
                data: {
                  name: "County topic",
                  pathPattern: "/local/{county}-{topic}",
                  titleTemplate: "{topic} in {county} — news & services",
                  h1Template: "{topic} in {county}",
                  bodyTemplate:
                    "<p>Coverage of {topic} for residents and businesses in {county}.</p><p>Find local updates, CareerBridge roles, and community reports on LedgerlinePress.</p>",
                },
              });
              return generateProgrammaticPagesFn({
                data: {
                  templateId: t.id,
                  counties: counties.split(",").map((s) => s.trim()).filter(Boolean),
                  topics: topics.split(",").map((s) => s.trim()).filter(Boolean),
                },
              });
            })
          }
        >
          Generate local pages
        </button>
      </section>

      <section className="space-y-2 rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">Core Web Vitals sample</h2>
        <div className="flex flex-wrap gap-2">
          <input className={inputClass + " flex-1"} value={cwvUrl} onChange={(e) => setCwvUrl(e.target.value)} placeholder="https://…" />
          <button type="button" className={btnClass} onClick={() => void run("CWV", () => recordCwvSampleFn({ data: { url: cwvUrl, strategy: "mobile" } }))}>
            Record CWV
          </button>
        </div>
        <ul className="max-h-32 overflow-auto text-xs">
          {cwv.map((r) => (
            <li key={r.id}>
              {r.url} · perf {r.performance_score} · LCP {r.lcp_ms}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">Fix queue</h2>
        <ul className="mt-2 max-h-48 overflow-auto text-xs">
          {fix.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-1">
              <span>
                {f.severity} · {f.issue_type} · {f.url}
              </span>
              <button type="button" className="text-claret underline" onClick={() => void run("Fix", () => updateSeoFixItemFn({ data: { id: f.id, status: "fixed" } }))}>
                Mark fixed
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">Daily GSC history</h2>
        <ul className="text-xs max-h-32 overflow-auto">
          {daily.map((d, i) => (
            <li key={i}>
              {String(d.date).slice(0, 10)} · {d.clicks} clicks · {d.impressions} impr
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4">
        <h2 className="text-sm font-semibold">News / Discover desk</h2>
        <ul className="text-xs max-h-40 overflow-auto">
          {(discover?.topPages || []).map((p: any, i: number) => (
            <li key={i}>
              {p.article_slug} · {p.clicks} clicks
            </li>
          ))}
        </ul>
      </section>

      {msg ? <p className="text-sm whitespace-pre-wrap text-teal-900">{msg}</p> : null}
    </div>
  );
}
