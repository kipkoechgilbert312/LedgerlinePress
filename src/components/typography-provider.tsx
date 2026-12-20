import { useEffect, useState } from "react";
import { getTypographyCssFn } from "@/lib/news/typography-function";

// Optional families are no longer render-blocking in <head> (performance). They are loaded
// here, only when the admin-selected typography actually uses them.
const OPTIONAL_FONTS: Record<string, string> = {
  Roboto: "Roboto:wght@400;600;700",
  "Open Sans": "Open+Sans:wght@400;600;700",
  Lato: "Lato:wght@400;700",
  Merriweather: "Merriweather:wght@400;700",
  "Playfair Display": "Playfair+Display:wght@500;700",
  Inter: "Inter:wght@400;600;700",
};

function ensureFonts(css: string) {
  if (typeof document === "undefined") return;
  const wanted = Object.keys(OPTIONAL_FONTS).filter((name) => css.includes(name));
  if (!wanted.length) return;
  const id = "ll-optional-fonts";
  const href = `https://fonts.googleapis.com/css2?${wanted.map((n) => `family=${OPTIONAL_FONTS[n]}`).join("&")}&display=swap`;
  let link = document.getElementById(id) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

/**
 * Applies site typography CSS variables on <html> so articles, headings, and body text
 * pick up admin-configured fonts, sizes, and spacing.
 */
export function TypographyProvider({ children }: { children?: React.ReactNode }) {
  const [css, setCss] = useState("");

  useEffect(() => {
    void getTypographyCssFn()
      .then((r) => {
        setCss(r.css);
        if (r.css) {
          ensureFonts(r.css);
          document.documentElement.setAttribute("style", r.css);
        }
      })
      .catch(() => null);
  }, []);

  return (
    <>
      {css ? <style dangerouslySetInnerHTML={{ __html: `:root { ${css} }` }} /> : null}
      {children}
    </>
  );
}
