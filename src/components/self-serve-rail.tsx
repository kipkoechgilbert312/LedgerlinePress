/**
 * AdSense-safe sponsored rail: shows active placements as "Sponsored" cards
 * beside content — not "pay to pin" text inside article body.
 * Paginated; records impressions/clicks.
 */
import { useEffect, useState } from "react";
import {
  listActivePlacementsFn,
  recordPlacementEventFn,
  getMonetizationDisplayPolicyFn,
} from "@/lib/news/self-serve-revenue-function";

export function SelfServeRail({
  slot = "rail",
  targetRef = "",
  limit = 6,
}: {
  slot?: string;
  targetRef?: string;
  limit?: number;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>(null);
  const [cursor, setCursor] = useState(0);
  const [next, setNext] = useState<number | null>(null);

  useEffect(() => {
    void getMonetizationDisplayPolicyFn().then(setPolicy).catch(() => null);
  }, []);

  useEffect(() => {
    void listActivePlacementsFn({
      data: { slot, targetRef, limit, cursor: 0 },
    }).then((r) => {
      setItems(r.items || []);
      setNext(r.nextCursor);
      setCursor(0);
      for (const it of r.items || []) {
        void recordPlacementEventFn({ data: { placementId: it.id, type: "impression" } });
      }
    });
  }, [slot, targetRef, limit]);

  if (policy && slot === "rail" && policy.show_self_serve_in_rail === false) return null;
  if (policy && slot === "sidebar" && policy.show_self_serve_in_sidebar === false) return null;
  if (!items.length) return null;

  const label = policy?.label_as_sponsored !== false ? "Sponsored" : "Featured";

  return (
    <aside className="space-y-2 rounded-2xl border border-line bg-card/80 p-3">
      <p className="text-[10px] uppercase tracking-wider text-mute">{label}</p>
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={it.cta_url || "#"}
              className="block text-sm font-medium hover:underline"
              onClick={() =>
                void recordPlacementEventFn({ data: { placementId: it.id, type: "click" } })
              }
              target={it.cta_url ? "_blank" : undefined}
              rel="noopener noreferrer sponsored"
            >
              {it.title}
            </a>
            {it.body ? <p className="text-xs text-mute line-clamp-2">{it.body}</p> : null}
          </li>
        ))}
      </ul>
      {next != null ? (
        <button
          type="button"
          className="text-xs underline"
          onClick={() =>
            void listActivePlacementsFn({
              data: { slot, targetRef, limit, cursor: next },
            }).then((r) => {
              setItems((prev) => [...prev, ...(r.items || [])]);
              setNext(r.nextCursor);
            })
          }
        >
          More
        </button>
      ) : null}
    </aside>
  );
}
