import { useEffect, useState } from "react";
import { listAdvertisersFn, setAdvertiserFlagFn } from "@/lib/news/ad-campaigns";

export function AdvertisersPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => listAdvertisersFn().then((r: any) => setRows(r)).catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);
  const set = (userId: string, flag: "verified" | "suspended", value: boolean) =>
    void setAdvertiserFlagFn({ data: { userId, flag, value } }).then(load).catch((e: any) => setMsg(e.message));
  return (
    <section className="space-y-2 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Advertisers</h3>
      {!rows.length ? <p className="text-mute">No advertisers yet.</p> : null}
      {rows.map((r) => (
        <div key={r.user_id} className="border-t border-line pt-2">
          <p><strong>{r.business_name}</strong> · {r.account_type}{r.verified ? " · verified" : ""}{r.suspended ? " · SUSPENDED" : ""}</p>
          <p className="text-mute">{r.contact_person} · {r.contact_email} · {r.contact_phone}</p>
          <button type="button" className="mr-3 underline" onClick={() => set(r.user_id, "verified", !r.verified)}>{r.verified ? "Remove verification" : "Verify"}</button>
          <button type="button" className="underline" onClick={() => window.confirm(`${r.suspended ? "Restore" : "Suspend"} ${r.business_name}?`) && set(r.user_id, "suspended", !r.suspended)}>{r.suspended ? "Restore" : "Suspend"}</button>
        </div>
      ))}
      {msg ? <p>{msg}</p> : null}
    </section>
  );
}
