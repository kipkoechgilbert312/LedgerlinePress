import { useEffect, useMemo, useState } from "react";
import {
  listAdPlacementsFn,
  quoteAdCampaignFn,
  createAdCampaignFn,
  adFreeTrialEligibilityFn,
} from "@/lib/news/self-serve-ads-function";
import { adPlacements } from "@/lib/news/ad-lifecycle";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { ImageUploadField } from "@/components/image-upload-field";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { errText } from "@/components/ad-dashboard";

export type CampaignDraft = {
  businessName?: string;
  title?: string;
  body?: string;
  image?: string;
  link?: string;
  placementKeys?: string[];
  starts?: string;
  ends?: string;
};

const todayISO = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
const plusDaysISO = (n: number) => new Date(Date.now() + 3 * 3600000 + n * 86400000).toISOString().slice(0, 10);

/**
 * New campaign, inside the advertiser dashboard:
 * 1. Choose a placement  2. Upload your advert  3. Campaign dates (with free trial)  4. Pay.
 */
export function AdCampaignForm({
  draft,
  defaultBusiness,
  onSaved,
}: {
  draft?: CampaignDraft | null;
  defaultBusiness: string;
  onSaved: () => void;
}) {
  const [placements, setPlacements] = useState<any[]>([]);
  const [placementId, setPlacementId] = useState("");
  const [businessName, setBusinessName] = useState(defaultBusiness);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(plusDaysISO(7));
  const [blink, setBlink] = useState(true);
  const [freeTrial, setFreeTrial] = useState(false);
  const [trialEligible, setTrialEligible] = useState(false);
  const [quote, setQuote] = useState<{ days: number; amountCents: number } | null>(null);
  const [note, setNote] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [amount, setAmount] = useState(0);
  const [busy, setBusy] = useState(false);

  // Load the admin's placements and the trial status.
  useEffect(() => {
    void listAdPlacementsFn()
      .then((r: any) => setPlacements(r?.placements || []))
      .catch(() => setPlacements([]));
    void adFreeTrialEligibilityFn()
      .then((r: any) => setTrialEligible(!!r?.eligible))
      .catch(() => setTrialEligible(false));
  }, []);

  // Pre-fill from a duplicated or rejected campaign.
  useEffect(() => {
    if (!draft) return;
    setBusinessName(draft.businessName || defaultBusiness);
    setTitle(draft.title || "");
    setBody(draft.body || "");
    setImageUrl(draft.image || "");
    setLinkUrl(draft.link || "");
    setStartDate(draft.starts || todayISO());
    setEndDate(draft.ends || plusDaysISO(7));
    setFreeTrial(false);
    setCampaignId("");
    setAmount(0);
    setNote("");
  }, [draft]);

  // Match a pre-filled placement to the admin's current placements.
  useEffect(() => {
    if (!placements.length) return;
    const keys = draft?.placementKeys || [];
    const match = placements.find((p) => (p.placement_keys || []).some((k: string) => keys.includes(k)));
    setPlacementId((current) => current || match?.id || placements[0].id);
  }, [placements, draft]);

  const selected = useMemo(() => placements.find((p) => p.id === placementId), [placements, placementId]);

  useEffect(() => {
    if (!placementId || !startDate || !endDate) return;
    let cancelled = false;
    quoteAdCampaignFn({ data: { placementId, startDate, endDate } })
      .then((q: any) => !cancelled && setQuote({ days: q.days, amountCents: q.amountCents }))
      .catch(() => !cancelled && setQuote(null));
    return () => {
      cancelled = true;
    };
  }, [placementId, startDate, endDate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    try {
      const res: any = await createAdCampaignFn({
        data: {
          placementId,
          businessName,
          title,
          body,
          imageUrl,
          linkUrl,
          categorySlug: selected?.placement_type === "category" ? categorySlug : "",
          startDate,
          endDate: freeTrial ? plusDaysISO(2) : endDate,
          blink,
          freeTrial: !!freeTrial && trialEligible,
        },
      });
      setNote(res.message);
      setCampaignId(res.campaignId);
      setAmount(res.amountCents);
      setTrialEligible(false);
      onSaved();
    } catch (err) {
      setNote(errText(err));
    } finally {
      setBusy(false);
    }
  }

  const label = "text-sm font-medium text-ink";

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="space-y-3">
        <h2 className="font-serif text-xl text-ink">1. Choose a placement</h2>
        {!placements.length ? <p className="text-sm text-mute">Placements are being prepared. Please check back shortly.</p> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          {placements.map((p: any) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlacementId(p.id)}
              aria-pressed={placementId === p.id}
              className={`rounded-xl border p-4 text-left transition ${
                placementId === p.id ? "border-claret bg-claret/5 ring-1 ring-claret/30" : "border-line bg-card hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{p.icon || "📢"}</span>
                <p className="text-sm font-semibold">{p.name}</p>
                {p.premium ? <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">Premium</span> : null}
              </div>
              <p className="mt-1 text-xs text-mute">{p.description}</p>
              <p className="mt-2 font-serif text-sm text-claret">
                From KSh {((p.base_price_cents || 0) / 100).toLocaleString()}
                {p.price_per_day_cents ? ` + ${((p.price_per_day_cents || 0) / 100).toLocaleString()}/day` : ""}
              </p>
              {Array.isArray(p.features) && p.features.length ? (
                <ul className="mt-2 space-y-0.5 text-[11px] text-mute">
                  {p.features.slice(0, 3).map((f: string) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-card p-5">
        <h2 className="font-serif text-xl text-ink">2. Upload your advert</h2>
        <div>
          <label className={label}>Business / campaign name</label>
          <input className={inputClass + " mt-1 w-full"} required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Acme Ltd" />
        </div>
        <div>
          <label className={label}>Headline</label>
          <input className={inputClass + " mt-1 w-full"} required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short, clear offer" />
        </div>
        <div>
          <label className={label}>Body (optional)</label>
          <textarea className={areaClass + " mt-1 w-full"} rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="One or two lines under the headline" />
        </div>
        <ImageUploadField label="Advert image" value={imageUrl} onChange={setImageUrl} />
        <div>
          <label className={label}>Destination URL</label>
          <input className={inputClass + " mt-1 w-full"} required value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://yoursite.com or /directory/acme" />
        </div>
        {selected?.placement_type === "category" ? (
          <div>
            <label className={label}>Category slug</label>
            <input className={inputClass + " mt-1 w-full"} value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} placeholder="business, tech, lifestyle…" />
          </div>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={blink} onChange={(e) => setBlink(e.target.checked)} />
          Eye-catching blink on image / title
        </label>
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-card p-5">
        <h2 className="font-serif text-xl text-ink">3. Campaign dates</h2>
        {trialEligible ? (
          <label className="flex items-start gap-2 rounded-lg border border-claret/30 bg-claret/5 px-3 py-2 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={freeTrial}
              onChange={(e) => {
                const on = e.target.checked;
                setFreeTrial(on);
                if (on) {
                  setStartDate(todayISO());
                  setEndDate(plusDaysISO(2));
                }
              }}
            />
            <span>
              <span className="font-semibold text-ink">Start with a free 3-day trial</span>
              <span className="block text-xs text-mute">
                One trial per account. Creative is reviewed before it goes live. Expires automatically after the trial window.
              </span>
            </span>
          </label>
        ) : (
          <p className="text-xs text-mute">The free trial has already been used on this account.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label}>Start</label>
            <input type="date" className={inputClass + " mt-1 w-full"} required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className={label}>End</label>
            <input type="date" className={inputClass + " mt-1 w-full"} required disabled={freeTrial} value={freeTrial ? plusDaysISO(2) : endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
        {quote ? (
          <p className="rounded-lg bg-paper px-3 py-2 text-sm text-ink">
            <strong>{freeTrial ? 3 : quote.days}</strong> day{(freeTrial ? 3 : quote.days) === 1 ? "" : "s"} ·{" "}
            <strong className="text-claret">{freeTrial ? "KSh 0 (trial)" : `KSh ${(quote.amountCents / 100).toLocaleString()}`}</strong>
            {selected ? ` · ${selected.name}` : ""}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={btnClass} disabled={busy || !placementId}>
            {busy ? "Submitting…" : quote && quote.amountCents > 0 && !freeTrial ? "Submit & continue to payment" : "Submit for review"}
          </button>
        </div>
        {note ? <p role="status" className="text-sm font-semibold text-ink">{note}</p> : null}
      </section>

      {amount > 0 && campaignId ? (
        <section className="space-y-3 rounded-xl border border-line bg-card p-5">
          <h2 className="font-serif text-xl text-ink">4. Pay</h2>
          <p className="text-sm text-mute">Complete payment to schedule the campaign for your selected dates.</p>
          <PaymentOptionsPanel featureKey="ads" amountCents={amount} refId={campaignId} description={`Ledgerline ad · ${businessName || title}`} />
        </section>
      ) : null}
    </form>
  );
}
