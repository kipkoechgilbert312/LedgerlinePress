import { useState } from "react";
import { validateAndSavePayoutDetailsFn, requestAutoWithdrawFn } from "@/lib/news/engagement-payments-rewards-function";
import { btnClass, inputClass } from "@/components/ui";

export function PayoutDetailsForm() {
  const [method, setMethod] = useState("mpesa");
  const [details, setDetails] = useState("");
  const [msg, setMsg] = useState("");
  const [valid, setValid] = useState<boolean | null>(null);

  return (
    <div className="rounded-2xl border border-line p-4 space-y-3 max-w-md">
      <h3 className="font-semibold text-sm">Payout details</h3>
      <p className="text-xs text-mute">
        Required before withdrawals. The system validates format (M-Pesa number, bank account, PayPal email, USDT, Bybit).
      </p>
      <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="mpesa">M-Pesa</option>
        <option value="bank">Bank</option>
        <option value="paypal">PayPal</option>
        <option value="usdt">USDT</option>
        <option value="bybit">Bybit</option>
      </select>
      <input
        className={inputClass}
        placeholder="Phone / account / email / wallet"
        value={details}
        onChange={(e) => setDetails(e.target.value)}
      />
      <button
        type="button"
        className={btnClass}
        onClick={() =>
          void validateAndSavePayoutDetailsFn({
            data: { method, details, autoWithdraw: true },
          }).then((r) => {
            setValid(r.valid);
            setMsg(r.hint);
          })
        }
      >
        Save & validate
      </button>
      {msg ? (
        <p className={`text-xs ${valid ? "text-teal-800" : "text-amber-800"}`}>{msg}</p>
      ) : null}
      <button
        type="button"
        className={btnClass + " w-full"}
        onClick={() =>
          void requestAutoWithdrawFn({ data: {} })
            .then((r) => setMsg(r.message))
            .catch((e) => setMsg(e?.message || "Failed"))
        }
      >
        Request withdrawal
      </button>
    </div>
  );
}
