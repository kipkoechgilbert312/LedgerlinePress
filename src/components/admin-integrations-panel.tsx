import { useEffect, useState } from "react";
import {
  getIntegrationSettingsFn,
  saveIntegrationSettingsFn,
  getThemeSettingsFn,
  saveThemeSettingsFn,
  listNotificationTemplatesFn,
  saveNotificationTemplateFn,
} from "@/lib/news/hr-integrations.server";
import {
  listDeductionRulesFn,
  saveDeductionRuleFn,
  adminClassifiedSettingsFn,
  getClassifiedTermsFn,
  adminSaveClassifiedPolicyFn,
} from "@/lib/news/classifieds-complete-function";
import {
  getPaymentPolicyFn,
  adminSavePaymentPolicyFn,
  adminSaveReceiveAccountFn,
} from "@/lib/news/platform-payments-function";
import { btnClass, inputClass } from "@/components/ui";
import {
  paymentGatewaysAdminFn,
  savePaymentGatewayFn,
} from "@/lib/news/api-functions";

export function AdminIntegrationsPanel() {
  const [integ, setInteg] = useState<any>(null);
  const [theme, setTheme] = useState<any>(null);
  const [templates, setTemplates] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [deductions, setDeductions] = useState<any[]>([]);
  const [payPol, setPayPol] = useState<any>(null);
  const [gateways, setGateways] = useState<any[]>([]);

  async function load() {
    setInteg(await getIntegrationSettingsFn().catch(() => null));
    setTheme(await getThemeSettingsFn().catch(() => null));
    setTemplates((await listNotificationTemplatesFn().catch(() => [])) as any[]);
    setDeductions((await listDeductionRulesFn().catch(() => [])) as any[]);
    setPayPol(await getPaymentPolicyFn().catch(() => null));
    setGateways((await paymentGatewaysAdminFn().catch(() => [])) as any[]);
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold">Integrations</h2>
        <p className="text-xs text-mute">
          Enable channels. Put API secrets in environment variables (TWILIO_*, OPENAI_API_KEY, RECAPTCHA_SECRET_KEY).
        </p>
        {integ ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {(
              [
                ["recaptcha_enabled", "Google reCAPTCHA", "recaptchaEnabled"],
                ["twilio_enabled", "Twilio SMS", "twilioEnabled"],
                ["whatsapp_enabled", "WhatsApp notifications", "whatsappEnabled"],
                ["openai_enabled", "OpenAI", "openaiEnabled"],
                ["n8n_enabled", "n8n webhooks", "n8nEnabled"],
                ["landing_page_enabled", "Landing page on", "landingPageEnabled"],
              ] as const
            ).map(([key, label, api]) => (
              <label key={key} className="flex items-center gap-1 border rounded px-2 py-1">
                <input
                  type="checkbox"
                  checked={!!integ[key]}
                  onChange={(e) =>
                    void saveIntegrationSettingsFn({
                      data: { [api]: e.target.checked },
                    }).then(load)
                  }
                />
                {label}
              </label>
            ))}
          </div>
        ) : null}
        {integ ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input
              className={inputClass}
              placeholder="reCAPTCHA site key"
              defaultValue={integ.recaptcha_site_key || ""}
              onBlur={(e) =>
                void saveIntegrationSettingsFn({ data: { recaptchaSiteKey: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="Twilio from number"
              defaultValue={integ.twilio_from_number || ""}
              onBlur={(e) =>
                void saveIntegrationSettingsFn({ data: { twilioFromNumber: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="WhatsApp from"
              defaultValue={integ.whatsapp_from || ""}
              onBlur={(e) =>
                void saveIntegrationSettingsFn({ data: { whatsappFrom: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="n8n webhook URL"
              defaultValue={integ.n8n_webhook_url || ""}
              onBlur={(e) =>
                void saveIntegrationSettingsFn({ data: { n8nWebhookUrl: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="OpenAI model"
              defaultValue={integ.openai_model || "gpt-4o-mini"}
              onBlur={(e) =>
                void saveIntegrationSettingsFn({ data: { openaiModel: e.target.value } })
              }
            />
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Theme</h2>
        {theme ? (
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <select
              className={inputClass}
              value={theme.mode || "light"}
              onChange={(e) => void saveThemeSettingsFn({ data: { mode: e.target.value } }).then(load)}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
            <select
              className={inputClass}
              value={theme.font_style || "serif"}
              onChange={(e) => void saveThemeSettingsFn({ data: { fontStyle: e.target.value } }).then(load)}
            >
              <option value="serif">Serif</option>
              <option value="sans">Sans</option>
              <option value="mono">Mono</option>
            </select>
            <label className="flex items-center gap-1 border rounded px-2 py-1">
              <input
                type="checkbox"
                checked={!!theme.rtl}
                onChange={(e) => void saveThemeSettingsFn({ data: { rtl: e.target.checked } }).then(load)}
              />
              RTL
            </label>
            <input
              className={inputClass + " w-28"}
              type="color"
              defaultValue={theme.primary_color || "#8B0000"}
              onChange={(e) => void saveThemeSettingsFn({ data: { primaryColor: e.target.value } })}
            />
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Email / SMS / WhatsApp templates</h2>
        <ul className="mt-2 space-y-2 text-xs max-h-48 overflow-auto">
          {templates.map((t) => (
            <li key={t.id} className="border rounded px-2 py-1">
              <span className="font-medium">{t.name}</span> · {t.channel} · {t.template_key}
            </li>
          ))}
        </ul>
      </section>

      <section>

      <section>
        <h2 className="text-lg font-semibold">Platform payments (LedgerlinePress)</h2>
        <p className="text-xs text-mute mb-2">
          Force all money through platform accounts. Direct user pay-details only if globally allowed + user authorized.
        </p>
        {payPol?.policy ? (
          <div className="flex flex-wrap gap-2 text-xs">
            <label className="flex items-center gap-1 border rounded px-2 py-1">
              <input type="checkbox" checked={!!payPol.policy.force_platform_collect}
                onChange={(e) => void adminSavePaymentPolicyFn({ data: { forcePlatformCollect: e.target.checked } }).then(load)} />
              Force platform collect
            </label>
            <label className="flex items-center gap-1 border rounded px-2 py-1">
              <input type="checkbox" checked={!!payPol.policy.allow_direct_receive_global}
                onChange={(e) => void adminSavePaymentPolicyFn({ data: { allowDirectReceiveGlobal: e.target.checked } }).then(load)} />
              Allow direct receive (exception)
            </label>
            <label className="flex items-center gap-1 border rounded px-2 py-1">
              <input type="checkbox" checked={payPol.policy.withdraw_enabled !== false}
                onChange={(e) => void adminSavePaymentPolicyFn({ data: { withdrawEnabled: e.target.checked } }).then(load)} />
              Withdrawals on
            </label>
            <input className={inputClass + " w-24"} type="number" placeholder="Fee bps"
              defaultValue={payPol.policy.withdraw_fee_bps || 0}
              onBlur={(e) => void adminSavePaymentPolicyFn({ data: { withdrawFeeBps: Number(e.target.value) } })} />
            <input className={inputClass + " w-24"} type="number" placeholder="Min cents"
              defaultValue={payPol.policy.withdraw_min_cents || 1}
              onBlur={(e) => void adminSavePaymentPolicyFn({ data: { withdrawMinCents: Number(e.target.value) } })} />
          </div>
        ) : null}
      </section>


      <section className="rounded-xl border border-line bg-card p-4 space-y-3">
        <h2 className="text-lg font-semibold">Stripe &amp; PayPal</h2>
        <p className="text-xs text-mute">
          Enable card and wallet rails for the newsroom. Configure full API keys under Desk → Payment methods.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[#635BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5851e0]"
            onClick={() => {
              void savePaymentGatewayFn({
                data: { code: "stripe", enabled: true, mode: "sandbox" } as any,
              })
                .then(() => {
                  setMsg("Stripe enabled. Open Payment methods to paste keys.");
                  return load();
                })
                .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"));
            }}
          >
            Enable Stripe
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[#FFC439] px-4 py-2 text-sm font-semibold text-[#003087] hover:bg-[#f5b820]"
            onClick={() => {
              void savePaymentGatewayFn({
                data: { code: "paypal", enabled: true, mode: "sandbox" } as any,
              })
                .then(() => {
                  setMsg("PayPal enabled. Open Payment methods to paste Client ID + Secret.");
                  return load();
                })
                .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"));
            }}
          >
            Enable PayPal
          </button>
          <a
            href="/desk/payments-config#gateway-stripe"
            className="inline-flex items-center rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:border-ink/40"
          >
            Stripe settings →
          </a>
          <a
            href="/desk/payments-config#gateway-paypal"
            className="inline-flex items-center rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:border-ink/40"
          >
            PayPal settings →
          </a>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-mute">
          {(() => {
            const stripe = gateways.find((g) => g.code === "stripe");
            const paypal = gateways.find((g) => g.code === "paypal");
            return (
              <>
                <span>
                  Stripe:{" "}
                  <strong className={stripe?.enabled ? "text-teal-800" : ""}>
                    {stripe?.enabled ? "On" : "Off"}
                  </strong>
                  {stripe?.secretKeySet ? " · key on file" : ""}
                </span>
                <span>
                  PayPal:{" "}
                  <strong className={paypal?.enabled ? "text-teal-800" : ""}>
                    {paypal?.enabled ? "On" : "Off"}
                  </strong>
                  {paypal?.secretKeySet ? " · key on file" : ""}
                </span>
              </>
            );
          })()}
        </div>
      </section>

<h2 className="text-lg font-semibold">Earnings deductions (LedgerlinePress)</h2>
        <p className="text-xs text-mute">Fee and tax basis points on earnings sources before net credit.</p>
        <ul className="mt-2 space-y-1 text-xs">
          {deductions.map((d) => (
            <li key={d.source_key} className="flex flex-wrap gap-2 items-center border rounded px-2 py-1">
              <input
                type="checkbox"
                checked={d.enabled !== false}
                onChange={(e) =>
                  void saveDeductionRuleFn({
                    data: { sourceKey: d.source_key, enabled: e.target.checked },
                  }).then(load)
                }
              />
              <span className="min-w-[8rem] font-medium">{d.label || d.source_key}</span>
              <input
                className={inputClass + " w-20"}
                type="number"
                defaultValue={d.fee_bps}
                onBlur={(e) =>
                  void saveDeductionRuleFn({
                    data: { sourceKey: d.source_key, feeBps: Number(e.target.value) },
                  }).then(load)
                }
              />
              <span>fee bps</span>
              <input
                className={inputClass + " w-20"}
                type="number"
                defaultValue={d.tax_bps}
                onBlur={(e) =>
                  void saveDeductionRuleFn({
                    data: { sourceKey: d.source_key, taxBps: Number(e.target.value) },
                  }).then(load)
                }
              />
              <span>tax bps</span>
            </li>
          ))}
        </ul>
      </section>
      <section>

      <section>
        <h2 className="text-lg font-semibold">Classifieds terms & auto-approval</h2>
        <p className="text-xs text-mute mb-2">
          Listings must accept LedgerlinePress terms. System scans text/images for banned content.
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          <button type="button" className={btnClass}
            onClick={() => void adminClassifiedSettingsFn({ data: { autoApprove: true } }).then(() => setMsg("Auto-approve all ON"))}>
            Auto-approve all
          </button>
          <button type="button" className={btnClass}
            onClick={() => void adminClassifiedSettingsFn({ data: { autoApprove: false } }).then(() => setMsg("Auto-approve all OFF"))}>
            Disable auto-approve all
          </button>
          <button type="button" className={btnClass}
            onClick={() => void adminSaveClassifiedPolicyFn({ data: { autoApproveAfterVerify: true } }).then(() => setMsg("Auto-approve after verification ON"))}>
            Auto-approve after verification
          </button>
          <button type="button" className={btnClass}
            onClick={() => void adminSaveClassifiedPolicyFn({ data: { autoApproveAfterVerify: false } }).then(() => setMsg("Auto-approve after verification OFF"))}>
            Manual review even if verified
          </button>
          <button type="button" className={btnClass}
            onClick={() => void adminSaveClassifiedPolicyFn({ data: { requireTermsAccept: true } }).then(() => setMsg("Terms required"))}>
            Require terms accept
          </button>
        </div>
      </section>

        <h2 className="text-lg font-semibold">Classifieds monetization</h2>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <button type="button" className={btnClass} onClick={() => void adminClassifiedSettingsFn({ data: { requirePackage: true } }).then(() => setMsg("Require package ON"))}>Require package to post</button>
          <button type="button" className={btnClass} onClick={() => void adminClassifiedSettingsFn({ data: { requirePackage: false } }).then(() => setMsg("Require package OFF"))}>Allow free post</button>
          <button type="button" className={btnClass} onClick={() => void adminClassifiedSettingsFn({ data: { requireVerification: true } }).then(() => setMsg("Verification required"))}>Require seller verification</button>
          <button type="button" className={btnClass} onClick={() => void adminClassifiedSettingsFn({ data: { autoApprove: true } }).then(() => setMsg("Auto-approve ON"))}>Auto-approve listings</button>
        </div>
      </section>

      {msg ? <p className="text-sm">{msg}</p> : null}
    </div>
  );
}
