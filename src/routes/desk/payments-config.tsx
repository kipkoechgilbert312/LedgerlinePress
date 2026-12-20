/**
 * Desk: configure all payment gateway keys/APIs.
 * Operator only pastes keys — integration code is already wired.
 */
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  paymentGatewaysAdminFn,
  savePaymentGatewayFn,
  adminSaveManualPaymentMethodFn,
  listManualPaymentMethodsFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/desk/payments-config")({
  component: PaymentsConfigPage,
});

function PaymentsConfigPage() {
  const [gateways, setGateways] = useState<any[]>([]);
  const [manual, setManual] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [focusGateway, setFocusGateway] = useState<string | null>(null);
  const [edit, setEdit] = useState<Record<string, any>>({});
  const [manualForm, setManualForm] = useState({
    key: "mpesa_till",
    name: "M-Pesa Till",
    instructions: "",
    accountNumber: "",
    logoUrl: "",
  });

  async function load() {
    try {
      setGateways((await paymentGatewaysAdminFn()) as any[]);
      setManual(((await listManualPaymentMethodsFn({ data: {} as any }).catch(() => [])) as any) || []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed to load");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-4 sm:p-6">
      <header className="rounded-3xl border border-line bg-card p-6 shadow-sm">
        <h1 className="font-serif text-2xl text-claret">Payment methods & API keys</h1>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          All gateways are already wired in LedgerlinePress. Your only job is to enable methods and paste keys from each
          provider (Daraja, PayPal, Stripe, Flutterwave, Paystack, etc.). Secrets never display after save.
        </p>
      </header>

      {msg ? <p className="text-sm text-teal-900">{msg}</p> : null}

      {/* Prominent Stripe & PayPal admin buttons */}
      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="font-semibold text-ink">Card & wallet rails</h2>
        <p className="mt-1 text-xs text-mute">
          One-click enable and jump to API keys. Full gateway list is below.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-[#635BFF]/40 bg-[#635BFF] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5851e0]"
            onClick={() => {
              const g = gateways.find((x) => x.code === "stripe");
              setFocusGateway("stripe");
              setEdit((prev) => ({
                ...prev,
                stripe: { ...(prev.stripe || {}), enabled: true, mode: prev.stripe?.mode || g?.mode || "sandbox" },
              }));
              void savePaymentGatewayFn({
                data: {
                  code: "stripe",
                  enabled: true,
                  publicKey: edit.stripe?.publicKey ?? g?.publicKey,
                  secretKey: edit.stripe?.secretKey || undefined,
                  mode: edit.stripe?.mode ?? g?.mode ?? "sandbox",
                  countries: g?.countries || [],
                } as any,
              })
                .then(() => {
                  setMsg("Stripe enabled. Paste publishable + secret keys below, then Save Stripe.");
                  return load();
                })
                .catch((err) => setMsg(err instanceof Error ? err.message : "Stripe enable failed"));
              requestAnimationFrame(() => {
                document.getElementById("gateway-stripe")?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }}
          >
            <span className="text-base" aria-hidden>
              ▣
            </span>
            Stripe
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-[#003087]/30 bg-[#FFC439] px-5 py-3 text-sm font-semibold text-[#003087] shadow-sm hover:bg-[#f5b820]"
            onClick={() => {
              const g = gateways.find((x) => x.code === "paypal");
              setFocusGateway("paypal");
              setEdit((prev) => ({
                ...prev,
                paypal: { ...(prev.paypal || {}), enabled: true, mode: prev.paypal?.mode || g?.mode || "sandbox" },
              }));
              void savePaymentGatewayFn({
                data: {
                  code: "paypal",
                  enabled: true,
                  publicKey: edit.paypal?.publicKey ?? g?.publicKey,
                  secretKey: edit.paypal?.secretKey || undefined,
                  mode: edit.paypal?.mode ?? g?.mode ?? "sandbox",
                  countries: g?.countries || [],
                } as any,
              })
                .then(() => {
                  setMsg("PayPal enabled. Paste Client ID + Secret below, then Save PayPal.");
                  return load();
                })
                .catch((err) => setMsg(err instanceof Error ? err.message : "PayPal enable failed"));
              requestAnimationFrame(() => {
                document.getElementById("gateway-paypal")?.scrollIntoView({ behavior: "smooth", block: "center" });
              });
            }}
          >
            <span className="text-base" aria-hidden>
              ▶
            </span>
            PayPal
          </button>
          <a
            href="#gateway-stripe"
            className="inline-flex items-center rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-ink/40"
            onClick={() => setFocusGateway("stripe")}
          >
            Configure Stripe keys →
          </a>
          <a
            href="#gateway-paypal"
            className="inline-flex items-center rounded-xl border border-line bg-paper px-4 py-3 text-sm font-medium text-ink hover:border-ink/40"
            onClick={() => setFocusGateway("paypal")}
          >
            Configure PayPal keys →
          </a>
        </div>
      </section>

      <div className="space-y-4">
        {gateways.map((g) => {
          const e = edit[g.code] || {
            enabled: g.enabled,
            publicKey: g.publicKey || "",
            secretKey: "",
            mode: g.mode || "sandbox",
            countries: Array.isArray(g.countries) ? g.countries.join(", ") : "",
          };
          const isFocus = focusGateway === g.code;
          return (
            <section
              id={`gateway-${g.code}`}
              key={g.code}
              className={
                "rounded-2xl border bg-card p-5 shadow-sm " +
                (isFocus ? "border-claret ring-2 ring-claret/30" : "border-line")
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-ink">{g.name}</h2>
                  <p className="text-[11px] text-mute">{g.instructions}</p>
                  <p className="mt-1 text-[11px]">
                    Status:{" "}
                    <span className={g.enabled ? "text-teal-800" : "text-mute"}>
                      {g.enabled ? "Enabled" : "Disabled"}
                    </span>
                    {g.secretKeySet ? " · Secret on file" : " · No secret yet"}
                    {g.mode ? ` · ${g.mode}` : ""}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={e.enabled ?? g.enabled}
                    onChange={(ev) => setEdit({ ...edit, [g.code]: { ...e, enabled: ev.target.checked } })}
                  />
                  Enable
                </label>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <input
                  className={inputClass}
                  placeholder="Public / client key"
                  value={e.publicKey ?? g.publicKey ?? ""}
                  onChange={(ev) => setEdit({ ...edit, [g.code]: { ...e, publicKey: ev.target.value } })}
                />
                <input
                  className={inputClass}
                  placeholder={g.secretKeySet ? "Secret (leave blank to keep)" : "Secret / API key"}
                  type="password"
                  autoComplete="off"
                  value={e.secretKey ?? ""}
                  onChange={(ev) => setEdit({ ...edit, [g.code]: { ...e, secretKey: ev.target.value } })}
                />
                <select
                  className={inputClass}
                  value={e.mode ?? g.mode ?? "sandbox"}
                  onChange={(ev) => setEdit({ ...edit, [g.code]: { ...e, mode: ev.target.value } })}
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="live">Live</option>
                </select>
                <input
                  className={inputClass}
                  placeholder="Countries ISO (comma) empty=all"
                  value={e.countries ?? (Array.isArray(g.countries) ? g.countries.join(",") : "")}
                  onChange={(ev) => setEdit({ ...edit, [g.code]: { ...e, countries: ev.target.value } })}
                />
              </div>
              <button
                type="button"
                className={
                  btnClass +
                  " mt-3 text-paper " +
                  (g.code === "stripe"
                    ? "bg-[#635BFF] hover:bg-[#5851e0]"
                    : g.code === "paypal"
                      ? "bg-[#003087] hover:bg-[#00266b]"
                      : "bg-claret")
                }
                onClick={() => {
                  const cur = edit[g.code] || {};
                  void savePaymentGatewayFn({
                    data: {
                      code: g.code,
                      enabled: cur.enabled ?? g.enabled,
                      publicKey: cur.publicKey,
                      secretKey: cur.secretKey || undefined,
                      mode: cur.mode ?? g.mode,
                      countries: typeof cur.countries === "string"
                        ? cur.countries.split(",").map((s: string) => s.trim()).filter(Boolean)
                        : g.countries,
                    } as any,
                  })
                    .then(() => {
                      setMsg(`${g.name} saved.`);
                      setEdit({ ...edit, [g.code]: { ...cur, secretKey: "" } });
                      return load();
                    })
                    .catch((err) => setMsg(err instanceof Error ? err.message : "Save failed"));
                }}
              >
                Save {g.name}
              </button>
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="font-semibold">Manual payment methods</h2>
        <p className="text-xs text-mute mt-1">Till, Paybill, Pochi, bank, PayPal address, etc. Users upload proof.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input className={inputClass} placeholder="Key e.g. mpesa_till" value={manualForm.key} onChange={(e) => setManualForm({ ...manualForm, key: e.target.value })} />
          <input className={inputClass} placeholder="Display name" value={manualForm.name} onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })} />
          <input className={inputClass} placeholder="Account / till number" value={manualForm.accountNumber} onChange={(e) => setManualForm({ ...manualForm, accountNumber: e.target.value })} />
          <input className={inputClass} placeholder="Logo URL (optional)" value={manualForm.logoUrl} onChange={(e) => setManualForm({ ...manualForm, logoUrl: e.target.value })} />
          <textarea className={areaClass + " sm:col-span-2"} placeholder="Pay instructions shown to users" rows={2} value={manualForm.instructions} onChange={(e) => setManualForm({ ...manualForm, instructions: e.target.value })} />
        </div>
        <button
          type="button"
          className={btnClass + " mt-3"}
          onClick={() => {
            void adminSaveManualPaymentMethodFn({ data: manualForm as any })
              .then(() => {
                setMsg("Manual method saved.");
                return load();
              })
              .catch((err) => setMsg(err instanceof Error ? err.message : "Failed"));
          }}
        >
          Save manual method
        </button>
        <ul className="mt-3 text-xs text-mute">
          {manual.map((m) => (
            <li key={m.key || m.id}>
              {m.name || m.key} · {m.accountNumber || m.account_number || ""}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
