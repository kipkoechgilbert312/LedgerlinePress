/**
 * Desk → System: run database migrations without SSH/CLI.
 */
import { useEffect, useState } from "react";
import {
  adminListMigrationsFn,
  adminRunPendingMigrationsFn,
  adminRunOneMigrationFn,
} from "@/lib/news/admin-migrations-function";
import { btnClass } from "@/components/ui";

export function AdminMigrationsPanel() {
  const [files, setFiles] = useState<
    Array<{ name: string; applied: boolean; pending: boolean }>
  >([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [runs, setRuns] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const r = await adminListMigrationsFn();
      setFiles(r.files || []);
      setPendingCount(r.pendingCount || 0);
      setRuns(r.runs || []);
      setMessage(r.message || "");
    } catch (e: any) {
      setMsg(e?.message || "Failed to load migrations");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function runAll() {
    setBusy(true);
    setMsg("");
    try {
      const r = await adminRunPendingMigrationsFn({ data: { stopOnError: true } });
      setMsg(r.message);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Run failed");
    } finally {
      setBusy(false);
    }
  }

  async function runOne(name: string) {
    setBusy(true);
    setMsg("");
    try {
      const r = await adminRunOneMigrationFn({ data: { name } });
      setMsg(r.message);
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-lg font-semibold">Database migrations</h2>
        <p className="text-xs text-mute mt-1">
          Apply all SQL migrations from the admin dashboard — including HeartBridge, verification,
          moderation, and code-backup migrations. Same files as{" "}
          <code className="text-[11px]">migrations/*.sql</code>. No terminal required.
          Already-applied files are skipped safely. Use <strong>Run all pending</strong> after deploys.
        </p>
        <p className="text-sm mt-2">{message}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnClass} disabled={busy || pendingCount === 0} onClick={() => void runAll()}>
          {busy ? "Running…" : `Run all pending (${pendingCount})`}
        </button>
        <button type="button" className={btnClass} disabled={busy} onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {msg ? (
        <p className="text-sm rounded-lg border border-line bg-card px-3 py-2">{msg}</p>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left">
            <tr>
              <th className="p-2">File</th>
              <th className="p-2">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {files.map((f) => (
              <tr key={f.name} className="border-t border-line">
                <td className="p-2 font-mono text-xs">{f.name}</td>
                <td className="p-2">
                  {f.applied ? (
                    <span className="text-teal-800 text-xs font-medium">Applied</span>
                  ) : (
                    <span className="text-amber-800 text-xs font-medium">Pending</span>
                  )}
                </td>
                <td className="p-2">
                  {!f.applied ? (
                    <button
                      type="button"
                      className="text-xs underline"
                      disabled={busy}
                      onClick={() => void runOne(f.name)}
                    >
                      Run this
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!files.length ? (
              <tr>
                <td className="p-3 text-mute text-xs" colSpan={3}>
                  No migration files found in migrations/
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Recent runs</h3>
        <ul className="mt-2 space-y-1 text-xs max-h-40 overflow-auto">
          {runs.map((r) => (
            <li key={r.id} className="border-b border-line py-1">
              <span className={r.status === "ok" ? "text-teal-800" : "text-red-700"}>
                {r.status}
              </span>{" "}
              · {r.filename} · {r.detail?.slice(0, 120)}
            </li>
          ))}
          {!runs.length ? <li className="text-mute">No dashboard runs logged yet.</li> : null}
        </ul>
      </div>
    </div>
  );
}
