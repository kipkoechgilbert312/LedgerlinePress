import { useMemo, useState } from "react";
import { tx, useAuthText } from "@/lib/auth/auth-text";

// ISO country code followed by its dialling code. Names come from the browser.
const DATA = "KE254 UG256 TZ255 RW250 BI257 SS211 ET251 SO252 CD243 NG234 GH233 ZA27 EG20 MA212 DZ213 TN216 LY218 SD249 AO244 BJ229 BW267 BF226 CM237 CV238 CF236 TD235 KM269 CG242 CI225 DJ253 GQ240 ER291 SZ268 GA241 GM220 GN224 GW245 LS266 LR231 MG261 MW265 ML223 MR222 MU230 MZ258 NA264 NE227 ST239 SN221 SC248 SL232 TG228 ZM260 ZW263 GB44 US1 CA1 IN91 CN86 AE971 SA966 QA974 KW965 OM968 BH973 JO962 LB961 IL972 IQ964 IR98 TR90 YE967 SY963 PS970 AF93 PK92 BD880 LK94 NP977 BT975 MV960 MM95 TH66 VN84 KH855 LA856 MY60 SG65 ID62 PH63 BN673 TL670 JP81 KR82 KP850 HK852 MO853 TW886 MN976 KZ7 UZ998 TM993 TJ992 KG996 AM374 AZ994 GE995 RU7 UA380 BY375 MD373 DE49 FR33 IT39 ES34 PT351 NL31 BE32 LU352 CH41 AT43 IE353 DK45 SE46 NO47 FI358 IS354 PL48 CZ420 SK421 HU36 RO40 BG359 GR30 CY357 MT356 SI386 HR385 BA387 RS381 ME382 MK389 AL355 XK383 EE372 LV371 LT370 AD376 MC377 SM378 LI423 AU61 NZ64 FJ679 PG675 SB677 VU678 WS685 TO676 KI686 TV688 NR674 FM691 MH692 PW680 MX52 GT502 BZ501 SV503 HN504 NI505 CR506 PA507 CU53 DO1 HT509 JM1 TT1 BB1 BS1 AG1 DM1 GD1 KN1 LC1 VC1 BR55 AR54 CL56 CO57 PE51 VE58 EC593 BO591 PY595 UY598 GY592 SR597".split(" ").map((x) => [x.slice(0, 2), x.slice(2)] as const);

const flag = (code: string) => String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));

export function CountryPicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  useAuthText();
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const list = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try { names = new Intl.DisplayNames(undefined, { type: "region" }); } catch { /* old browser */ }
    return DATA.map(([code, dial]) => ({ code, dial, name: names?.of(code) || code }));
  }, []);
  const current = list.find((c) => c.code === value);
  const q = find.trim().toLowerCase().replace(/^\+/, "");
  const shown = list.filter((c) => !q || c.name.toLowerCase().includes(q) || c.dial.startsWith(q));
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 w-full items-center justify-between rounded-lg border border-line bg-card px-3 text-sm">
        <span>{current ? `${flag(current.code)} ${current.name} (+${current.dial})` : tx("Select your country")}</span><span>▾</span>
      </button>
      {open ? (
        <div className="mt-1 rounded-lg border border-line bg-card p-2 shadow-lg">
          <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder={tx("Search country or code")} aria-label={tx("Search country or code")} className="mb-1 w-full rounded border border-line px-2 py-2 text-sm" />
          <div className="max-h-56 overflow-y-auto">
            {shown.map((c) => (
              <button key={c.code} type="button" onClick={() => { onChange(c.code); setOpen(false); setFind(""); }} className="block w-full rounded px-2 py-2 text-left text-sm">
                {flag(c.code)} {c.name} (+{c.dial})
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
