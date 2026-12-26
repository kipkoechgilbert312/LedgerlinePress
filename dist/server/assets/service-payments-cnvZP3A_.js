import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
//#region src/lib/news/service-payments.ts
/**
* Multi-method payments for premium services.
* Admin enables methods; M-Pesa STK and PayPal can auto-confirm; bank is reference-based / manual.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getServicePaymentConfig() {
	const r = (await (await getSql())`
    select
      service_payment_methods, services_auto_confirm,
      mpesa_enabled, paypal_enabled, paypal_client_id, paypal_client_secret, paypal_mode,
      paypal_auto_confirm_services,
      receiving_mpesa_till, receiving_mpesa_paybill, receiving_mpesa_paybill_account,
      receiving_mpesa_phone, receiving_bank_name, receiving_bank_account_name,
      receiving_bank_account_number, receiving_bank_branch, receiving_paypal_email, receiving_notes
    from site_settings where id = 1
  `)[0] || {};
	let methods = [
		"mpesa",
		"paypal",
		"bank"
	];
	try {
		const parsed = JSON.parse(String(r.service_payment_methods || "[]"));
		if (Array.isArray(parsed) && parsed.length) methods = parsed.map(String);
	} catch {}
	return {
		methods,
		mpesaEnabled: flag(r.mpesa_enabled),
		paypalEnabled: flag(r.paypal_enabled) && Boolean(text(r.paypal_client_id)),
		paypalClientId: text(r.paypal_client_id),
		paypalMode: text(r.paypal_mode) || "sandbox",
		paypalAutoConfirm: r.paypal_auto_confirm_services === void 0 || r.paypal_auto_confirm_services === null ? true : flag(r.paypal_auto_confirm_services),
		servicesAutoConfirm: r.services_auto_confirm === void 0 || r.services_auto_confirm === null ? true : flag(r.services_auto_confirm),
		receiving: {
			mpesaTill: text(r.receiving_mpesa_till),
			mpesaPaybill: text(r.receiving_mpesa_paybill),
			mpesaPaybillAccount: text(r.receiving_mpesa_paybill_account),
			mpesaPhone: text(r.receiving_mpesa_phone),
			bankName: text(r.receiving_bank_name),
			bankAccountName: text(r.receiving_bank_account_name),
			bankAccountNumber: text(r.receiving_bank_account_number),
			bankBranch: text(r.receiving_bank_branch),
			paypalEmail: text(r.receiving_paypal_email),
			notes: text(r.receiving_notes)
		}
	};
}
async function paypalAccessToken(clientId, secret, mode) {
	const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
	const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");
	const res = await fetch(`${base}/v1/oauth2/token`, {
		method: "POST",
		headers: {
			Authorization: `Basic ${auth}`,
			"Content-Type": "application/x-www-form-urlencoded"
		},
		body: "grant_type=client_credentials"
	});
	if (!res.ok) throw new Error(`PayPal token failed: ${res.status}`);
	const data = await res.json();
	if (!data.access_token) throw new Error("PayPal token missing");
	return data.access_token;
}
var servicePaymentConfigFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d42705568c150d439f68ea3bc92355ef70af38a9eedfa11f96591d269af4acfc"));
var createPaypalServiceOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("e447fc7fae8ec165b83ef94f087c2946f0d43ba5a4445f07c0c462fb3c059f14"));
var capturePaypalServiceOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("90f32dc4cec621ea13b822ce4244d742b864a21dcfb0e9720410797f877ea648"));
var submitManualPaymentRefFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("42686eba98769814acabde03c5ab39e8c9ca3098ea6165ecfced211222c50d93"));
//#endregion
export { servicePaymentConfigFn as a, paypalAccessToken as i, createPaypalServiceOrderFn as n, submitManualPaymentRefFn as o, getServicePaymentConfig as r, capturePaypalServiceOrderFn as t };

//# sourceMappingURL=service-payments-cnvZP3A_.js.map