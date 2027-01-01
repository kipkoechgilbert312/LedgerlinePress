const ICONS: Record<string, string> = { overview: "▦", campaigns: "◎", create: "＋", creatives: "▣", analytics: "▥", billing: "▤", support: "?", profile: "◉" };
const MAIN = ["overview", "campaigns", "create", "billing"];

/** Sidebar on desktop; bottom bar with a "More" sheet on phones. */
export function AdNav({ tabs, tab }: { tabs: string[][]; tab: string }) {
  const link = ([key, label]: string[], extra = "") => (
    <a key={key} href={`#${key}`} className={extra} aria-current={tab === key ? "page" : undefined}
      onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}>
      <i aria-hidden>{ICONS[key]}</i><span>{label}</span>
    </a>
  );
  const rest = tabs.filter(([k]) => !MAIN.includes(k));
  return (
    <nav aria-label="Advertiser dashboard" className="ad-nav">
      {tabs.map((t) => link(t, MAIN.includes(t[0]) ? "" : "ad-wide"))}
      <details className="ad-more">
        <summary><i aria-hidden>⋯</i><span>More</span></summary>
        <div>{rest.map((t) => link(t))}</div>
      </details>
    </nav>
  );
}

export function AdOverview({ ads }: { ads: any[] }) {
  const sum = (k: string, list = ads) => list.reduce((n, a) => n + Number(a[k] || 0), 0);
  const views = sum("impressions"), clicks = sum("clicks");
  const paid = sum("price_cents", ads.filter((a) => a.paid)) / 100;
  const top = [...ads].sort((a, b) => b.impressions - a.impressions).slice(0, 5);
  const max = Math.max(1, ...top.map((a) => Number(a.impressions)));
  const cards = [["Paid campaigns", `KES ${paid.toLocaleString()}`], ["Impressions", views.toLocaleString()], ["Clicks", clicks.toLocaleString()], ["Click rate", views ? `${((clicks / views) * 100).toFixed(2)}%` : "0%"]];
  return (
    <>
      {ads.filter((a) => a.status === "rejected").slice(0, 3).map((a) => (
        <p key={a.id} className="ll-alert">“{a.title}” was rejected: {a.admin_notes || "no reason given"}. <a href="#campaigns" className="underline">Review</a></p>
      ))}
      <div className="ad-kpis">{cards.map(([l, v]) => <div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
      <section className="ad-panel">
        <h2>Top campaigns</h2>
        {top.length ? top.map((a) => (
          <div key={a.id} className="ad-row">
            <span>{a.title}</span><em>{String(a.status).replace(/_/g, " ")}</em>
            <small>{Number(a.impressions).toLocaleString()} views · {a.clicks} clicks</small>
            <u style={{ width: `${(a.impressions / max) * 100}%` }} />
          </div>
        )) : <p>No campaigns yet. <a href="#create" className="underline">Create your first</a>.</p>}
      </section>
    </>
  );
}
