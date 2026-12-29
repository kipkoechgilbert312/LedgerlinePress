/**
 * Checks that the events discovery sections are wired to real data, with the right sources:
 * bookings for Most Booked, recorded views for Most Viewed, stock for Almost Sold Out, and
 * a consent-gated view counter. Ranking rules are unit-tested in event-discovery.test.ts.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rules = readFileSync("src/lib/news/event-discovery.ts", "utf8");
const srv = readFileSync("src/lib/news/events-discovery.server.ts", "utf8");
const recorder = readFileSync("src/components/event-view-recorder.tsx", "utf8");
const migration = readFileSync("migrations/0252_events_discovery.sql", "utf8");
const band = readFileSync("src/components/home-live-blocks.tsx", "utf8");
const page = readFileSync("src/routes/event/$slug.tsx", "utf8");

function body(name: string): string {
  const start = srv.indexOf(`export async function ${name}(`);
  if (start < 0) return "";
  const next = srv.indexOf("\nexport async function", start + 10);
  return srv.slice(start, next < 0 ? undefined : next);
}

describe("Most Booked is bookings, not views", () => {
  it("the Most Booked rule reads confirmed tickets", () => {
    const q = rules.slice(rules.indexOf("const mostBooked = events"), rules.indexOf("const mostViewed = events"));
    assert.ok(q.includes("e.ticketsTotal"));
    assert.ok(!q.includes("views"));
  });
  it("only confirmed registrations count (free registered and paid)", () => {
    assert.ok(srv.includes('CONFIRMED_STATUSES = ["registered", "paid"]'));
    assert.ok(!/status = any\(\$\{\[\.\.\.CONFIRMED_STATUSES\]\}::text\[\]\)[^;]*refund/.test(srv));
  });
  it("refunded, cancelled and unpaid bookings are not counted", () => {
    const q = body("loadEventCandidates");
    assert.ok(q.includes("where r.status = any(${[...CONFIRMED_STATUSES]}::text[])"));
  });
});

describe("Most Viewed uses genuine views", () => {
  it("views come only from the recorded, de-duplicated view table", () => {
    const q = body("loadEventCandidates");
    assert.ok(q.includes("from event_page_views v"));
    // The bookings block (from event_registrations up to its group by) carries no view counts.
    const bookings = q.slice(q.indexOf("from event_registrations"), q.indexOf("group by r.event_id"));
    assert.ok(!bookings.includes("views_"), "bookings block must not count views");
  });
  it("the view table allows one row per viewer per day", () => {
    assert.ok(migration.includes("PRIMARY KEY (event_id, viewer_hash, day)"));
    assert.ok(body("recordEventView").includes("on conflict (event_id, viewer_hash, day) do nothing"));
  });
  it("a view is recorded only after the page is visible and analytics consent is given", () => {
    assert.ok(recorder.includes('consent !== "all"'));
    assert.ok(recorder.includes("DWELL_MS"));
    assert.ok(recorder.includes("visibilitychange"));
  });
  it("the viewer is a hashed, daily-salted token, never the raw token", () => {
    const hash = srv.slice(srv.indexOf("async function viewerHash"), srv.indexOf("/**", srv.indexOf("async function viewerHash")));
    assert.ok(hash.includes("createHash"));
    assert.ok(!/insert into event_page_views[^`]*\$\{input\.token\}/.test(srv));
  });
  it("a bad token or unpublished event counts nothing", () => {
    const v = body("recordEventView");
    assert.ok(v.includes("if (!/^[A-Za-z0-9_-]{16,80}$/.test(input.token || \"\")) return { counted: false };"));
    assert.ok(v.includes("status = 'published'"));
  });
  it("views are rate-limited per device token", () => {
    assert.ok(body("recordEventView").includes("checkRateLimit({ kind: \"api\""));
  });
});

describe("Almost Sold Out is genuine stock", () => {
  it("it uses real remaining places (capacity less registrations, or ticket capacity less sold)", () => {
    assert.ok(rules.includes("e.capacity - e.registrationCount"));
    assert.ok(rules.includes("t.capacity - t.sold") || rules.includes("capacity - sold") || rules.includes("t.sold"));
  });
  it("an unlimited event is never flagged", () => {
    assert.ok(rules.includes("if (!r || r.remaining <= 0 || r.capacity <= 0) return false;"));
  });
});

describe("Popular Near You is honest about its basis", () => {
  it("the copy says it is based on the event's location, not attendees' homes", () => {
    assert.ok(rules.includes("Based on where the event is, not where attendees live."));
  });
  it("it only uses the county the reader chose", () => {
    assert.ok(rules.includes("countySet.has(e.countySlug)"));
  });
});

describe("Editor's Picks are only admin-chosen", () => {
  it("picks change only through the audited admin function", () => {
    assert.ok(body("setEditorPick").includes("await assertAdmin(input.adminId)"));
    assert.ok(body("setEditorPick").includes("logEventAudit"));
  });
  it("the ranking shows only flagged events as picks", () => {
    assert.ok(rules.includes("events.filter((e) => e.isEditorPick)"));
  });
});

describe("public data stays public", () => {
  it("the candidates carry no attendee or account fields", () => {
    const q = body("loadEventCandidates");
    for (const f of ["attendee_email", "attendee_name", "attendee_phone", "user_id", "payment_ref"]) {
      assert.ok(!q.includes(f), `candidates must not select ${f}`);
    }
  });
  it("the homepage band reads the public discovery function", () => {
    assert.ok(band.includes("getEventDiscoveryFn"));
    assert.ok(page.includes("<EventViewRecorder"));
  });
});

describe("the booking procedure is wired end to end", () => {
  const bookingSrc = readFileSync("src/lib/news/eventshub-completion.server.ts", "utf8");
  const panel = readFileSync("src/components/event-booking-panel.tsx", "utf8");
  it("a paid booking holds seats for 15 minutes and refuses a second payment within two minutes", () => {
    assert.ok(bookingSrc.includes("payment_attempt_at < now() - interval '15 minutes'"));
    assert.ok(bookingSrc.includes("paymentGuard("));
  });
  it("the amount checked at payment is the total the visitor was shown (subtotal plus fee)", () => {
    assert.ok(bookingSrc.includes("num(reg.amount_cents) + num(reg.service_fee_cents)"));
  });
  it("a payment is recorded as confirmed only from a pending, expired or failed hold", () => {
    assert.ok(bookingSrc.includes("status in ('pending_payment', 'expired', 'payment_failed') returning id"));
  });
  it("the buyer follows the booking by its reference, which is never a sequential id", () => {
    assert.ok(bookingSrc.includes("bookingReference(getRandomValues(new Uint8Array(8)))"));
    assert.ok(panel.includes("bookingStatusFn"));
  });
  it("the booking page shows categories, the total with fee, and a refund-policy tick before paying", () => {
    assert.ok(panel.includes("Service fee") && panel.includes("refund policy") && panel.includes("agreed"));
    assert.ok(panel.includes("disabled={busy || !sel.ok || !bookable || !agreed"));
  });
  it("a cancelled event offers no tickets", () => {
    assert.ok(panel.includes('event.status === "cancelled"'));
  });
  it("a confirmation email is sent after payment, and a failure is recorded", () => {
    assert.ok(bookingSrc.includes("sendConfirmation(reg, input.receipt)"));
    assert.ok(bookingSrc.includes("email_not_sent"));
  });
  it("an admin sets the refund policy, directions and deadline, and directions must be https", () => {
    const srv = readFileSync("src/lib/news/events-admin.server.ts", "utf8");
    assert.ok(srv.includes("Directions must be a secure https:// link."));
    assert.ok(srv.includes("await assertAdmin(input.adminId)") && srv.includes("event_terms_updated"));
  });
  it("the admin events screen can list, open, moderate, cancel and export, all admin-only", () => {
    const srv = readFileSync("src/lib/news/events-admin.server.ts", "utf8");
    for (const f of ["adminListEvents", "adminEventDetail", "adminCancelEvent", "adminExportAttendees"]) {
      const start = srv.indexOf(`export async function ${f}(`);
      assert.ok(start >= 0 && srv.slice(start, start + 200).includes("assertAdmin("), f);
    }
  });
});
