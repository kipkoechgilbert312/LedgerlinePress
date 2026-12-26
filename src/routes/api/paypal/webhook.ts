/**
 * PayPal webhooks — credit float-paypal on PAYMENT.CAPTURE.COMPLETED / PAYMENT.SALE.COMPLETED.
 * Register this URL in the PayPal Developer Dashboard → Webhooks.
 * https://yoursite.com/api/paypal/webhook
 */
import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export const Route = createFileRoute("/api/paypal/webhook")({
  server: {
    handlers: {
  POST: async ({ request }) => {
    let body: any;
    try {
      body = await request.json();
    } catch {
      return new Response("bad json", { status: 400 });
    }

    try {
      // Unverified events are refused; PayPal retries non-2xx responses.
      const { isGenuinePaypalEvent } = await import("@/lib/payments/paypal-verify.server");
      if (!(await isGenuinePaypalEvent(request.headers, body))) {
        return new Response("unverified", { status: 403 });
      }

      const eventType = text(body?.event_type);
      const resource = body?.resource || {};
      const id = text(resource.id || body?.id);
      const amountValue = num(resource.amount?.value ?? resource.amount?.total);
      const currency = text(resource.amount?.currency_code || resource.amount?.currency || "USD") || "USD";
      const amountCents = Math.round(amountValue * 100);

      try {
        const sql = await getSql();
        await sql`
          insert into security_events (id, event_type, detail, created_at)
          values (
            ${crypto.randomUUID()},
            ${"paypal_webhook"},
            ${JSON.stringify({ eventType, id, amountValue, currency }).slice(0, 2000)},
            now()
          )
        `;
      } catch { /* */ }

      const creditEvents = [
        "PAYMENT.CAPTURE.COMPLETED",
        "PAYMENT.SALE.COMPLETED",
      ];
      if (creditEvents.includes(eventType) && id && amountCents > 0) {
        const { creditInboundDeposit } = await import("@/lib/news/float");
        // Prefer dedicated PayPal float account
        let accountId = "float-paypal";
        try {
          const sql = await getSql();
          const row = await sql`select id from float_accounts where active = true and kind = 'paypal' order by sort_order limit 1`;
          if (row[0]) accountId = text(row[0].id);
        } catch { /* */ }
        await creditInboundDeposit({
          source: "paypal",
          externalRef: id,
          accountId,
          amountCents,
          currency,
          payer: text(resource.payer?.email_address || resource.payee?.email_address),
          detail: `PayPal ${eventType}`,
          actorId: "paypal-webhook",
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("[paypal webhook]", err);
      return new Response(JSON.stringify({ ok: true }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

    },
  },
});
