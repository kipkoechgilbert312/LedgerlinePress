/**
 * M-Pesa B2C QueueTimeOutURL handler.
 * Timeout does NOT mean failure — outcome is unknown; funds stay reserved.
 * Register on Daraja: https://yoursite.com/api/mpesa/b2c-timeout
 * ResultURL remains: https://yoursite.com/api/mpesa/b2c-callback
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

export const Route = createFileRoute("/api/mpesa/b2c-timeout")({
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
          const sql = await getSql();
          const result = body?.Result || body;
          const resultCode = num(result?.ResultCode);
          const conversationId = text(result?.ConversationID).trim();
          const originatorId = text(result?.OriginatorConversationID).trim();
          const resultDesc = text(result?.ResultDesc || "Queue timeout").slice(0, 300);
          const txId = text(result?.TransactionID).trim();

          try {
            await sql`
              insert into mpesa_callback_events (
                id, source, checkout_request_id, merchant_request_id, conversation_id,
                result_code, mpesa_receipt, raw_json, process_status
              ) values (
                ${crypto.randomUUID()}, 'b2c_timeout', '', '', ${conversationId || originatorId},
                ${resultCode}, ${txId}, ${JSON.stringify(body).slice(0, 4000)}, 'received'
              )
            `;
          } catch {
            /* optional table */
          }

          try {
            await sql`
              insert into security_events (id, event_type, detail, created_at)
              values (
                ${crypto.randomUUID()},
                ${"mpesa_b2c_timeout"},
                ${JSON.stringify({ resultCode, resultDesc, conversationId, originatorId, txId }).slice(0, 2000)},
                now()
              )
            `;
          } catch {
            /* optional */
          }

          // Wallet withdrawals: mark outcome unknown — do not release or pay
          try {
            const { handleWalletWithdrawalB2cResult } = await import("@/lib/news/savings-wallet.server");
            await handleWalletWithdrawalB2cResult({
              conversationId,
              originatorConversationId: originatorId,
              resultCode,
              transactionId: txId,
              resultDesc,
              isTimeout: true,
            });
          } catch (we) {
            console.error("[b2c-timeout] wallet", we);
          }

          // Acknowledge so Safaricom stops retrying; internal state is durable above
          return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        } catch (err) {
          console.error("[mpesa b2c-timeout]", err);
          return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
