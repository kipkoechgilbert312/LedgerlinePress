/**
 * Hope Stories retention analytics panel for contributor dashboard.
 */
import { useEffect, useState } from "react";
import { myHopeRetentionFn, hopeRetentionSummaryFn } from "@/lib/news/api-functions";
import { DashCard, DashStat } from "@/components/dashboard-shell";

export function HopeRetentionPanel({
  mode = "contributor",
}: {
  mode?: "contributor" | "staff";
}) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const load =
      mode === "staff"
        ? hopeRetentionSummaryFn({ data: { days } })
        : myHopeRetentionFn({ data: { days } });
    void load
      .then(setData)
      .catch((e) => setErr(e instanceof Error ? e.message : "Unavailable"))
      .finally(() => setLoading(false));
  }, [days, mode]);

  if (loading && !data) {
    return (
      <DashCard title="Reader retention">
        <p className="text-sm text-mute">Loading retention…</p>
      </DashCard>
    );
  }
  if (err && !data) {
    return (
      <DashCard title="Reader retention">
        <p className="text-sm text-amber-900">{err}</p>
      </DashCard>
    );
  }

  const isStaff = mode === "staff";
  const d1 = data?.d1ReturnRate;
  const d7 = data?.d7ReturnRate;
  const returnRate = data?.returnRate;
  const series: any[] = data?.series || [];

  return (
    <DashCard title="Reader retention">
      <div className="mb-3 flex flex-wrap gap-2">
        {[14, 30, 60].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDays(d)}
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              (days === d ? "bg-claret text-white" : "border border-line bg-card text-mute")
            }
          >
            {d}d
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {isStaff ? (
          <>
            <DashStat label="Unique readers" value={data?.totals?.uniques ?? "—"} />
            <DashStat label="Story views" value={data?.totals?.views ?? "—"} />
            <DashStat label="D1 return %" value={d1 != null ? `${d1}%` : "—"} />
            <DashStat label="D7 return %" value={d7 != null ? `${d7}%` : "—"} />
          </>
        ) : (
          <>
            <DashStat label="Stories" value={data?.storyCount ?? "—"} />
            <DashStat label="Unique readers" value={data?.readerUniques ?? "—"} />
            <DashStat label="Returning" value={data?.returnReaders ?? "—"} />
            <DashStat label="Return rate" value={returnRate != null ? `${returnRate}%` : "—"} />
          </>
        )}
      </div>

      {series.length ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="text-mute">
              <tr>
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 font-medium">Uniques</th>
                <th className="py-1 font-medium">Views</th>
                <th className="py-1 font-medium">Comments</th>
                <th className="py-1 font-medium">Likes</th>
              </tr>
            </thead>
            <tbody>
              {series.slice(-14).map((r) => (
                <tr key={r.day} className="border-t border-line/60">
                  <td className="py-1.5">{r.day}</td>
                  <td className="py-1.5">{r.uniques}</td>
                  <td className="py-1.5">{r.views}</td>
                  <td className="py-1.5">{r.comments}</td>
                  <td className="py-1.5">{r.likes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {Array.isArray(data?.topStories) && data.topStories.length ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-mute">Top stories</p>
          <ul className="mt-2 space-y-1 text-sm">
            {data.topStories.map((s: any) => (
              <li key={s.storyId} className="flex justify-between gap-2">
                <span className="truncate">{s.title}</span>
                <span className="shrink-0 text-mute">{s.events} events</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {Array.isArray(data?.stories) && data.stories.length ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-mute">Your stories</p>
          <ul className="mt-2 space-y-1 text-sm">
            {data.stories.slice(0, 8).map((s: any) => (
              <li key={s.id} className="flex justify-between gap-2">
                <a href={`/hope/${s.id}`} className="truncate text-claret hover:underline">
                  {s.title}
                </a>
                <span className="shrink-0 text-mute">
                  {s.views}v · {s.likes}♥ · {s.comments}💬
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-3 text-[11px] text-mute">
        Retention uses session visitor keys and genuine return days (D1 / D7). Run migration
        0211_hope_moderation_retention.sql if tables are missing.
      </p>
    </DashCard>
  );
}
