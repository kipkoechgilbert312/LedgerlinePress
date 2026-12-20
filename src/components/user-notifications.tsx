import { useEffect, useState } from "react";
import { listMyNotificationsFn, markNotificationReadFn } from "@/lib/news/course-learning-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export function UserNotificationsBanner() {
  const { user } = useCurrentUserState();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    void listMyNotificationsFn()
      .then((r) => setItems((r.notifications || []).filter((n: any) => !n.read).slice(0, 5)))
      .catch(() => {});
  }, [user]);

  if (!user || !items.length) return null;

  return (
    <div className="border-b border-line bg-card/80">
      <div className="mx-auto max-w-3xl space-y-1 px-3 py-2">
        {items.map((n) => (
          <div
            key={n.id}
            className={`flex flex-wrap items-start justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
              n.kind === "fail"
                ? "bg-red-50 text-red-900"
                : n.kind === "success"
                  ? "bg-green-50 text-green-900"
                  : "bg-paper text-ink"
            }`}
          >
            <div>
              <p className="font-semibold">{n.title}</p>
              <p className="text-xs opacity-90">{n.body}</p>
              {n.href ? (
                <a href={n.href} className="text-xs font-semibold underline">
                  Open →
                </a>
              ) : null}
            </div>
            <button
              type="button"
              className="text-xs underline"
              onClick={() => {
                void markNotificationReadFn({ data: { id: n.id } });
                setItems((prev) => prev.filter((x) => x.id !== n.id));
              }}
            >
              Dismiss
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
