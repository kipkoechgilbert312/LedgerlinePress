import { useCallback, useEffect, useState } from "react";
import { markAllNotificationsReadFn, markNotificationReadFn, myNotificationsFn } from "@/lib/news/api-functions";
import { peopleMessagingContextFn } from "@/lib/news/admin-people-function";
import { AudienceComposer } from "@/components/people/messages-center";
import {
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  Tabs,
  errorText,
  fmtDateTime,
  subtleBtn,
} from "@/components/people/people-kit";

type Item = { id: string; kind: string; title: string; body: string; href: string; read?: boolean; createdAt?: string };

export function NotificationsCenter() {
  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [canBroadcast, setCanBroadcast] = useState(false);
  const [view, setView] = useState("inbox");

  const load = useCallback(async () => {
    try {
      const list = (await myNotificationsFn()) as Item[];
      setItems(list || []);
      setError("");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
    peopleMessagingContextFn()
      .then((c: any) => setCanBroadcast(Boolean(c?.canBroadcast)))
      .catch(() => setCanBroadcast(false));
  }, [load]);

  async function markOne(id: string) {
    try {
      await markNotificationReadFn({ data: { id } });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function markAll() {
    try {
      await markAllNotificationsReadFn();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (e) {
      setError(errorText(e));
    }
  }

  const unread = items.filter((n) => !n.read).length;
  const shown = filter === "unread" ? items.filter((n) => !n.read) : items;
  const tabs = [
    { id: "inbox", label: "My notifications", count: unread },
    ...(canBroadcast ? [{ id: "send", label: "Send notification" }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Approvals, decisions, awards and account updates. Unread items are listed first."
        actions={
          view === "inbox" && unread > 0 ? (
            <button type="button" className={subtleBtn} onClick={() => void markAll()}>
              Mark all as read
            </button>
          ) : null
        }
      />
      <Tabs value={view} onChange={setView} items={tabs} />

      {view === "send" && canBroadcast ? <AudienceComposer mode="notification" /> : null}

      {view === "inbox" ? (
        <Card padded={false}>
          <div className="flex items-center gap-2 border-b border-[#eff2f5] px-5 py-3">
            {[
              ["all", "All"],
              ["unread", `Unread (${unread})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={
                  "rounded-full px-3 py-1 text-xs font-semibold " +
                  (filter === id ? "bg-[#7f1733] text-white" : "bg-[#f5f8fa] text-[#5e6278] hover:bg-[#eff2f5]")
                }
              >
                {label}
              </button>
            ))}
          </div>
          {error ? (
            <div className="p-5">
              <Notice tone="err">{error}</Notice>
            </div>
          ) : null}
          {loaded && shown.length === 0 ? (
            <Empty title={filter === "unread" ? "You're all caught up" : "No notifications yet"} text="Approvals, decisions and messages from the desk will appear here." />
          ) : null}
          <ul className="divide-y divide-[#eff2f5]">
            {shown.map((n) => (
              <li key={n.id} className={"flex gap-4 px-5 py-4 " + (n.read ? "" : "bg-[#7f1733]/[0.03]")}>
                <span className={"mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full " + (n.read ? "bg-[#dbdfe9]" : "bg-[#7f1733]")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#181c32]">{n.title || "Notification"}</p>
                    {n.kind ? <Pill>{n.kind.replace(/_/g, " ")}</Pill> : null}
                  </div>
                  {n.body ? <p className="mt-1 whitespace-pre-wrap text-sm text-[#5e6278]">{n.body}</p> : null}
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#a1a5b7]">
                    <span>{fmtDateTime(n.createdAt)}</span>
                    {n.href ? (
                      <a href={n.href} className="font-semibold text-[#7f1733] hover:underline">
                        Open
                      </a>
                    ) : null}
                    {!n.read ? (
                      <button type="button" className="font-semibold text-[#7e8299] hover:text-[#181c32]" onClick={() => void markOne(n.id)}>
                        Mark as read
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
