import { useEffect, useState } from "react";
import { trendingSearchQueriesFn } from "@/lib/news/seo-revenue-suite-function";
import { Link } from "@tanstack/react-router";

export function TrendingQueriesWidget() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    void trendingSearchQueriesFn()
      .then((r) => setRows(r as any[]))
      .catch(() => setRows([]));
  }, []);
  if (!rows.length) return null;
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-sm font-semibold">People are searching for</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {rows.map((r, i) => (
          <li key={i}>
            <Link
              to="/search"
              search={{ q: r.query }}
              className="inline-block rounded-full border border-line bg-paper px-3 py-1 text-xs text-claret"
            >
              {r.query}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
