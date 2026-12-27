import { useShareUrl } from "@/components/share-referral";
/** Share links — Facebook, X, WhatsApp, Reddit, copy (Tuko-class social sharing). */
export function SocialShareBar({ url, title }: { url: string; title: string }) {
  const shared = useShareUrl(url);
  const u = encodeURIComponent(shared);
  const t = encodeURIComponent(title);
  const item = (href: string, label: string) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-full border border-line px-3 py-1 text-[11px] font-semibold text-ink hover:border-claret hover:text-claret"
    >
      {label}
    </a>
  );
  return (
    <div className="flex flex-wrap gap-2" aria-label="Share">
      {item(`https://www.facebook.com/sharer/sharer.php?u=${u}`, "Facebook")}
      {item(`https://twitter.com/intent/tweet?url=${u}&text=${t}`, "X")}
      {item(`https://wa.me/?text=${t}%20${u}`, "WhatsApp")}
      {item(`https://www.reddit.com/submit?url=${u}&title=${t}`, "Reddit")}
      <button
        type="button"
        className="rounded-full border border-line px-3 py-1 text-[11px] font-semibold"
        onClick={() => void navigator.clipboard?.writeText(shared)}
      >
        Copy link
      </button>
    </div>
  );
}
