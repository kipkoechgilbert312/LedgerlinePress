/**
 * M-Pesa B2C result callback — only mark payouts complete after ResultCode === 0.
 * Never use empty conversation ids (would become %% and match every row).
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

export const Route = createFileRoute("/api/mpesa/b2c-callback")({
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
      const resultDesc = text(result?.ResultDesc).slice(0, 300);
      const txId = text(result?.TransactionID).trim();

      // Use statuses allowed after migration 0012 (pending|approved|processing|complete|failed|cancelled)
      const status = resultCode === 0 ? "complete" : "failed";

      try {
        await sql`
          insert into security_events (id, event_type, detail, created_at)
          values (
            ${crypto.randomUUID()},
            ${"mpesa_b2c_callback"},
            ${JSON.stringify({
              resultCode,
              resultDesc,
              conversationId,
              originatorId,
              txId,
              status,
            }).slice(0, 2000)},
            now()
          )
        `;
      } catch {
        /* ignore */
      }

      // Wallet withdrawals (Ledgerline Wealth)
      try {
        const { handleWalletWithdrawalB2cResult } = await import("@/lib/news/savings-wallet.server");
        await handleWalletWithdrawalB2cResult({
          conversationId,
          originatorConversationId: originatorId,
          resultCode,
          transactionId: txId,
          resultDesc,
          isTimeout: false,
        });
      } catch (we) {
        console.error("[b2c-callback] wallet withdrawal", we);
      }

      // Require at least one non-empty correlation id so we never match with %%
      if (conversationId || originatorId || txId) {
        try {
          if (resultCode === 0) {
            // Prefer exact originator id match on a dedicated column if present; fall back to detail contains
            // Only match non-empty strings to avoid wildcard mass-update
            if (originatorId) {
              await sql`
                update payouts
                set status = 'complete',
                    detail = ${`B2C OK ${txId} ${resultDesc}`.slice(0, 400)},
                    updated_at = now()
                where status in ('pending', 'approved', 'processing', 'paid')
                  and (
                    id = ${originatorId}
                    or detail ilike ${"%" + originatorId + "%"}
                    or (length(${conversationId}) > 0 and detail ilike ${"%" + conversationId + "%"})
                  )
              `;
            } else if (conversationId) {
              await sql`
                update payouts
                set status = 'complete',
                    detail = ${`B2C OK ${txId} ${resultDesc}`.slice(0, 400)},
                    updated_at = now()
                where status in ('pending', 'approved', 'processing', 'paid')
                  and detail ilike ${"%" + conversationId + "%"}
              `;
            }
          } else {
            if (originatorId || conversationId) {
              const likeOriginator = originatorId ? "%" + originatorId + "%" : null;
              const likeConversation = conversationId ? "%" + conversationId + "%" : null;
              if (likeOriginator && likeConversation) {
                await sql`
                  update payouts
                  set status = 'failed',
                      detail = ${`B2C failed: ${resultDesc}`.slice(0, 400)},
                      updated_at = now()
                  where status in ('pending', 'approved', 'processing', 'paid')
                    and (
                      detail ilike ${likeOriginator}
                      or detail ilike ${likeConversation}
                    )
                `;
              } else if (likeOriginator) {
                await sql`
                  update payouts
                  set status = 'failed',
                      detail = ${`B2C failed: ${resultDesc}`.slice(0, 400)},
                      updated_at = now()
                  where status in ('pending', 'approved', 'processing', 'paid')
                    and detail ilike ${likeOriginator}
                `;
              } else if (likeConversation) {
                await sql`
                  update payouts
                  set status = 'failed',
                      detail = ${`B2C failed: ${resultDesc}`.slice(0, 400)},
                      updated_at = now()
                  where status in ('pending', 'approved', 'processing', 'paid')
                    and detail ilike ${likeConversation}
                `;
              }
            }
          }
        } catch (e) {
          console.error("[b2c-callback] payout update", e);
        }
      }

      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("[mpesa b2c-callback]", err);
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

    },
  },
});
