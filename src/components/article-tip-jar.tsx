import { useState } from "react";
import { sendArticleTipFn } from "@/lib/news/api-functions";

export function ArticleTipJar(props: {
  articleId: string;
  authorId: string;
  authorName?: string;
}) {
  const [amount, setAmount] = useState("100");
  const [message, setMessage] = useState("");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(false);

  if (!props.authorId) return null;

  return (
    <div className="my-8 rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">Tip the author</p>
          <p className="text-xs text-mute">
            Support {props.authorName || "this writer"}. Platform fee applies.
          </p>
        </div>
        <button
          type="button"
          className="rounded-full bg-claret px-4 py-1.5 text-sm font-semibold text-white"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Send a tip"}
        </button>
      </div>
      {open ? (
        <form
          className="mt-4 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            setErr("");
            void sendArticleTipFn({
              data: {
                articleId: props.articleId,
                authorId: props.authorId,
                amountCents: Math.round((Number(amount) || 0) * 100),
                message,
                payMethod,
                phone,
              },
            })
              .then((r) => setMsg(r.message))
              .catch((ex) => setErr(ex instanceof Error ? ex.message : "Tip failed"));
          }}
        >
          <div className="flex flex-wrap gap-2">
            {["50", "100", "200", "500"].map((a) => (
              <button
                key={a}
                type="button"
                className={`rounded-full border px-3 py-1 text-sm ${
                  amount === a ? "border-claret bg-claret/10" : "border-line"
                }`}
                onClick={() => setAmount(a)}
              >
                {a} KES
              </button>
            ))}
            <input
              className="w-24 rounded border border-line px-2 py-1 text-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <select
            className="rounded border border-line px-2 py-1.5 text-sm"
            value={payMethod}
            onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
          >
            <option value="mpesa">M-Pesa</option>
            <option value="wallet">Wallet</option>
            <option value="pending">Other</option>
          </select>
          {payMethod === "mpesa" ? (
            <input
              className="ml-2 rounded border border-line px-2 py-1.5 text-sm"
              placeholder="2547…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          ) : null}
          <input
            className="w-full rounded border border-line px-3 py-2 text-sm"
            placeholder="Optional message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
            Pay tip
          </button>
        </form>
      ) : null}
      {msg ? <p className="mt-2 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </div>
  );
}
