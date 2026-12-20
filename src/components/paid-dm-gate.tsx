import { useEffect, useState } from "react";
import { canMessageUserFn, unlockPaidDmFn } from "@/lib/news/api-functions";

export function PaidDmGate(props: {
  toUserId: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<{
    required: boolean;
    unlocked: boolean;
    priceCents?: number;
    name?: string;
  } | null>(null);
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet">("mpesa");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    void canMessageUserFn({ data: { toUserId: props.toUserId } })
      .then(setState)
      .catch(() => setState({ required: false, unlocked: true }));
  }, [props.toUserId]);

  if (!state) return <p className="text-sm text-mute">Checking messaging…</p>;
  if (!state.required || state.unlocked) return <>{props.children}</>;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="font-semibold">Paid message</p>
      <p className="mt-1 text-sm text-mute">
        {state.name || "This creator"} requires a one-time unlock (
        {((state.priceCents || 0) / 100).toLocaleString()} KES). Platform fee applies to the
        creator’s share.
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <select
          className="rounded border border-line px-2 py-1"
          value={payMethod}
          onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
        >
          <option value="mpesa">M-Pesa</option>
          <option value="wallet">Wallet</option>
        </select>
        {payMethod === "mpesa" ? (
          <input
            className="rounded border border-line px-2 py-1"
            placeholder="2547…"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        ) : null}
        <button
          type="button"
          className="rounded bg-claret px-3 py-1 font-semibold text-white"
          onClick={() =>
            void unlockPaidDmFn({
              data: { toUserId: props.toUserId, payMethod, phone },
            })
              .then((r) => {
                setMsg(r.message);
                if (r.unlocked) setState({ ...state, unlocked: true });
              })
              .catch((e) => setErr(e instanceof Error ? e.message : "Failed"))
          }
        >
          Unlock messaging
        </button>
      </div>
      {msg ? <p className="mt-2 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </div>
  );
}
