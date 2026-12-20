import { useEffect, useState } from "react";
import { btnClass, btnLine } from "@/components/ui";

/**
 * GDPR-style + Kenya Data Protection Act–aware consent bar.
 * Stores choice in localStorage for Consent Mode / analytics gating.
 */
export function CookieBar({ text }: { text?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    const v = localStorage.getItem("ll-cookie-consent");
    if (v === "all" || v === "essential") return;
    if (localStorage.getItem("ll-cookie-ok") === "1") {
      localStorage.setItem("ll-cookie-consent", "all");
      return;
    }
    setVisible(true);
  }, []);

  if (!visible) return null;

  function choose(level: "all" | "essential") {
    localStorage.setItem("ll-cookie-consent", level);
    localStorage.setItem("ll-cookie-ok", level === "all" ? "1" : "0");
    // Hint for Consent Mode / CMP hooks (analytics scripts can read this)
    try {
      window.dispatchEvent(new CustomEvent("ll-cookie-consent", { detail: { level } }));
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  return (
    <div
      className="fixed inset-x-0 z-50 border-t border-line bg-card/95 p-4 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-card/90 bottom-16 sm:bottom-0"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-mute">
          {text ||
            "We use essential cookies to run the site. With your consent we also use analytics and advertising cookies, in line with the Kenya Data Protection Act and GDPR-style practices."}{" "}
          <a href="/privacy" className="font-semibold text-claret underline">
            Privacy
          </a>
          {" · "}
          <a href="/terms" className="font-semibold text-claret underline">
            Terms
          </a>
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" className={btnLine} onClick={() => choose("essential")}>
            Essential only
          </button>
          <button type="button" className={btnClass} onClick={() => choose("all")}>
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
