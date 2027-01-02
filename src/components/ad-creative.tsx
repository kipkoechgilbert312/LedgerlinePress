import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { recordHouseAdClickFn, recordHouseAdImpressionFn } from "@/lib/news/api-functions";
import { type AdFormat } from "@/lib/news/ad-creative";

/** One advertisement as the renderer needs it. Works for paid campaigns and house ads. */
export type AdCreativeData = {
  id?: string;
  title: string;
  body?: string;
  sponsored_text?: string;
  image_url?: string;
  media_type?: string;
  video_url?: string;
  logo_url?: string;
  link_url: string;
  cta_label?: string;
  advertiser_name?: string;
  is_premium?: boolean;
  house?: boolean;
  blink?: boolean;
  label?: string;
};

const INK = "#111827";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const MEDIA_RATIO: Record<AdFormat, string> = {
  banner: "16 / 7",
  native: "16 / 9",
  story: "16 / 9",
  rail: "4 / 3",
  article: "16 / 9",
  business: "16 / 9",
  combo: "16 / 7",
  email: "16 / 7",
};

/** Viewable impression: at least half the advert on screen for one second, once per mount. */
function useViewableImpression(ref: RefObject<HTMLElement | null>, enabled: boolean, onViewable: () => void) {
  const callback = useRef(onViewable);
  callback.current = onViewable;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || typeof IntersectionObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (!timer && !done) {
            timer = setTimeout(() => {
              done = true;
              callback.current();
              io.disconnect();
            }, 1000);
          }
        } else if (timer) {
          clearTimeout(timer);
          timer = undefined;
        }
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [ref, enabled]);
}

const domainOf = (url: string) => {
  try {
    return /^https?:\/\//i.test(url) ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
};

function Chip({ children, tone = "neutral" }: { children: ReactNode; tone?: "sponsored" | "neutral" | "premium" | "featured" }) {
  const tones: Record<string, CSSProperties> = {
    sponsored: { background: "#dbeafe", color: "#1e40af" },
    neutral: { background: "#f3f4f6", color: "#374151" },
    premium: { background: "#dcfce7", color: "#166534" },
    featured: { background: "#fef3c7", color: "#92400e" },
  };
  return (
    <span style={{ display: "inline-block", padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", ...tones[tone] }}>
      {children}
    </span>
  );
}

/**
 * Renders one advert in the format for its placement (see FORMAT_LABEL).
 * Every format shows the business identity and a visible label.
 * Media keeps a fixed shape and is cropped, never stretched.
 * `preview` shows the advert without tracking or navigation.
 */
export function AdCreative({ ad, format = "native", preview = false }: { ad: AdCreativeData; format?: AdFormat; preview?: boolean }) {
  const root = useRef<HTMLElement | null>(null);
  const lastClick = useRef(0);

  useViewableImpression(root, !preview && !!ad.id, () => {
    if (ad.id) void recordHouseAdImpressionFn({ data: { id: ad.id } });
  });

  const href = ad.link_url || "#";
  const external = /^https?:\/\//i.test(href);
  const label = ad.label || (ad.house ? "Advertisement" : "Sponsored");
  const name = ad.advertiser_name || "";
  const cta = ad.cta_label || "Learn more";
  const domain = domainOf(href);
  const isVideo = ad.media_type === "video" && !!ad.video_url;
  const initial = (name || ad.title || "A").trim().charAt(0).toUpperCase();

  const onClick = () => {
    if (preview || !ad.id) return;
    const now = Date.now();
    if (now - lastClick.current < 5000) return;
    lastClick.current = now;
    void recordHouseAdClickFn({ data: { id: ad.id } });
  };

  const Link = ({ children, block }: { children: ReactNode; block?: boolean }) =>
    preview ? (
      <span style={{ display: block ? "block" : "inline", color: "inherit" }}>{children}</span>
    ) : (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer sponsored" : "noopener"}
        onClick={onClick}
        style={{ display: block ? "block" : "inline", color: "inherit", textDecoration: "none" }}
      >
        {children}
      </a>
    );

  const logo = (size: number) =>
    ad.logo_url ? (
      <img
        src={ad.logo_url}
        alt={name ? `${name} logo` : "Advertiser logo"}
        loading="lazy"
        style={{ width: size, height: size, flex: `0 0 ${size}px`, objectFit: "contain", borderRadius: 8, background: "#fff", border: `1px solid ${BORDER}` }}
      />
    ) : (
      <span aria-hidden="true" style={{ width: size, height: size, flex: `0 0 ${size}px`, display: "grid", placeItems: "center", borderRadius: 8, background: "#eef2ff", color: "#3730a3", fontWeight: 800, fontSize: size * 0.42 }}>
        {initial}
      </span>
    );

  const media = (ratio: string, rounded = true) => {
    const box: CSSProperties = { position: "relative", width: "100%", aspectRatio: ratio, overflow: "hidden", background: "#f3f4f6", borderRadius: rounded ? 10 : 0 };
    if (isVideo) {
      return (
        <div style={{ ...box, background: "#000" }}>
          <video src={ad.video_url} poster={ad.image_url || undefined} controls muted playsInline preload="metadata" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      );
    }
    if (!ad.image_url) return null;
    return (
      <Link block>
        <span style={box}>
          <img src={ad.image_url} alt={ad.title} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          {domain ? (
            <span style={{ position: "absolute", left: 10, bottom: 10, maxWidth: "70%", padding: "3px 8px", borderRadius: 6, background: "rgba(17,24,39,.7)", color: "#fff", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {domain}
            </span>
          ) : null}
        </span>
      </Link>
    );
  };

  const headline = (size: number, extra: CSSProperties = {}) => (
    <Link block>
      <span className={ad.blink ? "animate-pulse" : ""} style={{ display: "block", fontWeight: 700, fontSize: size, lineHeight: 1.3, color: INK, overflowWrap: "anywhere", ...extra }}>
        {ad.title}
      </span>
    </Link>
  );

  const ctaFull = (text = cta) => (
    <Link block>
      <span style={{ display: "block", textAlign: "center", padding: "12px 16px", borderRadius: 10, background: INK, color: "#fff", fontSize: 14, fontWeight: 700 }}>{text} ↗</span>
    </Link>
  );

  const ctaPill = (text = cta) => (
    <Link>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 999, background: INK, color: "#fff", fontSize: 13, fontWeight: 600 }}>{text} →</span>
    </Link>
  );

  const premium = ad.is_premium ? <Chip tone="premium">Premium placement</Chip> : null;
  const shell: CSSProperties = {
    position: "relative",
    width: "100%",
    minWidth: 0,
    maxWidth: "100%",
    overflow: "hidden",
    contain: "layout paint",
    border: `1px solid ${BORDER}`,
    borderRadius: 12,
    background: "#fff",
    color: INK,
    boxSizing: "border-box",
  };

  let body: ReactNode;
  switch (format) {
    case "banner":
      body = (
        <div style={{ padding: 12, display: "grid", gap: 10 }}>
          <div className="adv-row" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Chip tone="sponsored">{label}</Chip>
            {premium}
          </div>
          {media(MEDIA_RATIO.banner)}
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            {logo(40)}
            <p style={{ margin: 0, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name || "Advertiser"}</p>
          </div>
          {headline(22)}
          {ad.body ? <p style={{ margin: 0, color: MUTED, fontSize: 14 }}>{ad.body}</p> : null}
          {ctaFull()}
        </div>
      );
      break;

    case "native":
      body = (
        <div style={{ padding: 12, display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            {logo(44)}
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name || "Advertiser"}</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{label}{ad.sponsored_text ? ` · ${ad.sponsored_text}` : ""}</p>
            </div>
            <Chip tone="sponsored">Ad</Chip>
          </div>
          {headline(17)}
          {media(MEDIA_RATIO.native)}
          {domain ? <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{domain}</p> : null}
          {ctaFull()}
        </div>
      );
      break;

    case "story":
      body = (
        <div style={{ padding: 12, display: "grid", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Chip tone="sponsored">{label}</Chip>
            <span style={{ fontSize: 12, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
          </div>
          {headline(18)}
          {ad.body ? <p style={{ margin: 0, color: "#374151", fontSize: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{ad.body}</p> : null}
          {media(MEDIA_RATIO.story)}
          <div>{ctaPill()}</div>
        </div>
      );
      break;

    case "rail":
      body = (
        <div>
          {media(MEDIA_RATIO.rail, false)}
          <div style={{ padding: "8px 10px 10px", display: "grid", gap: 6 }}>
            <Chip tone="sponsored">{label}</Chip>
            {headline(14, { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" })}
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              {logo(24)}
              <span style={{ fontSize: 12, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
            </div>
            <div>{ctaPill(cta)}</div>
          </div>
        </div>
      );
      break;

    case "article":
      body = (
        <div style={{ padding: 16, display: "grid", gap: 12 }}>
          <Chip tone="sponsored">{label === "Sponsored" ? "Sponsored article" : label}</Chip>
          {headline(26, { fontFamily: "Georgia, 'Times New Roman', serif", lineHeight: 1.2 })}
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            {logo(28)}
            <span style={{ fontSize: 13, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Paid partnership · {name}</span>
          </div>
          {media(MEDIA_RATIO.article, true)}
          {ad.body ? <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "#1f2937", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{ad.body}</p> : null}
          <div>{ctaPill(cta === "Learn more" ? "Read more" : cta)}</div>
        </div>
      );
      break;

    case "business":
      body = (
        <div style={{ padding: 14, display: "grid", gap: 10 }}>
          <div className="adv-row" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Chip tone="featured">Featured business</Chip>
            {premium}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            {logo(72)}
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 18, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name || "Business"}</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{label}</p>
            </div>
          </div>
          {headline(16)}
          {ad.body ? <p style={{ margin: 0, color: MUTED, fontSize: 14, overflowWrap: "anywhere" }}>{ad.body}</p> : null}
          {media(MEDIA_RATIO.business)}
          {ctaFull(cta === "Learn more" ? "View business" : cta)}
        </div>
      );
      break;

    case "combo":
      body = (
        <div>
          <div style={{ padding: "10px 12px 0", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Chip tone="sponsored">{label}</Chip>
            {premium}
          </div>
          <div style={{ padding: 12, display: "grid", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              {logo(44)}
              <p style={{ margin: 0, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name || "Advertiser"}</p>
            </div>
            {media(MEDIA_RATIO.combo)}
            {headline(20)}
            {ad.body ? <p style={{ margin: 0, color: MUTED, fontSize: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{ad.body}</p> : null}
            {ctaFull()}
          </div>
        </div>
      );
      break;

    case "email":
      body = (
        <div style={{ background: "#f4f4f5", padding: 12 }}>
          <div style={{ maxWidth: 560, margin: "0 auto", background: "#fff", borderRadius: 10, overflow: "hidden", display: "grid" }}>
            <div style={{ display: "grid", justifyItems: "center", gap: 6, padding: "16px 16px 8px" }}>
              {logo(48)}
              <p style={{ margin: 0, fontWeight: 700 }}>{name}</p>
              <Chip tone="sponsored">{label}</Chip>
            </div>
            {media(MEDIA_RATIO.email, false)}
            <div style={{ padding: "12px 20px 20px", display: "grid", gap: 10, textAlign: "center" }}>
              {headline(20, { textAlign: "center" })}
              {ad.body ? <p style={{ margin: 0, color: "#374151", fontSize: 14 }}>{ad.body}</p> : null}
              <div>{ctaFull()}</div>
              <p style={{ margin: 0, fontSize: 11, color: MUTED }}>Sponsored by {name || "the advertiser"}</p>
            </div>
          </div>
        </div>
      );
      break;
  }

  return (
    <article ref={root} aria-label={`${label}: ${ad.title}`} data-format={format} style={shell}>
      {body}
    </article>
  );
}
