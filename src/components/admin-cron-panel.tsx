import { useEffect, useState } from "react";
import {
  adminCronStateFn,
  adminUpdateCronJobFn,
  adminRunCronJobFn,
  adminSetCronPublicUrlFn,
  adminRotateCronSecretFn,
  adminRunSchedulerNowFn,
} from "@/lib/cron/cron-admin";

const minutesAgo = (iso: string | null | undefined, now: number) => {
  if (!iso) return null;
  return Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
};

const SOURCES = [
  { value: "cpanel", label: "cPanel (Truehost and similar)" },
  { value: "vps", label: "VPS or Linux server" },
  { value: "external", label: "External service (cron-job.org)" },
  { value: "github", label: "GitHub Actions" },
];

/** Scheduled jobs: setup for the chosen host, secret rotation, scheduler health, per-job settings. */
export function CronPanel() {
  const [state, setState] = useState<any>(null);
  const [drafts, setDrafts] = useState<Record<string, { enabled: boolean; minutes: string }>>({});
  const [siteUrl, setSiteUrl] = useState("");
  const [source, setSource] = useState("cpanel");
  const [schedule, setSchedule] = useState("* * * * *");
  const [newSecret, setNewSecret] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    adminCronStateFn()
      .then((s: any) => {
        setState(s);
        setSiteUrl((current) => current || s.publicUrl || (typeof window !== "undefined" ? window.location.origin : ""));
        setDrafts(Object.fromEntries(s.jobs.map((j: any) => [j.key, { enabled: j.enabled, minutes: String(j.interval_minutes) }])));
      })
      .catch((e: any) => setMsg(e.message));

  useEffect(() => {
    void load();
  }, []);

  const run = async (fn: () => Promise<any>, done: (r: any) => string) => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fn();
      setMsg(done(r));
      await load();
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!state) return <section className="border border-line bg-card p-4 text-sm">Loading scheduled jobs…</section>;

  const now = new Date(state.now).getTime();
  const tickAge = minutesAgo(state.lastTickAt, now);
  const stale = tickAge === null || tickAge > 3;
  const origin = (siteUrl || "https://yoursite.com").replace(/\/$/, "");
  const secretText = newSecret || "YOUR_CRON_SECRET";
  const command = `curl -fsS -X POST -H "x-cron-secret: ${secretText}" -H "x-cron-source: ${source}" ${origin}${state.tickPath} > /dev/null`;
  const crontabLine = `${schedule} ${command}`;

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => setMsg("Copied."),
      () => setMsg("Could not copy. Select the text and copy it manually."),
    );
  };

  const save = (key: string) => {
    const d = drafts[key];
    if (!d) return;
    void run(() => adminUpdateCronJobFn({ data: { key, enabled: d.enabled, intervalMinutes: Number(d.minutes) } }), () => "Saved.");
  };

  const secretLabel =
    state.secretSource === "admin"
      ? `Generated in the desk${state.secretRotatedAt ? `, rotated ${new Date(state.secretRotatedAt).toLocaleDateString()}` : ""}.`
      : state.secretSource === "env"
        ? "Using the CRON_SECRET environment variable. Generate a secret here to manage it from the desk."
        : "Not set. Generate a secret to enable the scheduler.";

  return (
    <section className="space-y-3 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Scheduled jobs</h3>

      <div className={stale ? "border border-claret/40 bg-paper p-3" : "border border-line bg-paper p-3"}>
        <p>
          <strong>Scheduler:</strong>{" "}
          {tickAge === null
            ? "has not run yet."
            : stale
              ? `last ran ${tickAge} minutes ago. It should run every minute. Check the cron job on your host.`
              : `running. Last tick ${tickAge === 0 ? "just now" : `${tickAge} min ago`}${state.lastTickSource ? ` (from ${state.lastTickSource})` : ""}.`}
        </p>
        <button type="button" disabled={busy} className="mt-2 underline" onClick={() => void run(() => adminRunSchedulerNowFn(), (r) => `Ran ${r.ran.length} due job(s).`)}>
          Run the scheduler now
        </button>
      </div>

      <div className="space-y-3 border-t border-line pt-3">
        <h4 className="font-semibold">Set up the scheduler</h4>

        <label className="flex flex-wrap items-center gap-2">
          Site address
          <input
            className="w-72 border border-line bg-paper px-2 py-1"
            placeholder="https://yoursite.com"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
          />
          <button type="button" disabled={busy} className="underline" onClick={() => void run(() => adminSetCronPublicUrlFn({ data: { publicUrl: siteUrl } }), () => "Site address saved.")}>
            Save address
          </button>
        </label>

        <label className="flex flex-wrap items-center gap-2">
          Where the scheduler runs
          <select className="border border-line bg-paper px-2 py-1" value={source} onChange={(e) => setSource(e.target.value)}>
            {SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>

        <label className="flex flex-wrap items-center gap-2">
          Schedule (crontab format)
          <input className="w-40 border border-line bg-paper px-2 py-1 font-mono" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
          <span className="text-mute">* * * * * = every minute</span>
        </label>

        <div className="space-y-2">
          <p className="font-semibold">Secret</p>
          <p className="text-mute">{secretLabel}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              className="underline"
              onClick={() => {
                if (!window.confirm("Generate a new secret? Any scheduler using the current secret will stop until you update it.")) return;
                setBusy(true);
                setMsg("");
                adminRotateCronSecretFn()
                  .then((r: any) => {
                    setNewSecret(r.secret);
                    setMsg("New secret generated. Copy it now: it will not be shown again.");
                    return load();
                  })
                  .catch((e: any) => setMsg(e.message))
                  .finally(() => setBusy(false));
              }}
            >
              Generate new secret
            </button>
          </div>
          {newSecret ? (
            <div className="border border-claret/40 bg-paper p-2">
              <code className="break-all">{newSecret}</code>
              <button type="button" className="ml-3 underline" onClick={() => copy(newSecret)}>Copy secret</button>
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <p className="font-semibold">Command for {SOURCES.find((s) => s.value === source)?.label}</p>
          {source === "cpanel" ? (
            <p className="text-mute">In cPanel: Cron Jobs → Add new cron job. Set the schedule to {schedule} and paste this as the command.</p>
          ) : (
            <p className="text-mute">Add this line to your crontab (crontab -e). On cron-job.org, use the URL and header only, with an every-minute schedule.</p>
          )}
          <pre className="overflow-x-auto bg-paper p-2 text-xs text-ink">{source === "cpanel" ? command : crontabLine}</pre>
          <button type="button" className="underline" onClick={() => copy(source === "cpanel" ? command : crontabLine)}>Copy command</button>
          {!newSecret ? <p className="text-mute">The command shows YOUR_CRON_SECRET. Generate a secret above and the command fills in automatically.</p> : null}
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-3">
        <h4 className="font-semibold">Jobs</h4>
        {state.jobs.map((j: any) => {
          const d = drafts[j.key] || { enabled: j.enabled, minutes: String(j.interval_minutes) };
          const ago = minutesAgo(j.last_run_at, now);
          return (
            <div key={j.key} className="space-y-2 border-t border-line pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <strong>{j.label}</strong>
                <span className="text-mute">· {j.key}</span>
                <span className={j.last_status === "error" ? "text-claret" : "text-mute"}>
                  · last {j.last_status || "not run"}{ago !== null ? `, ${ago} min ago` : ""}
                </span>
              </div>
              <p className="text-mute">{j.description}</p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={d.enabled} onChange={(e) => setDrafts({ ...drafts, [j.key]: { ...d, enabled: e.target.checked } })} />
                  Enabled
                </label>
                <label className="flex items-center gap-2">
                  Every
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    className="w-20 border border-line bg-paper px-2 py-1"
                    value={d.minutes}
                    onChange={(e) => setDrafts({ ...drafts, [j.key]: { ...d, minutes: e.target.value } })}
                  />
                  minutes
                </label>
                <button type="button" disabled={busy} className="underline" onClick={() => save(j.key)}>Save</button>
                <button type="button" disabled={busy} className="underline" onClick={() => void run(() => adminRunCronJobFn({ data: { key: j.key } }), (r: any) => (r.status === "ok" ? "Job finished." : `Job failed: ${r.error}`))}>
                  Run now
                </button>
              </div>
              <p className="text-mute">
                Runs: {j.run_count}
                {j.enabled && j.next_run_at ? ` · next ${new Date(j.next_run_at).toLocaleString()}` : ""}
                {j.last_result && j.last_status === "ok" ? ` · result ${j.last_result}` : ""}
              </p>
              {j.last_error ? <p className="text-claret">Last error: {j.last_error}</p> : null}
            </div>
          );
        })}
      </div>

      {msg ? <p role="status" className="text-claret">{msg}</p> : null}
    </section>
  );
}
