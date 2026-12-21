import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/fx.ts?tss-serverfn-split
/**
* Live FX rates for multi-currency display/payment. LedgerlinePress sets base + API URL.
* Default: open.er-api.com (no key). Cache in DB. Admin can also set manual override rates.
*/
function text(v) {
	return v == null ? "" : String(v);
}
/** ISO country → preferred currency (for auto-detect on registration). */
async function getFxRates(force = false) {
	const sql = await getSql();
	let base = "KES";
	let apiUrl = `https://open.er-api.com/v6/latest/${base}`;
	let manual = {};
	try {
		const settings = await sql`select fx_base_currency, fx_api_url, fx_manual_rates from site_settings where id = 1`;
		base = text(settings[0]?.fx_base_currency) || "KES";
		apiUrl = text(settings[0]?.fx_api_url) || `https://open.er-api.com/v6/latest/${base}`;
		try {
			const raw = settings[0]?.fx_manual_rates;
			manual = typeof raw === "string" ? JSON.parse(raw || "{}") : raw && typeof raw === "object" ? raw : {};
		} catch {
			manual = {};
		}
	} catch {
		try {
			const settings = await sql`select fx_base_currency, fx_api_url from site_settings where id = 1`;
			base = text(settings[0]?.fx_base_currency) || "KES";
			apiUrl = text(settings[0]?.fx_api_url) || `https://open.er-api.com/v6/latest/${base}`;
		} catch {}
	}
	const cache = await sql`select base, rates, fetched_at from fx_rates_cache where id = 1`;
	const fetchedAt = cache[0]?.fetched_at ? String(cache[0].fetched_at) : null;
	const ageMs = fetchedAt ? Date.now() - new Date(fetchedAt).getTime() : Infinity;
	if (!force && cache[0] && ageMs < 216e5) {
		let rates = {};
		try {
			rates = typeof cache[0].rates === "string" ? JSON.parse(cache[0].rates) : cache[0].rates || {};
		} catch {
			rates = {};
		}
		return {
			base: text(cache[0].base) || base,
			rates: {
				...rates,
				...manual,
				[base]: 1
			},
			fetchedAt,
			source: "cache"
		};
	}
	try {
		const url = apiUrl.replace(/\/[A-Z]{3}$/i, `/${base}`).replace(/latest\/\w+/i, `latest/${base}`);
		const data = await (await fetch(url, { headers: { Accept: "application/json" } })).json();
		const rates = data.rates || data.conversion_rates || {};
		if (rates && typeof rates === "object") {
			await sql`
        insert into fx_rates_cache (id, base, rates, fetched_at)
        values (1, ${base}, ${JSON.stringify(rates)}::jsonb, now())
        on conflict (id) do update set base = ${base}, rates = ${JSON.stringify(rates)}::jsonb, fetched_at = now()
      `;
			return {
				base,
				rates: {
					...rates,
					...manual,
					[base]: 1
				},
				fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
				source: "api"
			};
		}
	} catch (e) {
		console.error("[fx]", e);
	}
	if (cache[0]) {
		let rates = {};
		try {
			rates = typeof cache[0].rates === "string" ? JSON.parse(cache[0].rates) : cache[0].rates || {};
		} catch {
			rates = {};
		}
		return {
			base: text(cache[0].base) || base,
			rates: {
				...rates,
				...manual,
				[base]: 1
			},
			fetchedAt,
			source: "stale-cache"
		};
	}
	return {
		base,
		rates: {
			[base]: 1,
			...manual
		},
		fetchedAt: null,
		source: "fallback"
	};
}
var fxRatesFn_createServerFn_handler = createServerRpc({
	id: "c922656151903a0d02fd8c17c02fe34f25b2a17f8414528c787044d0f36c50d5",
	name: "fxRatesFn",
	filename: "src/lib/news/fx.ts"
}, (opts) => fxRatesFn.__executeServer(opts));
var fxRatesFn = createServerFn({ method: "GET" }).handler(fxRatesFn_createServerFn_handler, async () => getFxRates(false));
var refreshFxRatesFn_createServerFn_handler = createServerRpc({
	id: "f4a73d2a21f81c57317cbc31d943d80f2c0bc1a6bf2a6cb0730be149a11467fb",
	name: "refreshFxRatesFn",
	filename: "src/lib/news/fx.ts"
}, (opts) => refreshFxRatesFn.__executeServer(opts));
var refreshFxRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(refreshFxRatesFn_createServerFn_handler, async () => getFxRates(true));
var saveManualFxRatesFn_createServerFn_handler = createServerRpc({
	id: "48d89c97e61e87bbf1565aaaad31b17ad018cc121242ddc269c5fbdf615da7d3",
	name: "saveManualFxRatesFn",
	filename: "src/lib/news/fx.ts"
}, (opts) => saveManualFxRatesFn.__executeServer(opts));
var saveManualFxRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ ratesJson: String(input?.ratesJson || "{}").slice(0, 8e3) })).handler(saveManualFxRatesFn_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	let parsed = {};
	try {
		const o = JSON.parse(data.ratesJson || "{}");
		for (const [k, v] of Object.entries(o || {})) {
			const code = String(k).toUpperCase().slice(0, 8);
			const n = Number(v);
			if (code && Number.isFinite(n) && n > 0) parsed[code] = n;
		}
	} catch {
		throw new Error("Invalid rates JSON. Use {\"USD\":0.0077,\"EUR\":0.0071}");
	}
	await sql`
      update site_settings set fx_manual_rates = ${JSON.stringify(parsed)}::jsonb where id = 1
    `;
	return {
		ok: true,
		rates: parsed
	};
});
//#endregion
export { fxRatesFn_createServerFn_handler, refreshFxRatesFn_createServerFn_handler, saveManualFxRatesFn_createServerFn_handler };

//# sourceMappingURL=fx-B8uTCCcY.js.map