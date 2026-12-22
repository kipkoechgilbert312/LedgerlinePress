import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { d as markServiceOrderPaid, r as getOrderById } from "./services-dHD0Ahn7.js";
//#region src/lib/news/service-payments.ts?tss-serverfn-split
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
/** Create a PayPal order for a service order; returns approval URL. */
async function createPaypalServiceOrder(orderId, returnUrl, cancelUrl) {
	const sql = await getSql();
	const c = (await sql`
    select paypal_enabled, paypal_client_id, paypal_client_secret, paypal_mode
    from site_settings where id = 1
  `)[0] || {};
	if (!flag(c.paypal_enabled)) throw new Error("PayPal is not enabled by LedgerlinePress.");
	const clientId = text(c.paypal_client_id);
	const secret = text(c.paypal_client_secret);
	if (!clientId || !secret) throw new Error("PayPal credentials are not configured.");
	const order = await getOrderById(orderId);
	if (!order) throw new Error("Order not found.");
	if ([
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status)) throw new Error("Order is already paid.");
	const mode = text(c.paypal_mode) || "sandbox";
	const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
	const token = await paypalAccessToken(clientId, secret, mode);
	const currency = (order.currency || "USD").toUpperCase() === "KES" ? "USD" : (order.currency || "USD").toUpperCase();
	const value = (order.amountCents / 100).toFixed(2);
	const body = {
		intent: "CAPTURE",
		purchase_units: [{
			reference_id: orderId.slice(0, 64),
			description: `Ledgerline service ${order.serviceTitle || orderId}`.slice(0, 120),
			custom_id: orderId,
			amount: {
				currency_code: currency === "KES" ? "USD" : currency,
				value
			}
		}],
		application_context: {
			return_url: returnUrl,
			cancel_url: cancelUrl,
			user_action: "PAY_NOW",
			shipping_preference: "NO_SHIPPING"
		}
	};
	const res = await fetch(`${base}/v2/checkout/orders`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify(body)
	});
	const raw = await res.json();
	if (!res.ok) throw new Error(`PayPal create order failed: ${JSON.stringify(raw)}`);
	const paypalOrderId = text(raw.id);
	const approve = (raw.links || []).find((l) => l.rel === "approve")?.href || "";
	if (!paypalOrderId || !approve) throw new Error("PayPal did not return an approval link.");
	await sql`
    update service_orders set
      payment_method = 'paypal',
      payment_ref = ${paypalOrderId},
      status = 'pending_payment',
      updated_at = now()
    where id = ${orderId}
  `;
	return {
		paypalOrderId,
		approveUrl: approve
	};
}
async function capturePaypalServiceOrder(paypalOrderId) {
	const sql = await getSql();
	const c = (await sql`
    select paypal_client_id, paypal_client_secret, paypal_mode, paypal_auto_confirm_services, services_auto_confirm
    from site_settings where id = 1
  `)[0] || {};
	const mode = text(c.paypal_mode) || "sandbox";
	const base = mode === "production" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
	const token = await paypalAccessToken(text(c.paypal_client_id), text(c.paypal_client_secret), mode);
	const raw = await (await fetch(`${base}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		}
	})).json();
	const status = text(raw.status);
	const customId = text(raw?.purchase_units?.[0]?.payments?.captures?.[0]?.custom_id) || text(raw?.purchase_units?.[0]?.reference_id);
	const auto = c.paypal_auto_confirm_services === void 0 || c.paypal_auto_confirm_services === null ? true : flag(c.paypal_auto_confirm_services);
	const servicesAuto = c.services_auto_confirm === void 0 || c.services_auto_confirm === null ? true : flag(c.services_auto_confirm);
	if (status === "COMPLETED" && auto && servicesAuto) {
		const orders = await sql`
      select id from service_orders
      where payment_ref = ${paypalOrderId}
         or id = ${customId}
      limit 1
    `;
		if (orders[0]) {
			await markServiceOrderPaid({
				orderId: text(orders[0].id),
				paymentMethod: "paypal",
				paymentRef: paypalOrderId
			});
			return {
				status: "COMPLETED",
				orderId: text(orders[0].id)
			};
		}
	}
	return { status: status || "UNKNOWN" };
}
async function submitManualPaymentRef(input) {
	const sql = await getSql();
	const ref = text(input.reference).slice(0, 120);
	if (ref.length < 4) throw new Error("Enter a valid payment reference.");
	await sql`
    update service_orders set
      payment_method = ${input.method},
      payment_ref = ${ref},
      admin_note = ${text(input.note).slice(0, 300)},
      status = 'pending_payment',
      updated_at = now()
    where id = ${input.orderId} and status in ('draft', 'pending_payment')
  `;
}
var servicePaymentConfigFn_createServerFn_handler = createServerRpc({
	id: "d42705568c150d439f68ea3bc92355ef70af38a9eedfa11f96591d269af4acfc",
	name: "servicePaymentConfigFn",
	filename: "src/lib/news/service-payments.ts"
}, (opts) => servicePaymentConfigFn.__executeServer(opts));
var servicePaymentConfigFn = createServerFn({ method: "GET" }).handler(servicePaymentConfigFn_createServerFn_handler, async () => getServicePaymentConfig());
var createPaypalServiceOrderFn_createServerFn_handler = createServerRpc({
	id: "e447fc7fae8ec165b83ef94f087c2946f0d43ba5a4445f07c0c462fb3c059f14",
	name: "createPaypalServiceOrderFn",
	filename: "src/lib/news/service-payments.ts"
}, (opts) => createPaypalServiceOrderFn.__executeServer(opts));
var createPaypalServiceOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createPaypalServiceOrderFn_createServerFn_handler, async ({ data }) => createPaypalServiceOrder(data.orderId, data.returnUrl, data.cancelUrl));
var capturePaypalServiceOrderFn_createServerFn_handler = createServerRpc({
	id: "90f32dc4cec621ea13b822ce4244d742b864a21dcfb0e9720410797f877ea648",
	name: "capturePaypalServiceOrderFn",
	filename: "src/lib/news/service-payments.ts"
}, (opts) => capturePaypalServiceOrderFn.__executeServer(opts));
var capturePaypalServiceOrderFn = createServerFn({ method: "POST" }).validator((input) => input).handler(capturePaypalServiceOrderFn_createServerFn_handler, async ({ data }) => capturePaypalServiceOrder(data.paypalOrderId));
var submitManualPaymentRefFn_createServerFn_handler = createServerRpc({
	id: "42686eba98769814acabde03c5ab39e8c9ca3098ea6165ecfced211222c50d93",
	name: "submitManualPaymentRefFn",
	filename: "src/lib/news/service-payments.ts"
}, (opts) => submitManualPaymentRefFn.__executeServer(opts));
var submitManualPaymentRefFn = createServerFn({ method: "POST" }).validator((input) => input).handler(submitManualPaymentRefFn_createServerFn_handler, async ({ data }) => {
	await submitManualPaymentRef(data);
	return { ok: true };
});
//#endregion
export { capturePaypalServiceOrderFn_createServerFn_handler, createPaypalServiceOrderFn_createServerFn_handler, servicePaymentConfigFn_createServerFn_handler, submitManualPaymentRefFn_createServerFn_handler };

//# sourceMappingURL=service-payments-Dptr4XHC.js.map