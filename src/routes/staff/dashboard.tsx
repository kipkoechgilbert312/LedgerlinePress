import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getStaffDashboardFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/staff/dashboard")({
  loader: async () => {
    const home = await getHome();
    let dash: any = null;
    try { dash = await getStaffDashboardFn(); }
    catch (e: any) { dash = { error: String(e?.message || e) }; }
    return { chrome: home.chrome, dash };
  },
  head: () => ({ meta: [{ title: "Staff dashboard · Ledgerline" }] }),
  component: StaffDash,
});

function StaffDash() {
  const { chrome, dash } = Route.useLoaderData();
  if (dash?.error) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-3 py-12 text-center">
          <p className="text-mute">{dash.error}</p>
          <Link to="/login" className="mt-4 inline-block text-claret underline">Sign in</Link>
        </div>
      </SiteFrame>
    );
  }
  const m = dash?.metrics || {};
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-4xl px-3 py-8">
        <h1 className="font-serif text-2xl text-claret">Staff dashboard</h1>
        <p className="mt-1 text-sm text-mute">{dash?.profile?.display_name || "Staff"} · role {dash?.profile?.role || "—"}</p>
        <p className="mt-1 text-xs text-mute">Capabilities: {(dash?.capabilities || []).join(", ") || "none assigned yet"}</p>
        <Link to="/desk" className={btnClass + " mt-4 inline-block"}>Open full Desk</Link>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {m.classifieds ? <Card title="Classifieds" lines={[`Pending ${m.classifieds.pending}`, `Live ${m.classifieds.live}`, `Expired ${m.classifieds.expired}`]} href="/classifieds" /> : null}
          {m.predictions ? <Card title="Predictions" lines={[`Live ${m.predictions.live}`, `Unlocks ${m.predictions.unlocks}`, `Views ${m.predictions.views}`]} href="/predictions" /> : null}
          {m.courses ? <Card title="Courses" lines={[`Published ${m.courses.published}`, `Enrollments ${m.enrollments?.c ?? 0}`]} href="/courses" /> : null}
          {m.ads ? <Card title="Ads" lines={[`Live ${m.ads.live}`, `Pending ${m.ads.pending}`, `Clicks ${m.ads.clicks}`]} href="/advertise" /> : null}
          {m.subscribers ? <Card title="Subscribers" lines={[`Count ${m.subscribers.c ?? m.subscribers}`]} href="/newsletter" /> : null}
          {m.stk ? <Card title="M-Pesa STK" lines={[`Paid ${m.stk.paid}`, `Prompted ${m.stk.prompted}`]} href="/desk" /> : null}
        </div>
      </div>
    </SiteFrame>
  );
}
function Card({ title, lines, href }: { title: string; lines: string[]; href: string }) {
  return (
    <a href={href} className="rounded-xl border border-line bg-card p-4 hover:border-claret">
      <p className="font-semibold text-ink">{title}</p>
      <ul className="mt-2 space-y-1 text-sm text-mute">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </a>
  );
}
