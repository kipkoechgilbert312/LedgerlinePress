import { useState } from "react";
import { ImageUploadField } from "@/components/image-upload-field";
import { AdCreative } from "@/components/ad-creative";
import { CTA_OPTIONS, validateCreative, FORMAT_LABEL, type AdFormat, type CleanCreative } from "@/lib/news/ad-creative";

export type CreativeValue = CleanCreative & { sponsoredText: string };

export const EMPTY_CREATIVE: CreativeValue = {
  businessName: "",
  headline: "",
  sponsoredText: "",
  logoUrl: "",
  mediaType: "image",
  imageUrl: "",
  videoUrl: "",
  linkUrl: "",
  ctaLabel: "Learn more",
};

/**
 * Creative editor: logo, business name, sponsored text, main image or video, headline,
 * website URL and call to action, with a live preview on desktop and mobile.
 * Placement and dates are chosen in the sections around this editor.
 */
export function AdCreativeEditor({
  value,
  onChange,
  placementLabel,
  format = "native",
}: {
  value: CreativeValue;
  onChange: (next: CreativeValue) => void;
  placementLabel: string;
  format?: AdFormat;
}) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const set = (patch: Partial<CreativeValue>) => onChange({ ...value, ...patch });

  let problem = "";
  try {
    validateCreative(value);
  } catch (e) {
    problem = e instanceof Error ? e.message : "Check the creative.";
  }

  const label = "adv-label";
  const previewAd = {
    title: value.headline || "Your headline appears here",
    sponsored_text: value.sponsoredText,
    image_url: value.mediaType === "image" ? value.imageUrl : "",
    media_type: value.mediaType,
    video_url: value.mediaType === "video" ? value.videoUrl : "",
    logo_url: value.logoUrl,
    link_url: value.linkUrl || "#",
    cta_label: value.ctaLabel,
    advertiser_name: value.businessName || "Your business",
    is_premium: false,
    house: false,
  };

  return (
    <div className="adv-stack" style={{ gap: 18 }}>
      <div className="adv-grid-form">
        <label className="adv-field">
          <span className={label}>Business name</span>
          <input className="adv-input" required value={value.businessName} onChange={(e) => set({ businessName: e.target.value })} placeholder="Acme Ltd" />
        </label>
        <label className="adv-field">
          <span className={label}>Website URL</span>
          <input className="adv-input" required value={value.linkUrl} onChange={(e) => set({ linkUrl: e.target.value })} placeholder="https://yoursite.com or /directory/acme" />
        </label>
      </div>

      <ImageUploadField label="Advertiser logo (optional)" value={value.logoUrl} onChange={(logoUrl) => set({ logoUrl })} />

      <label className="adv-field">
        <span className={label}>Sponsored post text (optional, up to 140 characters)</span>
        <input className="adv-input" maxLength={140} value={value.sponsoredText} onChange={(e) => set({ sponsoredText: e.target.value })} placeholder="A short line shown under your name" />
      </label>

      <div className="adv-field">
        <span className={label}>Main media</span>
        <div className="adv-row" role="radiogroup" aria-label="Main media type">
          {(["image", "video"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={value.mediaType === t}
              className={`adv-btn adv-btn-sm ${value.mediaType === t ? "" : "adv-btn-ghost"}`}
              onClick={() => set({ mediaType: t })}
            >
              {t === "image" ? "Image" : "Video"}
            </button>
          ))}
        </div>
      </div>
      {value.mediaType === "image" ? (
        <ImageUploadField label="Main image (JPG, PNG, WebP, GIF or AVIF, up to 8 MB)" value={value.imageUrl} onChange={(imageUrl) => set({ imageUrl })} />
      ) : (
        <label className="adv-field">
          <span className={label}>Video link (https:// to an .mp4 or .webm file)</span>
          <input className="adv-input" value={value.videoUrl} onChange={(e) => set({ videoUrl: e.target.value })} placeholder="https://cdn.example.com/advert.mp4" />
          <span className="adv-muted" style={{ fontSize: 12 }}>Videos play muted with controls. Keep files under 15 MB for fast loading.</span>
        </label>
      )}

      <label className="adv-field">
        <span className={label}>Advertisement headline</span>
        <input className="adv-input" required maxLength={90} value={value.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="Short, clear offer" />
      </label>

      <label className="adv-field">
        <span className={label}>Call to action button</span>
        <select className="adv-input" value={value.ctaLabel} onChange={(e) => set({ ctaLabel: e.target.value })}>
          {CTA_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <section className="adv-card" style={{ background: "#f8fafc" }} aria-label="Live preview">
        <div className="adv-card-head">
          <h3 className="adv-card-title">Live preview · {placementLabel || "your placement"}</h3>
          <div className="adv-row" role="group" aria-label="Preview device">
            <button type="button" className={`adv-btn adv-btn-sm ${device === "desktop" ? "" : "adv-btn-ghost"}`} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
            <button type="button" className={`adv-btn adv-btn-sm ${device === "mobile" ? "" : "adv-btn-ghost"}`} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
          </div>
        </div>
        <p className="adv-muted" style={{ fontSize: 12, margin: "0 0 8px" }}>Format: {FORMAT_LABEL[format]}</p>
        <div style={{ width: "100%", maxWidth: device === "desktop" ? 720 : 375, margin: "0 auto", minWidth: 0 }}>
          <AdCreative ad={previewAd} format={format} preview />
        </div>
        <p className="adv-muted" style={{ marginTop: 10, fontSize: 12 }}>
          This is how the advert will look. Links are disabled in the preview.
        </p>
        <p role="status" style={{ marginTop: 6, fontSize: 13, color: problem ? "#b91c1c" : "#166534" }}>
          {problem || "Ready to submit for administrator approval."}
        </p>
      </section>
    </div>
  );
}
