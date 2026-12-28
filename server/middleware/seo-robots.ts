/** noindex for private, account and internal-search pages. */
import { defineEventHandler, getRequestURL, setResponseHeader } from "h3";

const PRIVATE = /^\/(desk|login|join|register|account|me|my-space|my-dashboard|dashboard|space-dashboard|wallet|invoices|bookmarks|notifications|messages|onboarding|complete-profile|reset-password|verify-account|verify-email|claim|buyer|seeker|staff|franchise-desk|embed|search|author|advertise\/dashboard)(\/|\.|$)|\/(dashboard|inbox|settings)(\/|$)/;

export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  if (PRIVATE.test(url.pathname)) return void setResponseHeader(event, "X-Robots-Tag", "noindex, nofollow");
  // Filtered and sorted views stay out of the index; their links are still followed.
  if (["q", "sort", "filter", "city", "type"].some((k) => url.searchParams.has(k))) setResponseHeader(event, "X-Robots-Tag", "noindex, follow");
});
