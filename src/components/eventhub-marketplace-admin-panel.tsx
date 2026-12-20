import { useEffect, useState } from "react";
import { btnClass } from "@/components/ui";
import { listMarketRecordsFn, setMarketRecordActiveFn } from "@/lib/news/eventhub-oversight-function";

const KINDS: { key: string; label: string }[] = [
  { key: "booths", label: "Exhibitor booths" },
  { key: "sponsorship", label: "Sponsorship" },
  { key: "providers", label: "Service providers" },
  { key: "leads", label: "Service leads" },
  { key: "merchandise", label: "Merchandise" },
  { key: "photos", label: "Photo listings" },
  { key: "subscriptions", label: "Subscriptions" },
  { key: "reports", label: "Data reports" },
];

/** Admin view of every EventsHub marketplace record organisers create. Hide and show where supported. */
export function EventhubMarketplaceAdminPanel() {
  const [kind, setKind] = useState("booths");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = (k: string) => {
    setErr("");
    setData(null);
    listMarketRecordsFn({ data: { kind: k } })
      .then((r: any) => setData(r))
      .catch((e: any) => setErr(e?.message || "Could not load these records."));
  };

  useEffect(() => {
    load(kind);
  }, [kind]);

  async function toggle(id: string, active: boolean) {
    setErr("");
    setMsg("");
    try {
      await setMarketRecordActiveFn({ data: { kind, id, active } });
      setMsg(active ? "Shown to the public." : "Hidden from the public.");
      load(kind);
    } catch (e: any) {
      setErr(e?.message || "Could not change this record.");
    }
  }

  return (
    <section className="max-w-5xl space-y-5 rounded-2xl border border-line bg-white p-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">EventsHub marketplace</h2>
        <p className="mt-1 text-sm text-mute">Booths, sponsorship, providers, leads, merchandise, photos, subscriptions and reports created by organisers.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button key={k.key} type="button" aria-pressed={kind === k.key} onClick={() => setKind(k.key)}
            className={"rounded-full px-3 py-1.5 text-xs font-semibold " + (kind === k.key ? "bg-slate-900 text-white" : "border border-line bg-white text-ink")}>
            {k.label}
          </button>
        ))}
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      {!data && !err ? <p className="text-sm text-mute">Loading…</p> : null}
      {data ? (
        data.rows.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-mute"><tr><th className="pb-2 pr-3">Name</th><th className="pb-2 pr-3">Status</th><th className="pb-2 pr-3">Created</th><th className="pb-2">Action</th></tr></thead>
              <tbody>
                {data.rows.map((r: any) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-2 pr-3">{r.title}</td>
                    <td className="py-2 pr-3">{r.status}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{r.createdAt ? r.createdAt.slice(0, 10) : "—"}</td>
                    <td className="py-2">
                      {data.canHide ? (
                        r.active ? <button type="button" className={btnClass} onClick={() => void toggle(r.id, false)}>Hide</button>
                          : <button type="button" className={btnClass} onClick={() => void toggle(r.id, true)}>Show</button>
                      ) : <span className="text-xs text-mute">View only</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-mute">No {data.label.toLowerCase()} yet.</p>
      ) : null}
    </section>
  );
}
