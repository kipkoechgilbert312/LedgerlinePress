import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { QrScanner } from "@/components/qr-scanner";
import { activationQueueFn, adminListPendingEventsFn, adminModerateEventFn, checkInTicketFn } from "@/lib/news/eventshub-function";

/** Door check-in for organisers, plus review queues that load only for admins. */
export function EventsHubOps() {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [queue, setQueue] = useState<{ events: any[]; organisers: any[] } | null>(null);
  const fail = (e: any) => setMsg(e?.message || "Request failed");
  const load = async () =>
    setQueue({ events: (await adminListPendingEventsFn()) as any, organisers: (await activationQueueFn({ data: {} })) as any });
  useEffect(() => { void load().catch(() => {}); }, []);
  const act = (p: Promise<unknown>) => void p.then(load).catch(fail);

  return (
    <section className="space-y-2 border-t pt-4 text-sm">
      <h2 className="font-semibold">Check in a ticket</h2>
      <QrScanner onCode={(c) => setCode(c)} />
      <input className={inputClass} aria-label="Ticket code" placeholder="Ticket code (for example LL-ABCD-2345-EFGH-6789)" value={code} onChange={(e) => setCode(e.target.value)} />
      <button className={btnClass} onClick={() => void checkInTicketFn({ data: { code } }).then((r: any) => { setMsg(r.message); setCode(""); }).catch(fail)}>Check in</button>
      {msg && <p role="status">{msg}</p>}
      {queue?.organisers.map((o) => (
        <p key={o.user_id}>Activation reference {o.activation_ref}{" "}
          <button className="underline" onClick={() => act(activationQueueFn({ data: { approve: o.user_id } }))}>Activate after checking payment</button></p>
      ))}
      {queue?.events.map((e) => (
        <p key={e.id}>Pending: {e.title}{" "}
          <button className="underline" onClick={() => act(adminModerateEventFn({ data: { id: e.id, action: "approve" } }))}>Approve</button>{" "}
          <button className="text-claret" onClick={() => act(adminModerateEventFn({ data: { id: e.id, action: "reject" } }))}>Reject</button></p>
      ))}
    </section>
  );
}
