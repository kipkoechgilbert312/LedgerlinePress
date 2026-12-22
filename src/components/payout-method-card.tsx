/**
 * Payout method form shared by every role dashboard (same fields as the reporter dashboard).
 */
import { useEffect, useState } from "react";
import { DashCard } from "@/components/dashboard-shell";
import { btnClass, inputClass, Field } from "@/components/ui";
import { myPaymentMethodsFn, paymentFn, setMyCountryFn } from "@/lib/news/api-functions";
import { myPayoutDetailsFn } from "@/lib/news/payout-details-function";

const EMPTY = {
  method: "mpesa",
  accountName: "",
  bankName: "",
  accountNumber: "",
  branch: "",
  phone: "",
  paypalEmail: "",
};
const BASE_METHODS = [
  { code: "mpesa", name: "M-Pesa" },
  { code: "bank", name: "Bank transfer" },
  { code: "paypal", name: "PayPal" },
];
const COUNTRIES = [
  ["KE", "Kenya"],
  ["UG", "Uganda"],
  ["TZ", "Tanzania"],
  ["NG", "Nigeria"],
  ["GH", "Ghana"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["OTHER", "Other"],
];

/** Call once at the top of a dashboard so details are ready before the payout tab opens. */
export function usePayout() {
  const [form, setForm] = useState(EMPTY);
  const [country, setCountry] = useState("KE");
  const [methods, setMethods] = useState<{ code: string; name: string }[]>([]);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void myPayoutDetailsFn()
      .then((d) => {
        if (!d.method) return;
        setSaved(true);
        setForm({ ...d });
      })
      .catch(() => null);
    void myPaymentMethodsFn()
      .then((r) => {
        setCountry(r.country || "KE");
        setMethods(r.methods || []);
      })
      .catch(() => null);
  }, []);

  const set = (key: keyof typeof EMPTY, value: string) => setForm((f) => ({ ...f, [key]: value }));

  function changeCountry(code: string) {
    setCountry(code);
    if (code.length !== 2) return;
    void setMyCountryFn({ data: { country: code } })
      .then((r) => setMethods(r.methods || []))
      .catch((e) => setMsg(e instanceof Error ? e.message : "Could not update country"));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      await paymentFn({ data: form as any }).then((r: any) => {
        if (r?.ok === false) throw new Error(r.error || "Could not save payment method");
      });
      setSaved(true);
      setMsg("Payment method saved.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save payment method");
    } finally {
      setBusy(false);
    }
  }

  return { form, set, country, changeCountry, methods, saved, busy, msg, save };
}

export function PayoutMethodCard({ payout }: { payout: ReturnType<typeof usePayout> }) {
  const { form, set, country, changeCountry, methods, busy, msg, save } = payout;
  const options = [...BASE_METHODS];
  for (const m of methods) if (!options.some((o) => o.code === m.code)) options.push(m);
  if (form.method && !options.some((o) => o.code === form.method)) {
    options.push({ code: form.method, name: form.method });
  }
  const text = (label: string, key: keyof typeof EMPTY, type = "text") => (
    <Field label={label}>
      <input className={inputClass} type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </Field>
  );

  return (
    <DashCard
      title="Payout method"
      description="Choose how LedgerlinePress should pay you when earnings are approved."
    >
      <form className="space-y-3" onSubmit={save}>
        <Field label="Country">
          <select className={inputClass} value={country} onChange={(e) => changeCountry(e.target.value)}>
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
            {COUNTRIES.some(([code]) => code === country) ? null : <option value={country}>{country}</option>}
          </select>
        </Field>
        <Field label="Method">
          <select className={inputClass} value={form.method} onChange={(e) => set("method", e.target.value)}>
            {options.map((m) => (
              <option key={m.code} value={m.code}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        {text("Account name", "accountName")}
        {text("Phone (M-Pesa / mobile money)", "phone", "tel")}
        {text("Bank name", "bankName")}
        {text("Account number / wallet ID", "accountNumber")}
        {text("Bank branch", "branch")}
        {text("PayPal email", "paypalEmail", "email")}
        {msg ? (
          <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">
            {msg}
          </p>
        ) : null}
        <button type="submit" className={btnClass + " bg-claret text-white"} disabled={busy}>
          {busy ? "Saving…" : "Save payment method"}
        </button>
      </form>
    </DashCard>
  );
}
