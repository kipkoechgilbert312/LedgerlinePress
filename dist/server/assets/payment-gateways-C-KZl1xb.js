import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/payment-gateways.ts?tss-serverfn-split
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
function actorUserId(context) {
	return String(context?.userId || context?.user?.id || "").trim();
}
function text(v) {
	return v == null ? "" : String(v);
}
function clean(s, max) {
	return s.trim().slice(0, max);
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
/** Public view — never includes raw secrets */
async function listPaymentGatewaysAdmin() {
	return mergeDefaults(await loadStored()).map(({ secretKey, ...rest }) => ({
		...rest,
		secretKeySet: Boolean(secretKey) || rest.secretKeySet
	}));
}
async function savePaymentGateway(adminId, input) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(me[0].role))) throw new Error("Admin or editor access required to update payment gateways.");
	const all = mergeDefaults(await loadStored());
	const idx = all.findIndex((g) => g.code === input.code);
	const base = idx >= 0 ? all[idx] : {
		...DEFAULT_GATEWAYS[0],
		code: input.code,
		name: input.code,
		secretKeySet: false
	};
	const next = {
		...base,
		name: clean(input.name || base.name, 80),
		enabled: input.enabled !== void 0 ? Boolean(input.enabled) : base.enabled,
		countries: Array.isArray(input.countries) ? input.countries.map((c) => String(c).toUpperCase().slice(0, 2)) : base.countries,
		publicKey: input.publicKey !== void 0 ? clean(input.publicKey, 200) : base.publicKey,
		mode: input.mode === "live" ? "live" : input.mode === "sandbox" ? "sandbox" : base.mode,
		extra: input.extra && typeof input.extra === "object" ? {
			...base.extra || {},
			...input.extra
		} : base.extra || {},
		instructions: input.instructions !== void 0 ? clean(input.instructions, 800) : base.instructions,
		fields: Array.isArray(input.fields) ? input.fields.map(String) : base.fields,
		sortOrder: input.sortOrder !== void 0 ? Number(input.sortOrder) || base.sortOrder : base.sortOrder,
		secretKeySet: base.secretKeySet,
		secretKey: base.secretKey
	};
	if (input.secretKey && String(input.secretKey).trim()) {
		next.secretKey = clean(String(input.secretKey), 500);
		next.secretKeySet = true;
	}
	if (idx >= 0) all[idx] = next;
	else all.push(next);
	const payload = JSON.stringify(all);
	try {
		await sql`
      update site_settings set payment_gateways_json = ${payload}, updated_at = now() where id = 1
    `;
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/payment_gateways_json|column.*does not exist/i.test(msg)) {
			try {
				await sql`alter table site_settings add column if not exists payment_gateways_json jsonb default '[]'::jsonb`;
			} catch {}
			await sql`
        update site_settings set payment_gateways_json = ${payload}::jsonb, updated_at = now() where id = 1
      `;
		} else throw e;
	}
	try {
		await sql`
      insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order)
      values (
        ${crypto.randomUUID()}, ${next.name}, ${next.code}, 0, ${next.instructions},
        ${JSON.stringify(next.fields)}, ${next.enabled}, ${next.sortOrder}
      )
      on conflict (code) do update set
        name = excluded.name, instructions = excluded.instructions,
        fields_json = excluded.fields_json, enabled = excluded.enabled, sort_order = excluded.sort_order
    `;
	} catch {}
	return "Gateway saved.";
}
function detectCountryCode(opts) {
	const q = String(opts.queryCountry || "").toUpperCase().slice(0, 2);
	if (q && /^[A-Z]{2}$/.test(q)) return q;
	const p = String(opts.profileCountry || "").toUpperCase().slice(0, 2);
	if (p && /^[A-Z]{2}$/.test(p)) return p;
	const cf = String(opts.cfCountry || "").toUpperCase().slice(0, 2);
	if (cf && /^[A-Z]{2}$/.test(cf)) return cf;
	const m = String(opts.acceptLanguage || "").match(/-([A-Za-z]{2})\b/);
	if (m) return m[1].toUpperCase();
	return "KE";
}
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
async function setProfileCountry(userId, countryCode) {
	const sql = await getSql();
	const cc = countryCode.toUpperCase().slice(0, 2);
	if (!/^[A-Z]{2}$/.test(cc)) throw new Error("Use a 2-letter country code (e.g. KE, US, NG).");
	await sql`update profiles set country_code = ${cc} where user_id = ${userId}`;
	return methodsForCountry(cc);
}
async function getProfileCountry(userId) {
	return text((await (await getSql())`select country_code from profiles where user_id = ${userId}`)[0]?.country_code);
}
var paymentGatewaysAdminFn_createServerFn_handler = createServerRpc({
	id: "aefc7353432884b761ca025b372e9c2414078c2566e03705d96ae19a3bb00c4b",
	name: "paymentGatewaysAdminFn",
	filename: "src/lib/news/payment-gateways.ts"
}, (opts) => paymentGatewaysAdminFn.__executeServer(opts));
var paymentGatewaysAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(paymentGatewaysAdminFn_createServerFn_handler, async ({ context }) => {
	const userId = actorUserId(context);
	if (!userId) throw new Error("Sign in required.");
	const role = text((await (await getSql())`select role from profiles where user_id = ${userId}`)[0]?.role);
	if (![
		"admin",
		"super_admin",
		"editor",
		"accountant"
	].includes(role)) throw new Error("Desk access required to view payment gateways.");
	return listPaymentGatewaysAdmin();
});
var savePaymentGatewayFn_createServerFn_handler = createServerRpc({
	id: "71e479b05b20f241af6fc08236b14539b2b5520180652a69b932e2f48e770e47",
	name: "savePaymentGatewayFn",
	filename: "src/lib/news/payment-gateways.ts"
}, (opts) => savePaymentGatewayFn.__executeServer(opts));
var savePaymentGatewayFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(savePaymentGatewayFn_createServerFn_handler, async ({ context, data }) => {
	const userId = actorUserId(context);
	if (!userId) throw new Error("Sign in required.");
	const message = await savePaymentGateway(userId, data);
	return {
		ok: true,
		message: typeof message === "string" ? message : "Gateway saved."
	};
});
var methodsForCountryFn_createServerFn_handler = createServerRpc({
	id: "213ceb5b0829a55e7e81a1cc6d17324fcd54968ac565a0dfb20c08377f18407b",
	name: "methodsForCountryFn",
	filename: "src/lib/news/payment-gateways.ts"
}, (opts) => methodsForCountryFn.__executeServer(opts));
var methodsForCountryFn = createServerFn({ method: "GET" }).validator((d = {}) => d || {}).handler(methodsForCountryFn_createServerFn_handler, async ({ data }) => {
	const country = detectCountryCode({ queryCountry: data?.country });
	return {
		country,
		methods: await methodsForCountry(country),
		catalog: Object.keys(COUNTRY_METHODS)
	};
});
var myPaymentMethodsFn_createServerFn_handler = createServerRpc({
	id: "ca2c065721b17f017b321c996f4c29ebb1a40aff7f401f3470f5cff2e867cf70",
	name: "myPaymentMethodsFn",
	filename: "src/lib/news/payment-gateways.ts"
}, (opts) => myPaymentMethodsFn.__executeServer(opts));
var myPaymentMethodsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myPaymentMethodsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	const cc = await getProfileCountry(context.userId) || "KE";
	return {
		country: cc,
		methods: await methodsForCountry(cc)
	};
});
var setMyCountryFn_createServerFn_handler = createServerRpc({
	id: "7342f2d2391686f194a32444d70d2605b7e3ad7a8c7325ce588dfa26843fe5bd",
	name: "setMyCountryFn",
	filename: "src/lib/news/payment-gateways.ts"
}, (opts) => setMyCountryFn.__executeServer(opts));
var setMyCountryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setMyCountryFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	const methods = await setProfileCountry(context.userId, data.country);
	return {
		country: data.country.toUpperCase().slice(0, 2),
		methods
	};
});
//#endregion
export { methodsForCountryFn_createServerFn_handler, myPaymentMethodsFn_createServerFn_handler, paymentGatewaysAdminFn_createServerFn_handler, savePaymentGatewayFn_createServerFn_handler, setMyCountryFn_createServerFn_handler };

//# sourceMappingURL=payment-gateways-C-KZl1xb.js.map