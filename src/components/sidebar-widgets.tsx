import { useEffect, useState } from "react";
import { listWidgetsFn, type SiteWidget } from "@/lib/news/varient-parity";
import { PollWidget } from "@/components/poll-widget";

/** Renders active site widgets for a placement (sidebar, home_top, etc.). */
export function SidebarWidgets({ placement = "sidebar" }: { placement?: string }) {
  const [widgets, setWidgets] = useState<SiteWidget[]>([]);

  useEffect(() => {
    let cancelled = false;
    listWidgetsFn({ data: placement })
      .then((list) => {
        if (!cancelled) setWidgets(list || []);
      })
      .catch(() => {
        if (!cancelled) setWidgets([]);
      });
    return () => {
      cancelled = true;
    };
  }, [placement]);

  if (!widgets.length) return null;

  return (
    <div className="space-y-4">
      {widgets.map((w) => (
        <WidgetCard key={w.id} widget={w} />
      ))}
    </div>
  );
}

export function WidgetCard({ widget }: { widget: SiteWidget }) {
  if (widget.widgetType === "html" || widget.widgetType === "custom") {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        {widget.title ? <h3 className="mb-2 font-serif text-lg font-semibold">{widget.title}</h3> : null}
        <div
          className="prose prose-sm max-w-none text-sm"
          dangerouslySetInnerHTML={{ __html: sanitizeBasic(widget.htmlContent) }}
        />
      </div>
    );
  }
  if (widget.widgetType === "newsletter") {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-serif text-lg font-semibold">{widget.title || "Newsletter"}</h3>
        <p className="mt-1 text-xs text-mute">Get the latest stories in your inbox.</p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const email = String(fd.get("email") || "");
            if (email) window.location.href = `/#newsletter?email=${encodeURIComponent(email)}`;
          }}
        >
          <input
            name="email"
            type="email"
            required
            placeholder="you@email.com"
            className="flex-1 rounded border border-line bg-bg px-2 py-1.5 text-sm"
          />
          <button type="submit" className="rounded bg-claret px-3 py-1.5 text-sm text-white">
            Join
          </button>
        </form>
      </div>
    );
  }
  if (widget.widgetType === "poll") {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        {widget.title ? <h3 className="mb-2 font-serif text-lg font-semibold">{widget.title}</h3> : null}
        <PollWidget />
      </div>
    );
  }
  if (widget.widgetType === "popular") {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        <h3 className="font-serif text-lg font-semibold">{widget.title || "Popular"}</h3>
        <p className="mt-1 text-xs text-mute">See the homepage for trending stories.</p>
      </div>
    );
  }
  return null;
}

/** Minimal HTML allowlist-style strip of scripts. */
function sanitizeBasic(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+=(["']).*?\1/gi, "")
    .replace(/javascript:/gi, "");
}
