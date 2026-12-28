/**
 * Viral share bar — WhatsApp, Facebook, X, Telegram, copy link.
 */
import { useState } from "react";
import { recordShareEventFn } from "@/lib/news/growth-function";
import { buildShareUrls } from "@/lib/news/growth-client";

export function ShareButtons({
  url,
  title,
  entityType,
  entityId,
  referralCode,
  className = "",
}: {
  url: string;
  title: string;
  entityType: string;
  entityId?: string;
  referralCode?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const tagged = (source: string) => `${url}${url.includes("?") ? "&" : "?"}utm_source=${source}&utm_medium=share`;
  const share = (source: string) => buildShareUrls(tagged(source), title);
  const links = {
    whatsapp: share("whatsapp").whatsapp,
    facebook: share("facebook").facebook,
    x: share("x").x,
    telegram: share("telegram").telegram,
  };

  async function track(channel: string) {
    try {
      await recordShareEventFn({
        data: {
          entityType,
          entityId: entityId || "",
          channel,
          referralCode: referralCode || "",
        },
      });
    } catch {
      /* non-blocking */
    }
  }

  async function copy() {
    try {
      await navigator.clipboard?.writeText(url);
      setCopied(true);
      void track("copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const btn =
    "inline-flex items-center rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold hover:border-claret/40";

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a className={btn} href={links.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => void track("whatsapp")}>
        WhatsApp
      </a>
      <a className={btn} href={links.facebook} target="_blank" rel="noopener noreferrer" onClick={() => void track("facebook")}>
        Facebook
      </a>
      <a className={btn} href={links.x} target="_blank" rel="noopener noreferrer" onClick={() => void track("x")}>
        X
      </a>
      <a className={btn} href={links.telegram} target="_blank" rel="noopener noreferrer" onClick={() => void track("telegram")}>
        Telegram
      </a>
      <button type="button" className={btn} onClick={() => void copy()}>
        {copied ? "Copied" : "Copy link"}
      </button>
      <button type="button" className="self-center text-[10px] text-mute underline"
        onClick={() => { void navigator.clipboard?.writeText(tagged("tiktok")); void track("tiktok"); }}>
        Copy link for TikTok
      </button>
    </div>
  );
}
