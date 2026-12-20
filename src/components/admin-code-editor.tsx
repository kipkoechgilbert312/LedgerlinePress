import { useEffect, useState } from "react";
import {
  adminListEditableFilesFn,
  adminReadCodeFileFn,
  adminSaveCodeFileFn,
  adminSaveCodeDraftFn,
  adminListCodeDraftsFn,
  adminLoadCodeDraftFn,
  adminApplyCodeDraftFn,
  adminDiscardCodeDraftFn,
  adminListCodeBackupsFn,
  adminPreviewCodeBackupFn,
  adminRestoreCodeBackupFn,
  adminListSiteErrorsFn,
  adminGetErrorWithCodeFn,
  pollLivescoresAndSettleFn,
  adminResolveSiteErrorFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";

/**
 * System-wide errors: click an error → system locates source file and loads code for edit/save.
 */
export function AdminErrorsAndCodePanel() {
  const [errors, setErrors] = useState<any[]>([]);
  const [dir, setDir] = useState("src");
  const [files, setFiles] = useState<any[]>([]);
  const [path, setPath] = useState("");
  const [content, setContent] = useState("");
  const [reason, setReason] = useState("");
  const [errorLogId, setErrorLogId] = useState("");
  const [suspectedLine, setSuspectedLine] = useState<number | null>(null);
  const [selectedError, setSelectedError] = useState<any>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<"open" | "all" | "sql">("open");
  const [backups, setBackups] = useState<any[]>([]);
  const [restoreId, setRestoreId] = useState("");

  function loadErrors() {
    void adminListSiteErrorsFn()
      .then((r) => setErrors(r.errors || []))
      .catch(() => setErrors([]));
  }
  function loadFiles(d = dir) {
    void adminListEditableFilesFn({ data: { dir: d } }).then((r) => {
      setFiles(r.files || []);
      setDir(r.dir);
    });
  }
  function loadBackups(filePath?: string) {
    void adminListCodeBackupsFn({ data: { path: filePath || path || undefined, limit: 15 } })
      .then((r) => setBackups(Array.isArray(r) ? r : []))
      .catch(() => setBackups([]));
  }
  useEffect(() => {
    loadErrors();
    loadFiles("src");
    loadBackups();
  }, []);

  async function openError(id: string) {
    setBusy(true);
    setNote("");
    try {
      const r = await adminGetErrorWithCodeFn({ data: { id } });
      setSelectedError(r.error);
      setErrorLogId(id);
      setSuspectedLine(r.suspectedLine);
      if (r.suspectedFile && r.hasCode) {
        setPath(r.suspectedFile);
        setContent(r.code);
        setReason(`Fix for error: ${(r.error.message || "").slice(0, 120)}`);
        setNote(
          r.suspectedLine
            ? `Located ${r.suspectedFile} near line ${r.suspectedLine}. Edit and save.`
            : `Located ${r.suspectedFile}. Edit and save.`,
        );
      } else if (r.suspectedFile) {
        setPath(r.suspectedFile);
        setNote(`Suspected file ${r.suspectedFile} but content not readable. Browse files below.`);
        try {
          const file = await adminReadCodeFileFn({ data: { path: r.suspectedFile } });
          setContent(file.content);
        } catch {
          setContent("");
        }
      } else {
        setNote(
          "Could not map this error to a source file. Stack is shown below — browse src/ manually.",
        );
        setContent(r.error.stack || r.error.message || "");
        setPath("");
      }
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function openFile(rel: string, isDir: boolean) {
    if (isDir) {
      loadFiles(rel);
      return;
    }
    setBusy(true);
    try {
      const r = await adminReadCodeFileFn({ data: { path: rel } });
      setPath(r.path);
      setContent(r.content);
      setSuspectedLine(null);
      loadBackups(r.path);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!path) {
      setNote("Select a file path under src/, migrations/, or public/.");
      return;
    }
    setBusy(true);
    try {
      const r = await adminSaveCodeFileFn({
        data: {
          path,
          content,
          reason: reason || "Error fix from Desk",
          errorLogId: errorLogId || undefined,
        },
      });
      setNote(r.message + (r as any).backupId ? "" : " A restore point was saved.");
      loadErrors();
      loadBackups(path);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function restoreBackup(id: string) {
    if (!id) return;
    if (!confirm("Restore this backup? The current file will be backed up first so you can undo.")) return;
    setBusy(true);
    try {
      const r = await adminRestoreCodeBackupFn({
        data: { id, reason: reason || "Restore from admin dashboard" },
      });
      setNote(r.message);
      if (r.path) {
        setPath(r.path);
        const file = await adminReadCodeFileFn({ data: { path: r.path } });
        setContent(file.content);
      }
      loadBackups(r.path || path);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function previewBackup(id: string) {
    setBusy(true);
    try {
      const r = await adminPreviewCodeBackupFn({ data: { id } });
      setPath(r.path);
      setContent(r.content);
      setRestoreId(id);
      setNote(`Previewing backup from ${r.createdAt}. Click Restore to write it to disk.`);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function saveDraft() {
    if (!path) {
      setNote("Select a file first.");
      return;
    }
    setBusy(true);
    try {
      const r = await adminSaveCodeDraftFn({
        data: { path, content, reason: reason || "Draft from Desk" },
      });
      setNote(r.message);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function applyDraft() {
    if (!path) return;
    setBusy(true);
    try {
      const r = await adminApplyCodeDraftFn({ data: { path } });
      setNote(r.message);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function loadDraft() {
    if (!path) return;
    setBusy(true);
    try {
      const r = await adminLoadCodeDraftFn({ data: { path } });
      setContent(r.content);
      if (r.reason) setReason(r.reason);
      setNote("Loaded draft from database. Live website files were not changed.");
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function markResolved(id: string) {
    await adminResolveSiteErrorFn({ data: { id } }).catch(() => null);
    loadErrors();
  }

  const isSqlish = (e: any) =>
    /sql|relation|column|postgres|SQLSTATE|constraint|syntax error|duplicate key/i.test(
      `${e.source || ""} ${e.message || ""} ${e.meta_json || ""}`,
    ) || (e.suspected_file || "").endsWith(".sql");
  const shown = errors.filter((e) => {
    if (filter === "open") return !e.resolved;
    if (filter === "sql") return isSqlish(e) && !e.resolved;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl">System errors</h3>
        <p className="mt-1 text-sm text-mute">
          The site captures client and server errors across the whole system. Click an error to locate
          the related source file, edit the code here, and save. Rebuild or restart the app after
          server-side changes.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={btnClass} onClick={() => setFilter("open")}>
            Open only
          </button>
          <button type="button" className={btnClass} onClick={() => setFilter("all")}>
            All
          </button>
          <button type="button" className={btnClass} onClick={() => setFilter("sql")}>
            SQL errors
          </button>
          <button type="button" className={btnClass} onClick={loadErrors}>
            Refresh
          </button>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void pollLivescoresAndSettleFn()
                .then((r) => setNote(JSON.stringify(r)))
                .catch((e) => setNote(String(e)))
            }
          >
            Run livescore settle
          </button>
        </div>
        <ul className="mt-3 max-h-64 overflow-auto rounded-xl border border-line bg-card text-sm">
          {shown.slice(0, 80).map((e) => (
            <li key={e.id} className="border-b border-line px-3 py-2">
              <button
                type="button"
                className="w-full text-left"
                onClick={() => void openError(e.id)}
              >
                <span className="font-semibold text-claret">
                  [{e.level}] {e.env || "client"} · {e.source}
                  {/sql|relation|column|postgres|SQLSTATE/i.test(`${e.source}${e.message}`) || (e.suspected_file || "").endsWith(".sql")
                    ? " · SQL"
                    : ""}
                </span>
                <span className="mt-0.5 block text-ink">{(e.message || "").slice(0, 180)}</span>
                <span className="text-xs text-mute">
                  {e.suspected_file
                    ? `→ ${e.suspected_file}${e.suspected_line ? `:${e.suspected_line}` : ""}`
                    : "Click to locate code"}
                  {e.path ? ` · page ${e.path}` : ""}
                  {e.resolved ? " · resolved" : ""}
                </span>
              </button>
              {!e.resolved ? (
                <button
                  type="button"
                  className="mt-1 text-xs underline"
                  onClick={() => void markResolved(e.id)}
                >
                  Mark resolved
                </button>
              ) : null}
            </li>
          ))}
          {!shown.length ? (
            <li className="px-3 py-6 text-center text-mute">No errors logged yet.</li>
          ) : null}
        </ul>
      </div>

      <div>
        <h3 className="font-serif text-xl">Code editor</h3>
        <p className="text-xs text-mute">
          Restricted to <code>src/</code>, <code>migrations/*.sql</code>, <code>public/</code>. SQL errors open the matching migration when found. Saving overwrites
          the file on the server and can mark the linked error resolved.
        </p>
        {selectedError ? (
          <pre className="mt-2 max-h-24 overflow-auto rounded border border-line bg-paper p-2 text-[10px] text-mute">
            {selectedError.stack || selectedError.message}
          </pre>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <button type="button" className="underline" onClick={() => loadFiles("src")}>
            src/
          </button>
          <button type="button" className="underline" onClick={() => loadFiles("migrations")}>
            migrations/
          </button>
          <button type="button" className="underline" onClick={() => loadFiles("public")}>
            public/
          </button>
          <span className="text-mute">{dir}</span>
        </div>
        <ul className="mt-2 max-h-36 overflow-auto rounded border border-line text-sm">
          {files.map((f) => (
            <li key={f.path}>
              <button
                type="button"
                className="w-full px-2 py-1 text-left hover:bg-paper"
                onClick={() => void openFile(f.path, f.isDir)}
              >
                {f.isDir ? "📁" : "📄"} {f.name}
              </button>
            </li>
          ))}
        </ul>
        {path ? (
          <div className="mt-3 space-y-2">
            <p className="text-xs font-semibold">
              {path}
              {suspectedLine ? ` · focus ~line ${suspectedLine}` : ""}
            </p>
            <textarea
              className={areaClass + " font-mono text-xs leading-relaxed"}
              rows={18}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              spellCheck={false}
            />
            <input
              className={inputClass}
              placeholder="Reason for this fix"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnClass} disabled={busy} onClick={() => void saveDraft()}>
                Save draft (safe)
              </button>
              <button type="button" className={btnClass} disabled={busy} onClick={() => void loadDraft()}>
                Load draft
              </button>
              <button type="button" className={btnClass} disabled={busy} onClick={() => void applyDraft()}>
                Apply draft to disk
              </button>
              <button type="button" className={btnClass} disabled={busy} onClick={() => void save()}>
                {busy ? "Saving…" : "Save to disk now"}
              </button>
              <button
                type="button"
                className={btnClass + " border-amber-600 text-amber-900"}
                disabled={busy || !restoreId}
                onClick={() => void restoreBackup(restoreId)}
                title="Restore the selected backup"
              >
                Restore selected backup
              </button>
              <button type="button" className={btnClass} disabled={busy} onClick={() => loadBackups(path)}>
                Refresh backups
              </button>
            </div>
            <p className="text-xs text-mute">
              <strong>Save draft</strong> stores the edit in the database only — live site files stay unchanged.
              <strong> Apply draft</strong> or <strong>Save to disk</strong> writes the file (a restore point is created first).
              <strong> Restore</strong> brings back a previous version if a new edit causes an error.
              Then use Desk → Setup → Run migrations for <code className="text-xs">.sql</code> files, or restart/rebuild for app code.
            </p>
            {backups.length > 0 ? (
              <div className="mt-3 rounded-xl border border-line">
                <p className="border-b border-line px-2 py-1 text-xs font-semibold">
                  Restore points {path ? `for ${path}` : "(recent)"}
                </p>
                <ul className="max-h-40 overflow-auto text-xs">
                  {backups.map((b) => (
                    <li
                      key={b.id}
                      className={`flex flex-wrap items-center gap-2 border-b border-line px-2 py-1 ${
                        restoreId === b.id ? "bg-amber-50" : ""
                      }`}
                    >
                      <span className="font-mono text-[10px] text-mute">{String(b.created_at).slice(0, 19)}</span>
                      <span className="truncate">{b.file_path}</span>
                      <span className="text-mute">{b.bytes} B · {b.source}</span>
                      <button
                        type="button"
                        className="underline"
                        disabled={busy}
                        onClick={() => void previewBackup(b.id)}
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        className="font-semibold text-amber-900 underline"
                        disabled={busy}
                        onClick={() => void restoreBackup(b.id)}
                      >
                        Restore
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-mute">
                No restore points yet. They appear automatically each time you save or apply a draft to disk.
              </p>
            )}
          </div>
        ) : null}
        {note ? <p className="mt-2 whitespace-pre-wrap text-sm text-green-800">{note}</p> : null}
      </div>
    </div>
  );
}
