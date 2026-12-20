/**
 * Records verified search-engine crawler hits for crawl-budget intelligence.
 * Does not block bots; only observes. Private paths are marked non-valuable.
 */
import { defineEventHandler, getRequestHeader, getRequestURL } from "h3";

const BOT_PATTERNS: { name: string; re: RegExp }[] = [
  { name: "Googlebot", re: /googlebot/i },
  { name: "Bingbot", re: /bingbot|msnbot/i },
  { name: "Yandex", re: /yandex/i },
  { name: "DuckDuckBot", re: /duckduckbot/i },
  { name: "Applebot", re: /applebot/i },
  { name: "ChatGPT-User", re: /chatgpt-user|gptbot/i },
  { name: "ClaudeBot", re: /claudebot|anthropic/i },
];

function detectBot(ua: string): string | null {
  for (const b of BOT_PATTERNS) {
    if (b.re.test(ua)) return b.name;
  }
  return null;
}

function isValuablePath(pathname: string): boolean {
  if (
    pathname.startsWith("/desk") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/join")
  ) {
    return false;
  }
  return true;
}

export default defineEventHandler(async (event) => {
  try {
    const ua = getRequestHeader(event, "user-agent") || "";
    const bot = detectBot(ua);
    if (!bot) return;

    const url = getRequestURL(event);
    const pathname = url.pathname || "/";
    // Fire-and-forget via dynamic import to avoid circular deps at boot
    const { recordCrawlHitFn } = await import("@/lib/news/enterprise-seo.server");
    void recordCrawlHitFn({
      data: {
        url: pathname + (url.search || ""),
        bot,
        statusCode: 200,
        isValuable: isValuablePath(pathname),
      },
    }).catch(() => {});
  } catch {
    /* never break the request */
  }
});
