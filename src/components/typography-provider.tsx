import { useEffect, useState } from "react";
import { getTypographyCssFn } from "@/lib/news/typography-function";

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
