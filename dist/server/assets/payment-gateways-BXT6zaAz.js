import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/payment-gateways.ts
/**
* Multi-country payout gateways.
* Admin enables methods, stores API keys, and maps them to countries.
* Users see methods available for their detected/selected country.
*
* Integration notes (admin configures keys in Desk):
* - M-Pesa: Daraja B2C (existing mpesa.ts)
* - PayPal: Payouts API (client id + secret)
* - Stripe: Connect transfers / payouts (secret key)
* - Flutterwave: Transfer API (secret key)
* - Paystack: Transfer API (secret key)
* - Wise: API token (optional; often manual)
* - Airtel / MTN: partner APIs or Flutterwave/Paystack rails
* - Bank / USDT: usually manual or exchange API
*/
var payment_gateways_exports = /* @__PURE__ */ __exportAll({
	COUNTRY_METHODS: () => COUNTRY_METHODS,
	GLOBAL_METHODS: () => GLOBAL_METHODS,
	dispatchPayout: () => dispatchPayout,
	getGatewaySecret: () => getGatewaySecret,
	getProfileCountry: () => getProfileCountry,
	methodsForCountry: () => methodsForCountry,
	myPaymentMethodsFn: () => myPaymentMethodsFn,
	paymentGatewaysAdminFn: () => paymentGatewaysAdminFn,
	savePaymentGatewayFn: () => savePaymentGatewayFn,
	setMyCountryFn: () => setMyCountryFn
});
function text(v) {
	return v == null ? "" : String(v);
}
/** ISO country → suggested methods (admin can still override). */
var COUNTRY_METHODS = {
	KE: [
		"mpesa",
		"airtel_money",
		"bank",
		"paypal",
		"flutterwave",
		"paystack",
		"wise",
		"usdt"
	],
	TZ: [
		"mpesa",
		"airtel_money",
		"bank",
		"paypal",
		"flutterwave",
		"wise",
		"usdt"
	],
	UG: [
		"mtn_momo",
		"airtel_money",
		"bank",
		"paypal",
		"flutterwave",
		"wise",
		"usdt"
	],
	RW: [
		"mtn_momo",
		"airtel_money",
		"bank",
		"paypal",
		"flutterwave",
		"wise",
		"usdt"
	],
	NG: [
		"bank",
		"paystack",
		"flutterwave",
		"paypal",
		"wise",
		"usdt"
	],
	GH: [
		"mtn_momo",
		"bank",
		"paystack",
		"flutterwave",
		"paypal",
		"wise",
		"usdt"
	],
	ZA: [
		"bank",
		"paystack",
		"flutterwave",
		"paypal",
		"wise",
		"stripe",
		"usdt"
	],
	US: [
		"bank",
		"paypal",
		"stripe",
		"wise",
		"usdt"
	],
	GB: [
		"bank",
		"paypal",
		"stripe",
		"wise",
		"usdt"
	],
	CA: [
		"bank",
		"paypal",
		"stripe",
		"wise",
		"usdt"
	],
	DE: [
		"bank",
		"paypal",
		"stripe",
		"wise",
		"usdt"
	],
	FR: [
		"bank",
		"paypal",
		"stripe",
		"wise",
		"usdt"
	],
	IN: [
		"bank",
		"paypal",
		"wise",
		"usdt"
	],
	AE: [
		"bank",
		"paypal",
		"wise",
		"usdt"
	]
};
var GLOBAL_METHODS = [
	"bank",
	"paypal",
	"wise",
	"usdt",
	"stripe",
	"flutterwave"
];
var DEFAULT_GATEWAYS = [
	{
		code: "mpesa",
		name: "M-Pesa",
		enabled: true,
		countries: ["KE", "TZ"],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "Safaricom Daraja B2C. Configure consumer key/secret/shortcode under M-Pesa settings or here.",
		fields: ["phone", "accountName"],
		sortOrder: 10
	},
	{
		code: "airtel_money",
		name: "Airtel Money",
		enabled: true,
		countries: [
			"KE",
			"TZ",
			"UG",
			"RW",
			"ZM",
			"MG"
		],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "Airtel Money wallet number. Auto-payout needs a partner API or Flutterwave rail.",
		fields: ["phone", "accountName"],
		sortOrder: 20
	},
	{
		code: "mtn_momo",
		name: "MTN Mobile Money",
		enabled: true,
		countries: [
			"UG",
			"GH",
			"RW",
			"ZM",
			"CI",
			"CM"
		],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "MTN MoMo. Use MTN Collection/Disbursement API keys or Flutterwave.",
		fields: ["phone", "accountName"],
		sortOrder: 30
	},
	{
		code: "bank",
		name: "Bank transfer",
		enabled: true,
		countries: [],
		publicKey: "",
		mode: "live",
		extra: {},
		instructions: "Local or international bank. SWIFT/BIC for cross-border.",
		fields: [
			"accountName",
			"bankName",
			"accountNumber",
			"branch",
			"swift"
		],
		sortOrder: 40
	},
	{
		code: "paypal",
		name: "PayPal",
		enabled: true,
		countries: [],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "PayPal Payouts API — Client ID + Secret from developer.paypal.com",
		fields: ["paypalEmail", "accountName"],
		sortOrder: 50
	},
	{
		code: "stripe",
		name: "Stripe",
		enabled: false,
		countries: [
			"US",
			"GB",
			"CA",
			"AU",
			"DE",
			"FR",
			"NL",
			"IE",
			"SG",
			"ZA"
		],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "Stripe secret key for Connect transfers / payouts to linked accounts.",
		fields: ["accountName", "stripeAccountId"],
		sortOrder: 60
	},
	{
		code: "flutterwave",
		name: "Flutterwave",
		enabled: false,
		countries: [
			"KE",
			"NG",
			"GH",
			"ZA",
			"UG",
			"TZ",
			"RW"
		],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "Flutterwave secret key for transfers (dashboard.flutterwave.com)",
		fields: [
			"accountName",
			"accountNumber",
			"bankCode",
			"phone"
		],
		sortOrder: 70
	},
	{
		code: "paystack",
		name: "Paystack",
		enabled: false,
		countries: [
			"NG",
			"GH",
			"ZA",
			"KE"
		],
		publicKey: "",
		mode: "sandbox",
		extra: {},
		instructions: "Paystack secret key for Transfer API (dashboard.paystack.com)",
		fields: [
			"accountName",
			"accountNumber",
			"bankCode"
		],
		sortOrder: 80
	},
	{
		code: "wise",
		name: "Wise",
		enabled: true,
		countries: [],
		publicKey: "",
		mode: "live",
		extra: {},
		instructions: "Wise email or account. API token optional; many teams pay manually.",
		fields: ["email", "accountName"],
		sortOrder: 90
	},
	{
		code: "usdt",
		name: "USDT (crypto)",
		enabled: true,
		countries: [],
		publicKey: "",
		mode: "live",
		extra: { network: "TRC20" },
		instructions: "USDT wallet. Confirm network (TRC20 recommended for low fees).",
		fields: [
			"walletAddress",
			"network",
			"accountName"
		],
		sortOrder: 100
	}
];
async function loadStored() {
	const sql = await getSql();
	try {
		const rows = await sql`select payment_gateways_json from site_settings where id = 1`;
		const parsed = JSON.parse(String(rows[0]?.payment_gateways_json || "[]"));
		if (Array.isArray(parsed) && parsed.length) return parsed;
	} catch {}
	return DEFAULT_GATEWAYS.map((g) => ({
		...g,
		secretKeySet: false
	}));
}
function mergeDefaults(stored) {
	const byCode = new Map(stored.map((g) => [g.code, g]));
	const out = [];
	for (const d of DEFAULT_GATEWAYS) {
		const s = byCode.get(d.code);
		if (s) {
			out.push({
				...d,
				...s,
				code: d.code,
				name: s.name || d.name,
				fields: s.fields?.length ? s.fields : d.fields,
				secretKeySet: Boolean(s.secretKey) || Boolean(s.secretKeySet),
				secretKey: s.secretKey
			});
			byCode.delete(d.code);
		} else out.push({
			...d,
			secretKeySet: false
		});
	}
	for (const s of byCode.values()) out.push({
		...s,
		secretKeySet: Boolean(s.secretKey) || Boolean(s.secretKeySet)
	});
	return out.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}
/** Methods a user in this country may select (enabled + country match). */
async function methodsForCountry(countryCode) {
	const cc = (countryCode || "KE").toUpperCase();
	const all = mergeDefaults(await loadStored()).filter((g) => g.enabled);
	const suggested = COUNTRY_METHODS[cc] || GLOBAL_METHODS;
	const matched = all.filter((g) => {
		if (!g.countries || g.countries.length === 0) return true;
		return g.countries.includes(cc);
	});
	const order = new Map(suggested.map((c, i) => [c, i]));
	matched.sort((a, b) => (order.get(a.code) ?? 500) - (order.get(b.code) ?? 500) || a.sortOrder - b.sortOrder);
	return matched.map((g) => ({
		code: g.code,
		name: g.name,
		fields: g.fields,
		instructions: g.instructions,
		mode: g.mode
	}));
}
async function getProfileCountry(userId) {
	return text((await (await getSql())`select country_code from profiles where user_id = ${userId}`)[0]?.country_code);
}
/** Server-side secret lookup for payout dispatch */
async function getGatewaySecret(code) {
	return mergeDefaults(await loadStored()).find((g) => g.code === code && g.enabled) || null;
}
/**
* Attempt automated payout for a method when keys exist.
* Returns { ok, detail }. On failure caller should reverse payout row.
*/
async function dispatchPayout(input) {
	const gw = await getGatewaySecret(input.method);
	const amountMajor = input.netCents / 100;
	if (input.method === "mpesa") try {
		const { getMpesaConfigFromSettings, b2cPayout } = await import("./mpesa-EUMYuaSq.js").then((n) => n.n);
		const cfg = await getMpesaConfigFromSettings();
		if (!cfg.enabled) return {
			ok: false,
			detail: "M-Pesa not enabled in settings"
		};
		const phone = text(input.destination.phone || input.destination.mpesa);
		const publicBase = process.env.PUBLIC_APP_URL || process.env.APP_URL || "https://example.com";
		return {
			ok: true,
			detail: "M-Pesa B2C submitted",
			providerRef: (await b2cPayout(cfg, phone, amountMajor, input.reference.slice(0, 100), `${publicBase}/api/mpesa/b2c-result`, `${publicBase}/api/mpesa/b2c-timeout`)).conversationId
		};
	} catch (e) {
		return {
			ok: false,
			detail: String(e?.message || e)
		};
	}
	if (input.method === "paypal" && gw?.secretKey && gw.publicKey) try {
		const base = gw.mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
		const basic = Buffer.from(`${gw.publicKey}:${gw.secretKey}`).toString("base64");
		const tok = await (await fetch(`${base}/v1/oauth2/token`, {
			method: "POST",
			headers: {
				Authorization: `Basic ${basic}`,
				"Content-Type": "application/x-www-form-urlencoded"
			},
			body: "grant_type=client_credentials"
		})).json();
		if (!tok.access_token) return {
			ok: false,
			detail: "PayPal auth failed"
		};
		const email = text(input.destination.paypalEmail || input.destination.email);
		const batch = {
			sender_batch_header: {
				sender_batch_id: input.reference.slice(0, 30),
				email_subject: "You have a payout"
			},
			items: [{
				recipient_type: "EMAIL",
				amount: {
					value: amountMajor.toFixed(2),
					currency: (input.currency || "USD").toUpperCase()
				},
				receiver: email,
				note: input.reference.slice(0, 100),
				sender_item_id: input.reference.slice(0, 30)
			}]
		};
		const payRes = await fetch(`${base}/v1/payments/payouts`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${tok.access_token}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(batch)
		});
		const raw = await payRes.json();
		if (!payRes.ok) return {
			ok: false,
			detail: `PayPal: ${JSON.stringify(raw).slice(0, 200)}`
		};
		return {
			ok: true,
			detail: "PayPal payout submitted",
			providerRef: text(raw.batch_header?.payout_batch_id)
		};
	} catch (e) {
		return {
			ok: false,
			detail: String(e?.message || e)
		};
	}
	if (input.method === "flutterwave" && gw?.secretKey) try {
		const res = await fetch("https://api.flutterwave.com/v3/transfers", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${gw.secretKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				account_bank: text(input.destination.bankCode) || "MPS",
				account_number: text(input.destination.accountNumber || input.destination.phone),
				amount: amountMajor,
				currency: (input.currency || "KES").toUpperCase(),
				narration: input.reference.slice(0, 100),
				reference: input.reference.slice(0, 40),
				beneficiary_name: text(input.destination.accountName) || "Beneficiary"
			})
		});
		const raw = await res.json();
		if (!res.ok || raw.status === "error") return {
			ok: false,
			detail: `Flutterwave: ${JSON.stringify(raw).slice(0, 200)}`
		};
		return {
			ok: true,
			detail: "Flutterwave transfer submitted",
			providerRef: text(raw.data?.id)
		};
	} catch (e) {
		return {
			ok: false,
			detail: String(e?.message || e)
		};
	}
	if (input.method === "paystack" && gw?.secretKey) try {
		const rec = await (await fetch("https://api.paystack.co/transferrecipient", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${gw.secretKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				type: "nuban",
				name: text(input.destination.accountName) || "Beneficiary",
				account_number: text(input.destination.accountNumber),
				bank_code: text(input.destination.bankCode),
				currency: (input.currency || "NGN").toUpperCase()
			})
		})).json();
		const recipient = text(rec.data?.recipient_code);
		if (!recipient) return {
			ok: false,
			detail: `Paystack recipient: ${JSON.stringify(rec).slice(0, 200)}`
		};
		const trRes = await fetch("https://api.paystack.co/transfer", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${gw.secretKey}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				source: "balance",
				amount: input.netCents,
				recipient,
				reason: input.reference.slice(0, 100)
			})
		});
		const tr = await trRes.json();
		if (!trRes.ok || !tr.status) return {
			ok: false,
			detail: `Paystack transfer: ${JSON.stringify(tr).slice(0, 200)}`
		};
		return {
			ok: true,
			detail: "Paystack transfer submitted",
			providerRef: text(tr.data?.transfer_code)
		};
	} catch (e) {
		return {
			ok: false,
			detail: String(e?.message || e)
		};
	}
	if (input.method === "stripe" && gw?.secretKey) try {
		const acct = text(input.destination.stripeAccountId);
		if (!acct) return {
			ok: false,
			detail: "Missing Stripe connected account id"
		};
		const body = new URLSearchParams({
			amount: String(input.netCents),
			currency: (input.currency || "usd").toLowerCase(),
			destination: acct
		});
		const res = await fetch("https://api.stripe.com/v1/transfers", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${gw.secretKey}`,
				"Content-Type": "application/x-www-form-urlencoded"
			},
			body
		});
		const raw = await res.json();
		if (!res.ok) return {
			ok: false,
			detail: `Stripe: ${JSON.stringify(raw).slice(0, 200)}`
		};
		return {
			ok: true,
			detail: "Stripe transfer submitted",
			providerRef: text(raw.id)
		};
	} catch (e) {
		return {
			ok: false,
			detail: String(e?.message || e)
		};
	}
	return {
		ok: true,
		detail: `Queued for manual ${input.method} transfer (no auto API or keys not set)`
	};
}
var paymentGatewaysAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("aefc7353432884b761ca025b372e9c2414078c2566e03705d96ae19a3bb00c4b"));
var savePaymentGatewayFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("71e479b05b20f241af6fc08236b14539b2b5520180652a69b932e2f48e770e47"));
createServerFn({ method: "GET" }).validator((d = {}) => d || {}).handler(createSsrRpc("213ceb5b0829a55e7e81a1cc6d17324fcd54968ac565a0dfb20c08377f18407b"));
var myPaymentMethodsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ca2c065721b17f017b321c996f4c29ebb1a40aff7f401f3470f5cff2e867cf70"));
var setMyCountryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7342f2d2391686f194a32444d70d2605b7e3ad7a8c7325ce588dfa26843fe5bd"));
//#endregion
export { setMyCountryFn as a, savePaymentGatewayFn as i, paymentGatewaysAdminFn as n, payment_gateways_exports as r, myPaymentMethodsFn as t };

//# sourceMappingURL=payment-gateways-BXT6zaAz.js.map