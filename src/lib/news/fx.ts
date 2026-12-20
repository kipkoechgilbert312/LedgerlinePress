/**
 * Live FX rates for multi-currency display/payment. LedgerlinePress sets base + API URL.
 * Default: open.er-api.com (no key). Cache in DB. Admin can also set manual override rates.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** ISO country → preferred currency (for auto-detect on registration). */
export const COUNTRY_CURRENCY: Record<string, string> = {
  KE: "KES",
  UG: "UGX",
  TZ: "TZS",
  RW: "RWF",
  ET: "ETB",
  NG: "NGN",
  GH: "GHS",
  ZA: "ZAR",
  US: "USD",
  GB: "GBP",
  CA: "CAD",
  IN: "INR",
  AE: "AED",
  DE: "EUR",
  FR: "EUR",
  AU: "AUD",
  EU: "EUR",
};

export function currencyForCountry(countryCode: string, siteDefault = "KES"): string {
  const cc = String(countryCode || "").toUpperCase();
  return COUNTRY_CURRENCY[cc] || siteDefault;
}

export async function getFxRates(
  force = false,
): Promise<{ base: string; rates: Record<string, number>; fetchedAt: string | null; source: string }> {
  const sql = await getSql();
  let base = "KES";
  let apiUrl = `https://open.er-api.com/v6/latest/${base}`;
  let manual: Record<string, number> = {};
  try {
    const settings = await sql`select fx_base_currency, fx_api_url, fx_manual_rates from site_settings where id = 1`;
    base = text(settings[0]?.fx_base_currency) || "KES";
    apiUrl = text(settings[0]?.fx_api_url) || `https://open.er-api.com/v6/latest/${base}`;
    try {
      const raw = settings[0]?.fx_manual_rates;
      manual =
        typeof raw === "string"
          ? JSON.parse(raw || "{}")
          : raw && typeof raw === "object"
            ? (raw as Record<string, number>)
            : {};
    } catch {
      manual = {};
    }
  } catch {
    // Older DBs without fx columns — safe defaults
    try {
      const settings = await sql`select fx_base_currency, fx_api_url from site_settings where id = 1`;
      base = text(settings[0]?.fx_base_currency) || "KES";
      apiUrl = text(settings[0]?.fx_api_url) || `https://open.er-api.com/v6/latest/${base}`;
    } catch { /* use defaults */ }
  }

  const cache = await sql`select base, rates, fetched_at from fx_rates_cache where id = 1`;
  const fetchedAt = cache[0]?.fetched_at ? String(cache[0].fetched_at) : null;
  const ageMs = fetchedAt ? Date.now() - new Date(fetchedAt).getTime() : Infinity;
  if (!force && cache[0] && ageMs < 6 * 60 * 60 * 1000) {
    let rates: Record<string, number> = {};
    try {
      rates =
        typeof cache[0].rates === "string"
          ? JSON.parse(cache[0].rates as string)
          : (cache[0].rates as any) || {};
    } catch {
      rates = {};
    }
    return {
      base: text(cache[0].base) || base,
      rates: { ...rates, ...manual, [base]: 1 },
      fetchedAt,
      source: "cache",
    };
  }

  try {
    const url = apiUrl
      .replace(/\/[A-Z]{3}$/i, `/${base}`)
      .replace(/latest\/\w+/i, `latest/${base}`);
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const data = await res.json();
    const rates = (data.rates || data.conversion_rates || {}) as Record<string, number>;
    if (rates && typeof rates === "object") {
      await sql`
        insert into fx_rates_cache (id, base, rates, fetched_at)
        values (1, ${base}, ${JSON.stringify(rates)}::jsonb, now())
        on conflict (id) do update set base = ${base}, rates = ${JSON.stringify(rates)}::jsonb, fetched_at = now()
      `;
      return {
        base,
        rates: { ...rates, ...manual, [base]: 1 },
        fetchedAt: new Date().toISOString(),
        source: "api",
      };
    }
  } catch (e) {
    console.error("[fx]", e);
  }
  if (cache[0]) {
    let rates: Record<string, number> = {};
    try {
      rates =
        typeof cache[0].rates === "string"
          ? JSON.parse(cache[0].rates as string)
          : (cache[0].rates as any) || {};
    } catch {
      rates = {};
    }
    return {
      base: text(cache[0].base) || base,
      rates: { ...rates, ...manual, [base]: 1 },
      fetchedAt,
      source: "stale-cache",
    };
  }
  return { base, rates: { [base]: 1, ...manual }, fetchedAt: null, source: "fallback" };
}

/**
 * Convert amount in cents from one currency to another using rates relative to base.
 * rates map: 1 base = rates[CUR] units of CUR.
 */
export function convertCents(
  amountCents: number,
  from: string,
  to: string,
  rates: Record<string, number>,
  base: string,
): number {
  if (from === to) return amountCents;
  const rFrom = from === base ? 1 : rates[from];
  const rTo = to === base ? 1 : rates[to];
  if (!rFrom || !rTo) return amountCents;
  const inBase = amountCents / rFrom;
  return Math.round(inBase * rTo);
}

export function formatMoney(cents: number, currency: string, locale = "en"): string {
  const amount = (Number(cents) || 0) / 100;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency || "KES",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${(currency || "KES").toUpperCase()} ${amount.toFixed(2)}`;
  }
}

/** Format ledger cents (stored in site base) into the viewer's preferred currency. */
export async function formatForUser(
  amountCentsBase: number,
  userCountryOrCurrency: string,
): Promise<{ text: string; currency: string; cents: number; base: string }> {
  const fx = await getFxRates(false);
  const maybeCur = String(userCountryOrCurrency || "").toUpperCase();
  const currency =
    maybeCur.length === 3 && !COUNTRY_CURRENCY[maybeCur]
      ? maybeCur
      : currencyForCountry(maybeCur, fx.base);
  const cents = convertCents(amountCentsBase, fx.base, currency, fx.rates, fx.base);
  return {
    text: formatMoney(cents, currency),
    currency,
    cents,
    base: fx.base,
  };
}

export const fxRatesFn = createServerFn({ method: "GET" }).handler(async () => getFxRates(false));

export const refreshFxRatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => getFxRates(true));

export const saveManualFxRatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { ratesJson: string }) => ({
    ratesJson: String(input?.ratesJson || "{}").slice(0, 8000),
  }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    let parsed: Record<string, number> = {};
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
    return { ok: true as const, rates: parsed };
  });
