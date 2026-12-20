import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { inputClass, btnClass, Field } from "@/components/ui";
import { submitClaimFn } from "@/lib/news/claim-function";

export const Route = createFileRoute("/claim")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: ClaimPage,
});

function ClaimPage() {
  const { chrome, today } = Route.useLoaderData();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("mpesa");
  const [code, setCode] = useState("");
  const [screenshot, setScreenshot] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <SiteFrame chrome={chrome} today={today}>
      <h1 className="font-serif text-4xl">Payment claim</h1>
      <p className="mt-2 max-w-xl text-sm text-mute">
        Paid for a sponsored ad or top-up but it did not reflect? Submit the transaction code and a screenshot.
        LedgerlinePress will verify and credit the correct account.
      </p>
      <form
        className="mt-8 max-w-lg space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setNote("");
          void submitClaimFn({
            data: {
              email,
              phone,
              amountCents: Math.round(Number(amount) * 100) || 0,
              method,
              transactionCode: code,
              screenshotUrl: screenshot,
              message,
            },
          }).then((res) => {
            setBusy(false);
            if (!res.ok) setError(res.error);
            else {
              setNote(res.message);
              setCode("");
              setScreenshot("");
              setMessage("");
            }
          });
        }}
      >
        <Field label="Email">
          <input className={inputClass} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="2547XXXXXXXX" />
        </Field>
        <Field label="Amount (KES)">
          <input className={inputClass} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Method">
          <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="mpesa">M-Pesa</option>
            <option value="bank">Bank</option>
            <option value="paypal">PayPal</option>
          </select>
        </Field>
        <Field label="Transaction / receipt code">
          <input className={inputClass} required value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
        <Field label="Screenshot URL (upload elsewhere and paste link for now)">
          <input className={inputClass} value={screenshot} onChange={(e) => setScreenshot(e.target.value)} />
        </Field>
        <Field label="Message">
          <textarea className={inputClass} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
        <button type="submit" className={btnClass} disabled={busy}>
          Submit claim
        </button>
        {error ? <p className="text-sm text-claret">{error}</p> : null}
        {note ? <p className="text-sm">{note}</p> : null}
      </form>
    </SiteFrame>
  );
}
