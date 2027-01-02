/**
 * Creative rules shared by the creative editor, the preview, the server and the renderer.
 * Pure helpers: safe in the browser and on the server.
 */

export const CTA_OPTIONS = [
  "Learn more",
  "Discover more",
  "Apply now",
  "Shop now",
  "Sign up",
  "Book now",
  "Contact us",
  "Download",
  "Read more",
  "Get offer",
] as const;

export type MediaType = "image" | "video";

export type CreativeInput = {
  businessName?: string;
  headline?: string;
  sponsoredText?: string;
  logoUrl?: string;
  mediaType?: string;
  imageUrl?: string;
  videoUrl?: string;
  linkUrl?: string;
  ctaLabel?: string;
};

export type CleanCreative = {
  businessName: string;
  headline: string;
  sponsoredText: string;
  logoUrl: string;
  mediaType: MediaType;
  imageUrl: string;
  videoUrl: string;
  linkUrl: string;
  ctaLabel: string;
};

/** Only secure or same-site addresses can be used for assets and links. */
const SAFE_URL = /^(https:\/\/|\/(?!\/))/;
const VIDEO_URL = /^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i;

export function validateCreative(d: CreativeInput): CleanCreative {
  const businessName = String(d.businessName || "").trim().slice(0, 80);
  if (businessName.length < 2) throw new Error("Business name is required (at least 2 characters).");

  const headline = String(d.headline || "").trim();
  if (headline.length < 3 || headline.length > 90) throw new Error("Headline must be 3 to 90 characters.");

  const sponsoredText = String(d.sponsoredText || "").trim().slice(0, 140);

  const logoUrl = String(d.logoUrl || "").trim().slice(0, 2000);
  if (logoUrl && !SAFE_URL.test(logoUrl)) throw new Error("Logo must be an uploaded image or an https:// link.");

  const mediaType: MediaType = d.mediaType === "video" ? "video" : "image";
  const imageUrl = String(d.imageUrl || "").trim().slice(0, 2000);
  const videoUrl = String(d.videoUrl || "").trim().slice(0, 2000);
  if (mediaType === "image") {
    if (!imageUrl) throw new Error("Upload a main image for your advert.");
    if (!SAFE_URL.test(imageUrl)) throw new Error("The main image must be an uploaded image or an https:// link.");
  } else {
    if (!VIDEO_URL.test(videoUrl)) throw new Error("Video must be an https:// link to an .mp4 or .webm file.");
  }

  const linkUrl = String(d.linkUrl || "").trim().slice(0, 2000);
  if (!SAFE_URL.test(linkUrl)) throw new Error("The website URL must start with https:// or be a site path like /directory/acme.");

  const ctaLabel = (CTA_OPTIONS as readonly string[]).includes(String(d.ctaLabel || "")) ? String(d.ctaLabel) : "Learn more";

  return { businessName, headline, sponsoredText, logoUrl, mediaType, imageUrl, videoUrl, linkUrl, ctaLabel };
}

/**
 * The advertisement formats, one per placement type:
 *   banner   Homepage banner: large, premium, image-led advertisement
 *   native   Category page: native sponsored promotional card
 *   story    Article in-content: sponsored story card
 *   rail     Article rail: image advertisement
 *   article  Sponsored article: branded editorial content
 *   business Featured business: business promotional card
 *   combo    Site-wide premium: a combination of the major formats
 *   email    Newsletter sponsorship: branded email creative
 */
export type AdFormat = "banner" | "native" | "story" | "rail" | "article" | "business" | "combo" | "email";

export const FORMAT_LABEL: Record<AdFormat, string> = {
  banner: "Large premium image-led advertisement",
  native: "Native sponsored promotional card",
  story: "Sponsored story card",
  rail: "Image advertisement",
  article: "Branded editorial content",
  business: "Business promotional card",
  combo: "Combination of all major formats",
  email: "Branded email creative",
};

/** Picks the format for a placement from its keys. Order matters: the most specific format wins. */
export function formatForPlacementKeys(keys: string[]): AdFormat {
  const k = new Set(keys);
  if (k.has("sponsored_article")) return "article";
  if (k.has("newsletter")) return "email";
  if (keys.length >= 4) return "combo";
  if (k.has("directory")) return "business";
  if (k.has("home")) return "banner";
  if (k.has("story") || k.has("story_after")) return "story";
  if (k.has("rail")) return "rail";
  return "native";
}

/** Format for a single page slot key, as used by the site's ad slots. */
export function formatForSlot(slot: string): AdFormat {
  if (slot === "sponsored_article") return "article";
  if (slot === "newsletter") return "email";
  if (slot === "directory" || slot === "home_featured") return "business";
  if (slot === "home" || slot === "home_mixed") return "banner";
  if (slot === "story_after" || slot === "story") return "story";
  if (slot === "rail") return "rail";
  return "native";
}
