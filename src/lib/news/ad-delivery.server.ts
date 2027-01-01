import { createHash } from "node:crypto";
import { getRequest } from "@tanstack/react-start/server";
import { getSql } from "@/lib/db";
import { ensureAdBilling } from "./ad-billing.server";
import { deviceOf, isBot, MAX_DAILY_VIEWS_PER_VISITOR, nairobiDay } from "./ad-rules";

/** Daily-rotating hash: no IP address is stored. */
export function visitorNow() {
  const h = getRequest().headers;
  const ua = h.get("user-agent") || "";
  const ip = h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const day = nairobiDay();
  const id = createHash("sha256").update(`${process.env.BETTER_AUTH_SECRET || ""}|${day}|${ip}|${ua}`).digest("hex").slice(0, 32);
  return { id, day, bot: isBot(ua), device: deviceOf(ua) };
}

/** Counts a view or click only when it passes the fraud checks. */
export async function trackAd(adId: string, kind: "view" | "click") {
  const v = visitorNow();
  const sql = await getSql();
  let ok: unknown[] = [];
  if (!v.bot) {
    ok = kind === "view"
      ? await sql`insert into ad_events (ad_id, visitor, kind, day) select id, ${v.id}, 'view', ${v.day}::date from house_ads where id = ${adId} and status = 'live'
          on conflict (ad_id, visitor, kind, day) do update set n = ad_events.n + 1 where ad_events.n < ${MAX_DAILY_VIEWS_PER_VISITOR} returning n`
      : await sql`insert into ad_events (ad_id, visitor, kind, day) select ad_id, visitor, 'click', day from ad_events
          where ad_id = ${adId} and visitor = ${v.id} and kind = 'view' and day = ${v.day}::date
          on conflict do nothing returning n`;
  }
  if (ok.length) {
    if (kind === "view") await sql`update house_ads set impressions = impressions + 1 where id = ${adId}`;
    else await sql`update house_ads set clicks = clicks + 1 where id = ${adId}`;
    try {
      await ensureAdBilling();
      await sql`select ad_bill(${adId}, ${kind})`;
    } catch (e) {
      console.error("[ad billing]", e);
    }
  } else {
    await sql`insert into ad_events (ad_id, visitor, kind, day) select id, ${v.id}, 'invalid', ${v.day}::date from house_ads where id = ${adId}
      on conflict (ad_id, visitor, kind, day) do update set n = ad_events.n + 1`;
  }
}
