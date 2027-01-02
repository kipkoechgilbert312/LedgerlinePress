import { useEffect, useMemo, useState } from "react";
import {
  listAdPlacementsFn,
  quoteAdCampaignFn,
  createAdCampaignFn,
  adFreeTrialEligibilityFn,
} from "@/lib/news/self-serve-ads-function";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { ImageUploadField } from "@/components/image-upload-field";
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

/** New campaign: 1. Choose a placement  2. Upload your advert  3. Campaign dates  4. Pay. */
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

  useEffect(() => {
    void listAdPlacementsFn()
      .then((r: any) => setPlacements(r?.placements || []))
      .catch(() => setPlacements([]));
    void adFreeTrialEligibilityFn()
      .then((r: any) => setTrialEligible(!!r?.eligible))
      .catch(() => setTrialEligible(false));
  }, []);

  // Pre-fill from a duplicated or rejected campaign, or from the creative library.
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
      .then((q: any) => {
        if (!cancelled) setQuote({ days: q.days, amountCents: q.amountCents });
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      });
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

  const trialDays = freeTrial ? 3 : quote?.days ?? 0;

  return (
    <form onSubmit={submit} className="adv-stack">
      <section className="adv-card">
        <div className="adv-step"><span className="adv-step-num">1</span><h2 className="adv-step-title">Choose a placement</h2></div>
        {!placements.length ? <p className="adv-muted">Placements are being prepared. Please check back shortly.</p> : null}
        <div className="adv-place-grid">
          {placements.map((p: any) => (
            <button
              key={p.id}
              type="button"
              className={`adv-place${placementId === p.id ? " is-active" : ""}`}
              aria-pressed={placementId === p.id}
              onClick={() => setPlacementId(p.id)}
            >
              <div className="adv-row">
                <span aria-hidden="true">{p.icon || "📢"}</span>
                <span className="adv-place-name">{p.name}</span>
                {p.premium ? <span className="adv-badge adv-badge-warn">Premium</span> : null}
              </div>
              <p className="adv-muted" style={{ fontSize: 13 }}>{p.description}</p>
              <p className="adv-price">
                From KSh {((p.base_price_cents || 0) / 100).toLocaleString()}
                {p.price_per_day_cents ? ` + ${((p.price_per_day_cents || 0) / 100).toLocaleString()}/day` : ""}
              </p>
              {Array.isArray(p.features) && p.features.length ? (
                <ul className="adv-muted" style={{ fontSize: 12, paddingLeft: 16, margin: 0 }}>
                  {p.features.slice(0, 3).map((f: string) => <li key={f}>{f}</li>)}
                </ul>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      <section className="adv-card adv-form">
        <div className="adv-step" style={{ marginBottom: 0 }}><span className="adv-step-num">2</span><h2 className="adv-step-title">Upload your advert</h2></div>
        <div className="adv-grid-form">
          <label className="adv-field">
            <span className="adv-label">Business / campaign name</span>
            <input className="adv-input" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Acme Ltd" />
          </label>
          <label className="adv-field">
            <span className="adv-label">Headline</span>
            <input className="adv-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short, clear offer" />
          </label>
        </div>
        <label className="adv-field">
          <span className="adv-label">Body (optional)</span>
          <textarea className="adv-input" rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="One or two lines under the headline" />
        </label>
        <ImageUploadField label="Advert image" value={imageUrl} onChange={setImageUrl} />
        <label className="adv-field">
          <span className="adv-label">Destination URL</span>
          <input className="adv-input" required value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://yoursite.com or /directory/acme" />
        </label>
        {selected?.placement_type === "category" ? (
          <label className="adv-field">
            <span className="adv-label">Category slug</span>
            <input className="adv-input" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} placeholder="business, tech, lifestyle…" />
          </label>
        ) : null}
        <label className="adv-check">
          <input type="checkbox" checked={blink} onChange={(e) => setBlink(e.target.checked)} />
          <span>Eye-catching blink on image / title</span>
        </label>
      </section>

      <section className="adv-card adv-form">
        <div className="adv-step" style={{ marginBottom: 0 }}><span className="adv-step-num">3</span><h2 className="adv-step-title">Campaign dates</h2></div>
        {trialEligible ? (
          <label className="adv-notice adv-check" style={{ background: "#fff7ed", borderColor: "#fed7aa", color: "#7c2d12" }}>
            <input type="checkbox" checked={freeTrial} onChange={(e) => {
              const on = e.target.checked;
              setFreeTrial(on);
              if (on) {
                setStartDate(todayISO());
                setEndDate(plusDaysISO(2));
              }
            }} />
            <span>
              <strong>Start with a free 3-day trial</strong>
              <span style={{ display: "block", fontSize: 12 }}>One trial per account. Creative is reviewed before it goes live. Expires automatically after the trial window.</span>
            </span>
          </label>
        ) : (
          <p className="adv-muted" style={{ fontSize: 13 }}>The free trial has already been used on this account.</p>
        )}
        <div className="adv-grid-form">
          <label className="adv-field">
            <span className="adv-label">Start</span>
            <input type="date" className="adv-input" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label className="adv-field">
            <span className="adv-label">End</span>
            <input type="date" className="adv-input" required disabled={freeTrial} value={freeTrial ? plusDaysISO(2) : endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
        </div>
        {quote ? (
          <p className="adv-quote">
            <b>{trialDays}</b> day{trialDays === 1 ? "" : "s"} ·{" "}
            <b>{freeTrial ? "KSh 0 (trial)" : `KSh ${(quote.amountCents / 100).toLocaleString()}`}</b>
            {selected ? ` · ${selected.name}` : ""}
          </p>
        ) : null}
        <div className="adv-row">
          <button type="submit" className="adv-btn" disabled={busy || !placementId}>
            {busy ? "Submitting…" : quote && quote.amountCents > 0 && !freeTrial ? "Submit & continue to payment" : "Submit for review"}
          </button>
        </div>
        {note ? <p role="status" className="adv-notice">{note}</p> : null}
      </section>

      {amount > 0 && campaignId ? (
        <section className="adv-card adv-form">
          <div className="adv-step" style={{ marginBottom: 0 }}><span className="adv-step-num">4</span><h2 className="adv-step-title">Pay</h2></div>
          <p className="adv-muted">Complete payment to schedule the campaign for your selected dates.</p>
          <div className="adv-scroll">
            <PaymentOptionsPanel featureKey="ads" amountCents={amount} refId={campaignId} description={`Ledgerline ad · ${businessName || title}`} />
          </div>
        </section>
      ) : null}
    </form>
  );
}
