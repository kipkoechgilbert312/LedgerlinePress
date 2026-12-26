/**
 * M-Pesa C2B Confirmation — customer paid your Paybill or Till from their phone menu.
 * Credits the matching float account so the admin dashboard shows the deposit.
 * Register ConfirmationURL on Daraja: https://yoursite.com/api/mpesa/c2b-confirmation
 *
 * Typical payload fields: TransID, TransAmount, BusinessShortCode, BillRefNumber, MSISDN, FirstName, OrgAccountBalance
 */
import { rejectForgedCallback } from "@/lib/security/settings.server";
import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export const Route = createFileRoute("/api/mpesa/c2b-confirmation")({
  server: {
    handlers: {
  POST: async ({ request }) => {
    const denied = await rejectForgedCallback(request);
    if (denied) return denied;
    let body: any;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ ResultCode: 1, ResultDesc: "Invalid JSON" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      const transId = text(body?.TransID || body?.TransactionID);
      const amountKes = num(body?.TransAmount);
      const shortcode = text(body?.BusinessShortCode || body?.ShortCode);
      const billRef = text(body?.BillRefNumber);
      const msisdn = text(body?.MSISDN || body?.MSISDN);
      const firstName = text(body?.FirstName);
      const amountCents = Math.round(amountKes * 100);

      try {
        const sql = await getSql();
        await sql`
          insert into security_events (id, event_type, detail, created_at)
          values (
            ${crypto.randomUUID()},
            ${"mpesa_c2b_confirmation"},
            ${JSON.stringify({ transId, amountKes, shortcode, billRef, msisdn }).slice(0, 2000)},
            now()
          )
        `;
      } catch { /* */ }

      if (transId && amountCents > 0) {
        const { resolveMpesaFloatAccount, creditInboundDeposit } = await import("@/lib/news/float");
        const accountId = await resolveMpesaFloatAccount(shortcode);
        await creditInboundDeposit({
          source: "mpesa_c2b",
          externalRef: transId,
          accountId,
          amountCents,
          currency: "KES",
          payer: [firstName, msisdn].filter(Boolean).join(" ").trim(),
          detail: `C2B ${shortcode} ref ${billRef}`.trim(),
          actorId: "mpesa-c2b",
        });
      }

      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Success" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("[c2b-confirmation]", err);
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Success" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

    },
  },
});
