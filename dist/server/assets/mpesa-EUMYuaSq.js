import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/news/mpesa.ts
var mpesa_exports = /* @__PURE__ */ __exportAll({
	b2cPayout: () => b2cPayout,
	getMpesaConfigFromSettings: () => getMpesaConfigFromSettings,
	stkPush: () => stkPush
});
function baseUrl(env) {
	return env === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke";
}
async function getToken(cfg) {
	const auth = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString("base64");
	const res = await fetch(`${baseUrl(cfg.env)}/oauth/v1/generate?grant_type=client_credentials`, { headers: { Authorization: `Basic ${auth}` } });
	if (!res.ok) throw new Error(`M-Pesa token failed: ${res.status}`);
	const data = await res.json();
	if (!data.access_token) throw new Error("M-Pesa token missing");
	return data.access_token;
}
function ts() {
	const d = /* @__PURE__ */ new Date();
	const p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
async function stkPush(cfg, phone, amountKes, accountRef, description, callbackUrl) {
	if (!cfg.enabled) throw new Error("M-Pesa not enabled");
	const token = await getToken(cfg);
	const stamp = ts();
	const password = Buffer.from(`${cfg.shortcode}${cfg.passkey}${stamp}`).toString("base64");
	const clean = phone.replace(/\D/g, "").replace(/^0/, "254");
	const body = {
		BusinessShortCode: cfg.shortcode,
		Password: password,
		Timestamp: stamp,
		TransactionType: "CustomerPayBillOnline",
		Amount: Math.max(1, Math.round(amountKes)),
		PartyA: clean,
		PartyB: cfg.shortcode,
		PhoneNumber: clean,
		CallBackURL: await withCallbackToken(callbackUrl),
		AccountReference: accountRef.slice(0, 12),
		TransactionDesc: description.slice(0, 13)
	};
	const res = await fetch(`${baseUrl(cfg.env)}/mpesa/stkpush/v1/processrequest`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify(body)
	});
	const raw = await res.json();
	if (!res.ok) throw new Error(`STK failed: ${JSON.stringify(raw)}`);
	const data = raw;
	if (data.ResponseCode !== "0") throw new Error(`STK rejected: ${JSON.stringify(raw)}`);
	return {
		checkoutRequestId: data.CheckoutRequestID ?? "",
		merchantRequestId: data.MerchantRequestID ?? "",
		raw
	};
}
async function b2cPayout(cfg, phone, amountKes, remarks, resultUrl, timeoutUrl) {
	if (!cfg.enabled) throw new Error("M-Pesa not enabled");
	if (!cfg.securityCredential) throw new Error("SecurityCredential missing");
	const token = await getToken(cfg);
	const clean = phone.replace(/\D/g, "").replace(/^0/, "254");
	const body = {
		InitiatorName: cfg.initiator,
		SecurityCredential: cfg.securityCredential,
		CommandID: "BusinessPayment",
		Amount: Math.max(1, Math.round(amountKes)),
		PartyA: cfg.shortcode,
		PartyB: clean,
		Remarks: remarks.slice(0, 100),
		QueueTimeOutURL: timeoutUrl,
		ResultURL: resultUrl,
		Occasion: "LedgerlinePayout"
	};
	const res = await fetch(`${baseUrl(cfg.env)}/mpesa/b2c/v1/paymentrequest`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify(body)
	});
	const raw = await res.json();
	if (!res.ok) throw new Error(`B2C failed: ${JSON.stringify(raw)}`);
	const data = raw;
	if (data.ResponseCode !== "0") throw new Error(`B2C rejected: ${JSON.stringify(raw)}`);
	return {
		conversationId: data.ConversationID ?? "",
		originatorConversationId: data.OriginatorConversationID ?? "",
		raw
	};
}
/** Load M-Pesa config from site_settings (admin desk). */
async function getMpesaConfigFromSettings() {
	const { getSql } = await import("./db-RUbJNqVS.js").then((n) => n.t);
	const r = (await (await getSql())`
    select mpesa_enabled, mpesa_env, mpesa_consumer_key, mpesa_consumer_secret,
           mpesa_shortcode, mpesa_initiator, mpesa_security_credential, mpesa_passkey
    from site_settings where id = 1
  `)[0] || {};
	const t = (v) => v == null ? "" : String(v);
	return {
		enabled: r.mpesa_enabled === true || r.mpesa_enabled === "t" || r.mpesa_enabled === "true" || r.mpesa_enabled === 1,
		env: t(r.mpesa_env) === "production" ? "production" : "sandbox",
		consumerKey: t(r.mpesa_consumer_key),
		consumerSecret: t(r.mpesa_consumer_secret),
		shortcode: t(r.mpesa_shortcode),
		initiator: t(r.mpesa_initiator),
		securityCredential: t(r.mpesa_security_credential),
		passkey: t(r.mpesa_passkey)
	};
}
/** Appends the admin-set secret (Desk → Security) so our handlers can reject forgeries. */
async function withCallbackToken(url) {
	const { getSecuritySettings } = await import("./settings.server-C8Ks33Zf.js").then((n) => n.r);
	const { mpesaCallbackToken } = await getSecuritySettings();
	if (!mpesaCallbackToken) return url;
	const u = new URL(url);
	u.searchParams.set("token", mpesaCallbackToken);
	return u.toString();
}
//#endregion
export { mpesa_exports as n, stkPush as r, getMpesaConfigFromSettings as t };

//# sourceMappingURL=mpesa-EUMYuaSq.js.map