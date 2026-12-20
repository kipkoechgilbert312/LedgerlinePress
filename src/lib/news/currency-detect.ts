/**
 * Currency for CareerBridge jobs.
 * Defaults to Kenyan shillings (KES). Uses timezone + locale country when available.
 */

const COUNTRY_CURRENCY: Record<string, string> = {
  KE: "KES",
  UG: "UGX",
  TZ: "TZS",
  RW: "RWF",
  BI: "BIF",
  SS: "SSP",
  ET: "ETB",
  NG: "NGN",
  GH: "GHS",
  ZA: "ZAR",
  US: "USD",
  GB: "GBP",
  UK: "GBP",
  CA: "CAD",
  AU: "AUD",
  IN: "INR",
  AE: "AED",
  DE: "EUR",
  FR: "EUR",
  NL: "EUR",
  IE: "EUR",
};

const TZ_CURRENCY: Record<string, string> = {
  "Africa/Nairobi": "KES",
  "Africa/Kampala": "UGX",
  "Africa/Dar_es_Salaam": "TZS",
  "Africa/Kigali": "RWF",
  "Africa/Lagos": "NGN",
  "Africa/Accra": "GHS",
  "Africa/Johannesburg": "ZAR",
  "America/New_York": "USD",
  "America/Los_Angeles": "USD",
  "Europe/London": "GBP",
  "Europe/Paris": "EUR",
  "Asia/Dubai": "AED",
  "Asia/Kolkata": "INR",
};

/** Format job salary amounts stored as major currency units (not cents). */
export function formatJobSalary(
  min: number | null | undefined,
  max: number | null | undefined,
  currency?: string | null,
): string {
  const cur = (currency || "KES").toUpperCase().slice(0, 8);
  const a = Number(min) || 0;
  const b = Number(max) || 0;
  if (!a && !b) return "Salary negotiable";
  const fmt = (n: number) => n.toLocaleString("en-KE", { maximumFractionDigits: 0 });
  if (a && b && a !== b) return `${cur} ${fmt(a)} – ${cur} ${fmt(b)}`;
  if (a) return `${cur} ${fmt(a)}+`;
  return `${cur} ${fmt(b)}`;
}

export function currencyForCountry(cc?: string | null): string {
  if (!cc) return "KES";
  return COUNTRY_CURRENCY[String(cc).toUpperCase().slice(0, 2)] || "KES";
}

/**
 * Best-effort visitor currency.
 * Prefer timezone (reliable on mobile), then locale region; never guess GBP from bare "en".
 * Default remains KES for LedgerlinePress.
 */
export function detectClientCurrency(): string {
  if (typeof window === "undefined") return "KES";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz && TZ_CURRENCY[tz]) return TZ_CURRENCY[tz];
    if (/Nairobi|Kenya/i.test(tz)) return "KES";
    if (/Kampala|Uganda/i.test(tz)) return "UGX";
    if (/Dar_es_Salaam|Dodoma|Tanzania/i.test(tz)) return "TZS";
    if (/Kigali|Rwanda/i.test(tz)) return "RWF";
    if (/Lagos|Nigeria/i.test(tz)) return "NGN";
    if (/Johannesburg|Cape_Town/i.test(tz)) return "ZAR";

    const lang = navigator.language || (navigator as any).userLanguage || "";
    const region = (lang.split("-")[1] || "").toUpperCase();
    if (region && COUNTRY_CURRENCY[region]) return COUNTRY_CURRENCY[region];
  } catch {
    /* */
  }
  return "KES";
}

export const JOB_CATEGORIES = [
  "Technology",
  "Data & Analytics",
  "DevOps & Cloud",
  "Engineering",
  "Marketing",
  "Human Resources",
  "Sales",
  "Finance & Accounting",
  "Healthcare",
  "Education",
  "Hospitality",
  "Logistics",
  "Legal",
  "Media & Communications",
  "Agriculture",
  "Government",
  "NGO & Development",
  "Customer Support",
  "Design & Creative",
  "Internships",
  "Other",
] as const;
