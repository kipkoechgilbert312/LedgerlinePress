import { useCallback, useEffect, useState } from "react";
import { myThreadFn, myThreadsFn, sendMyTicketFn } from "@/lib/news/my-support";

type Ticket = { id: string; subject: string; status: string };
const box = "w-full rounded border border-line bg-card px-2 py-1 text-sm";

export function SupportThreads() {
  const [list, setList] = useState<Ticket[]>([]);
  const [open, setOpen] = useState("");
  const [thread, setThread] = useState<{ id: string; body: string; staff: boolean }[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fail = (e: unknown) => setMsg(e instanceof Error ? e.message : "Something went wrong.");
  const load = useCallback(() => {
    myThreadsFn().then((r) => setList((r || []) as unknown as Ticket[])).catch(fail);
  }, []);
  useEffect(load, [load]);
  const show = (id: string) => {
    setOpen(id);
    setThread([]);
    if (id) myThreadFn({ data: { id } }).then((r) => setThread(r || [])).catch(fail);
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    try {
      await sendMyTicketFn({ data: { id: open || undefined, subject: String(f.get("subject") || ""), body: String(f.get("body") || "") } });
      form.reset();
      setMsg("Sent.");
      load();
      if (open) show(open);
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  };
  return (
    <section className="mt-4 space-y-3">
      <h2 className="text-lg font-semibold">Support</h2>
      {list.map((t) => (
        <button key={t.id} type="button" onClick={() => show(open === t.id ? "" : t.id)} className={`${box} text-left ${open === t.id ? "font-semibold" : ""}`}>
          {t.subject} · {t.status.replace("_", " ")}
        </button>
      ))}
      {open ? thread.map((m) => (
        <p key={m.id} className="whitespace-pre-wrap rounded border border-line p-2 text-sm"><b>{m.staff ? "Support" : "You"}: </b>{m.body}</p>
      )) : null}
      <form onSubmit={submit} className="space-y-2">
        {open ? null : <input name="subject" className={box} placeholder="Subject (include the campaign name)" maxLength={200} />}
        <textarea name="body" className={box} rows={3} placeholder={open ? "Your reply" : "How can we help?"} maxLength={5000} />
        <button disabled={busy} className="rounded border border-line px-3 py-1 text-sm font-semibold">{open ? "Send reply" : "Open ticket"}</button>
      </form>
      {msg ? <p role="status" className="text-sm">{msg}</p> : null}
    </section>
  );
}
