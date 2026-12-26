import { useEffect, useState } from "react";

/**
 * Current page URL for share links. Server and first client render use `fallback`,
 * then the real URL is set after mount, so hydration never sees mismatched hrefs.
 */
export function usePageHref(fallback = ""): string {
  const [href, setHref] = useState(fallback);
  useEffect(() => {
    setHref(window.location.href);
  }, []);
  return href;
}
