import { useState } from "react";
import { subscribeSeoEmailFn } from "@/lib/news/seo-revenue-suite-function";
import { btnClass, inputClass } from "@/components/ui";

export function EmailCaptureBox({ sourcePage = "/" }: { sourcePage?: string }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <p className="text-sm font-semibold text-ink">Get the LedgerlinePress briefing</p>
      <p className="text-xs text-mute mt-1">Top stories and local updates by email. Free.</p>
      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void subscribeSeoEmailFn({ data: { email, sourcePage } })
            .then((r) => setMsg(r.message))
            .catch((err) => setMsg(err instanceof Error ? err.message : "Failed"));
        }}
      >
        <input
          className={inputClass + " min-w-[12rem] flex-1"}
          type="email"
          required
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className={btnClass + " bg-claret text-white"}>
          Subscribe
        </button>
      </form>
      {msg ? <p className="mt-2 text-xs text-mute">{msg}</p> : null}
    </div>
  );
}
