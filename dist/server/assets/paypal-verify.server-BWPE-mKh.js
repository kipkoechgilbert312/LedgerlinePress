import { a as getSql } from "./db-dKBOLXm0.js";
import { i as paypalAccessToken } from "./service-payments-cnvZP3A_.js";
import { t as getSecuritySettings } from "./settings.server-Ci4G30YW.js";
//#region src/lib/payments/paypal-verify.server.ts
/** Asks PayPal whether this webhook is genuine. Anything unconfirmed is false. */
async function isGenuinePaypalEvent(headers, event) {
	const { paypalWebhookId } = await getSecuritySettings();
	if (!paypalWebhookId) return false;
	const c = (await (await getSql())`
    select paypal_client_id, paypal_client_secret, paypal_mode from site_settings where id = 1
  `)[0];
	if (!c?.paypal_client_id || !c?.paypal_client_secret) return false;
	const mode = String(c.paypal_mode || "");
	const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
	const token = await paypalAccessToken(String(c.paypal_client_id), String(c.paypal_client_secret), mode);
	const h = (name) => headers.get(`paypal-${name}`) || "";
	const res = await fetch(`${base}/v1/notifications/verify-webhook-signature`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			auth_algo: h("auth-algo"),
			cert_url: h("cert-url"),
			transmission_id: h("transmission-id"),
			transmission_sig: h("transmission-sig"),
			transmission_time: h("transmission-time"),
			webhook_id: paypalWebhookId,
			webhook_event: event
		})
	});
	if (!res.ok) throw new Error(`PayPal verification failed: ${res.status}`);
	return (await res.json()).verification_status === "SUCCESS";
}
//#endregion
export { isGenuinePaypalEvent };

//# sourceMappingURL=paypal-verify.server-BWPE-mKh.js.map