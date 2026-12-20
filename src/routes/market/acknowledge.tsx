import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { buyerAcknowledgeFn } from "@/lib/news/minishop-complete-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/market/acknowledge")({
  validateSearch: (s: Record<string, any>) => ({ token: String(s.token || "") }),
  component: AckPage,
});

function AckPage() {
  const { token } = Route.useSearch();
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl text-claret">Confirm delivery</h1>
        <p className="text-sm text-mute">
          Confirm you received your parcel. This marks the order as delivered and helps release the seller payout.
        </p>
        {!done ? (
          <button
            type="button"
            className={btnClass}
            disabled={!token}
            onClick={() =>
              void buyerAcknowledgeFn({ data: { token } })
                .then((r) => {
                  setMsg(r.message);
                  setDone(true);
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            I received my parcel
          </button>
        ) : null}
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      </div>
    </SiteFrame>
  );
}
