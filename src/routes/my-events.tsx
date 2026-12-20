import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { attendeeDashboardFn, downloadTicketFn } from "@/lib/news/attendee-tickets-function";

export const Route = createFileRoute("/my-events")({
  head: () => ({ meta: [{ title: "My events · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: MyEventsPage,
});

type Tab = "summary" | "upcoming" | "past" | "payments";
const TABS: { key: Tab; label: string }[] = [
  { key: "summary", label: "Summary" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "payments", label: "Payments" },
];

const money = (cents: number, cur: string) => `${cur} ${(Number(cents) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Date to be confirmed");

function downloadHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function MyEventsPage() {
  const { user, isPending } = useCurrentUserState();
  const [tab, setTab] = useState<Tab>("summary");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busyOrder, setBusyOrder] = useState("");

  useEffect(() => {
    if (!user) return;
    void attendeeDashboardFn()
      .then((d: any) => setData(d))
      .catch((e: any) => setErr(e?.message || "Could not load your events."));
  }, [user]);

  async function download(orderId: string) {
    setBusyOrder(orderId);
    setErr("");
    try {
      const t: any = await downloadTicketFn({ data: { orderId } });
      downloadHtml(t.filename, t.html);
    } catch (e: any) {
      setErr(e?.message || "Could not download this ticket.");
    } finally {
      setBusyOrder("");
    }
  }

  if (isPending) return <SiteFrame><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">Sign in to see your tickets</h1>
          <a href="/login?redirect=/my-events" className={btnClass + " mt-6 inline-block bg-[#176BFF] text-white"}>Sign in</a>
        </div>
      </SiteFrame>
    );
  }

  const s = data?.summary;
  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">EventsHub</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#07152D]">My events</h1>
        <p className="mt-1 text-sm text-slate-500">Your tickets, payments and events you are attending.</p>

        <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="My events sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)}
              className={"shrink-0 rounded-full px-4 py-2 text-xs font-semibold " + (tab === t.key ? "bg-[#07152D] text-white" : "border border-slate-200 bg-white text-[#12366A]")}>
              {t.label}
            </button>
          ))}
        </nav>

        {err ? <p className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{err}</p> : null}
        {!data && !err ? <p className="mt-6 text-sm text-slate-500">Loading your events…</p> : null}

        {data && tab === "summary" ? (
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {[
              ["Events booked", s.eventsBooked],
              ["Upcoming events", s.upcomingEvents],
              ["Past events", s.pastEvents],
              ["Tickets held", s.ticketsHeld],
              ["Payments pending", s.pendingPayments],
            ].map(([label, n]) => (
              <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#07152D]">{n}</p>
              </div>
            ))}
            <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 md:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total spent on paid tickets</p>
              {Object.keys(s.spentByCurrency).length ? (
                <ul className="mt-1 space-y-1">
                  {Object.entries(s.spentByCurrency).map(([cur, cents]) => (
                    <li key={cur} className="font-serif text-xl font-semibold text-[#07152D]">{money(Number(cents), cur)}</li>
                  ))}
                </ul>
              ) : <p className="mt-1 text-sm text-slate-500">Nothing spent yet.</p>}
            </div>
          </div>
        ) : null}

        {data && (tab === "upcoming" || tab === "past") ? (
          <ul className="mt-6 space-y-3">
            {(tab === "upcoming" ? data.upcoming : data.past).map((t: any) => (
              <li key={t.orderId} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#07152D]">{t.eventTitle}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{when(t.startsAtMs)}</p>
                    <p className="text-sm text-slate-500">{t.isOnline ? "Online" : t.venue || "Venue to be confirmed"}</p>
                    <p className="mt-2 text-xs text-slate-500">{t.quantity} ticket{t.quantity === 1 ? "" : "s"} · code <span className="font-mono text-[#12366A]">{t.ticketCode}</span></p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {t.eventSlug ? <Link to="/event/$slug" params={{ slug: t.eventSlug }} className="text-xs font-semibold text-[#176BFF] underline">Event details</Link> : null}
                    <button type="button" disabled={busyOrder === t.orderId} onClick={() => void download(t.orderId)} className={btnClass + " bg-[#176BFF] text-white"}>
                      {busyOrder === t.orderId ? "Preparing…" : "Download ticket"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {(tab === "upcoming" ? data.upcoming : data.past).length === 0 ? (
              <li className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                {tab === "upcoming" ? "No upcoming events. Browse events to book your next one." : "No past events yet."}
              </li>
            ) : null}
          </ul>
        ) : null}

        {data && tab === "payments" ? (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-3 py-2">Event</th><th className="px-3 py-2">Amount</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Reference</th><th className="px-3 py-2">Date</th></tr>
              </thead>
              <tbody>
                {data.payments.map((p: any) => (
                  <tr key={p.orderId} className="border-t border-slate-100">
                    <td className="px-3 py-2">{p.eventTitle}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{money(p.amountCents, p.currency)}</td>
                    <td className="px-3 py-2 capitalize">{p.status === "paid" ? "Paid" : p.status === "pending" ? "Awaiting payment" : "Not completed"}</td>
                    <td className="px-3 py-2 font-mono text-xs">{p.paymentRef || "—"}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{when(p.createdAtMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.payments.length === 0 ? <p className="p-6 text-center text-sm text-slate-500">No payments yet.</p> : null}
          </div>
        ) : null}
      </div>
    </SiteFrame>
  );
}
