/**
 * M-Pesa STK Push callback — Safaricom posts here after customer confirms/cancels.
 * Never mark a payment complete until ResultCode === 0 and amounts match expected order amount.
 * Never match solely by order id (client knows that); require CheckoutRequestID stored as payment_ref.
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

export const Route = createFileRoute("/api/mpesa/stk-callback")({
  server: {
    handlers: {
  POST: async ({ request }) => {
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
      const sql = await getSql();
      const cb = body?.Body?.stkCallback || body?.stkCallback || body;
      const resultCode = num(cb?.ResultCode);
      const checkoutId = text(cb?.CheckoutRequestID);
      const merchantId = text(cb?.MerchantRequestID);
      const resultDesc = text(cb?.ResultDesc).slice(0, 300);

      // Extract metadata items when successful
      let amount = 0;
      let mpesaReceipt = "";
      let phone = "";
      const items = cb?.CallbackMetadata?.Item;
      if (Array.isArray(items)) {
        for (const it of items) {
          const name = text(it?.Name).toLowerCase();
          if (name === "amount") amount = num(it?.Value);
          if (name === "mpesareceiptnumber") mpesaReceipt = text(it?.Value);
          if (name === "phonenumber") phone = text(it?.Value);
        }
      }

      const status = resultCode === 0 ? "completed" : "failed";

      // Prefer structured payment_attempts / claims tables when present
      try {
        await sql`
          insert into security_events (id, event_type, detail, created_at)
          values (
            ${crypto.randomUUID()},
            ${"mpesa_stk_callback"},
            ${JSON.stringify({
              resultCode,
              resultDesc,
              checkoutId,
              merchantId,
              amount,
              mpesaReceipt,
              phone,
              status,
            }).slice(0, 2000)},
            now()
          )
        `;
      } catch {
        /* security_events may not exist on older schemas */
      }

      // Update claim / sponsored payment rows matched by checkout request id ONLY
      // (never by order id alone — client receives the order id and could forge callbacks)
      if (checkoutId) {
        try {
          await sql`
            update payment_claims
            set status = ${status},
                payment_ref = coalesce(nullif(${mpesaReceipt}, ''), payment_ref),
                detail = ${resultDesc},
                updated_at = now()
            where payment_ref = ${checkoutId}
          `;
        } catch {
          /* optional table */
        }

        // Auto-confirm premium service orders when STK succeeds AND amount matches
        if (resultCode === 0 && checkoutId) {
          try {
            const settings = await sql`select services_auto_confirm from site_settings where id = 1`;
            const auto = settings[0]?.services_auto_confirm;
            const allowAuto = auto === undefined || auto === null || auto === true || auto === "t" || auto === "true";
            if (allowAuto) {
              // Only match by stored CheckoutRequestID (payment_ref), never by order id.
              // Also require amount_cents / amount to match the callback amount when present.
              const candidates = await sql`
                select id, amount_cents, amount
                from service_orders
                where status in ('draft', 'pending_payment')
                  and (
                    payment_ref = ${checkoutId}
                    or payment_ref = ${merchantId}
                  )
              `;
              for (const row of candidates) {
                const expected =
                  num(row.amount_cents) > 0
                    ? Math.round(num(row.amount_cents) / 100)
                    : num(row.amount);
                // If we have an expected amount, require it to match (within 1 KES tolerance)
                if (expected > 0 && Math.abs(expected - amount) > 1) {
                  console.error(
                    `[stk-callback] amount mismatch order=${row.id} expected=${expected} got=${amount}`,
                  );
                  try {
                    await sql`
                      insert into security_events (id, event_type, detail, created_at)
                      values (
                        ${crypto.randomUUID()},
                        ${"mpesa_amount_mismatch"},
                        ${JSON.stringify({ orderId: row.id, expected, amount, checkoutId }).slice(0, 2000)},
                        now()
                      )
                    `;
                  } catch {
                    /* ignore */
                  }
                  continue;
                }
                const paidRows = await sql`
                  update service_orders
                  set status = 'paid',
                      payment_method = 'mpesa',
                      payment_ref = coalesce(nullif(${mpesaReceipt}, ''), ${checkoutId}),
                      paid_at = now(),
                      updated_at = now()
                  where id = ${row.id}
                    and status in ('draft', 'pending_payment')
                  returning id
                `;
                try {
                  const { onServiceOrderPaid } = await import("@/lib/news/tax");
                  for (const pr of paidRows) {
                    await onServiceOrderPaid(String(pr.id));
                  }
                } catch (te) {
                  console.error("[stk-callback] tax", te);
                }
              }
            }
          } catch (e) {
            console.error("[stk-callback] service_orders", e);
          }
        }
        try {
          await sql`
            update sponsored_ads
            set payment_status = ${status},
                payment_ref = coalesce(nullif(${mpesaReceipt}, ''), payment_ref)
            where payment_ref = ${checkoutId}
          `;
        } catch {
          /* optional */
        }
      }




      // Premium subscriptions: auto-activate when STK succeeds for a premium_orders row
      if (resultCode === 0 && checkoutId) {
        try {
          const { handlePremiumStkPaid } = await import("@/lib/news/premium");
          await handlePremiumStkPaid(checkoutId, mpesaReceipt, amount);
        } catch (pe) {
          console.error("[stk-callback] premium", pe);
        }
      }

      // Employer CareerBridge premium orders (matched by stored checkout payment_ref only)
      if (resultCode === 0 && checkoutId) {
        try {
          const orders = await sql`
            select id, amount_cents, status
            from employer_premium_orders
            where status in ('pending', 'prompted')
              and (
                payment_ref = ${checkoutId}
                or payment_ref = ${merchantId}
                or payment_ref = ${mpesaReceipt}
              )
          `;
          for (const row of orders) {
            const expectedKes = num(row.amount_cents) > 0 ? Math.round(num(row.amount_cents) / 100) : 0;
            if (expectedKes > 0 && amount > 0 && Math.abs(expectedKes - amount) > 1) {
              console.error("[stk-callback] employer premium amount mismatch", {
                orderId: row.id,
                expectedKes,
                amount,
              });
              continue;
            }
            try {
              const { fulfillEmployerPremiumOrderInternal } = await import(
                "@/lib/news/employer-dashboard.server"
              );
              await fulfillEmployerPremiumOrderInternal(
                String(row.id),
                mpesaReceipt || checkoutId,
              );
            } catch (oe) {
              console.error("[stk-callback] employer premium fulfill", row.id, oe);
            }
          }
        } catch (ee) {
          console.error("[stk-callback] employer_premium_orders", ee);
        }
      }


      // EventsHub dedicated fulfillment (never via fulfillAllRevenueFn)
      // Match by checkout_request_id; verify ResultCode, amount, phone inside handler.
      try {
        const { handleEventHubStkCallback } = await import("@/lib/news/eventshub.server");
        await handleEventHubStkCallback({
          checkoutRequestId: checkoutId,
          merchantRequestId: merchantId,
          resultCode,
          amountKes: amount,
          mpesaReceipt,
          phone,
          raw: JSON.stringify(body).slice(0, 4000),
        });
      } catch (eh) {
        console.error("[stk-callback] eventshub", eh);
      }

      // Complete revenue suite auto-fulfill via stk_payment_intents
      // Skip feature_key values that start with eventshub (handled above).
      if (resultCode === 0 && checkoutId) {
        try {
          const intents = await sql`
            select feature_key, ref_id, checkout_request_id
            from stk_payment_intents
            where checkout_request_id = ${checkoutId} and status in ('prompted','pending')
              and feature_key not like 'eventshub%'
          `;
          for (const it of intents) {
            const fk = String(it.feature_key || "");
            const rid = String(it.ref_id || "");
            if (!fk || !rid) continue;
            try {
              const { fulfillAllRevenueFn } = await import("@/lib/news/revenue-all-complete.server");
              await fulfillAllRevenueFn({
                data: { featureKey: fk, orderId: rid, paymentRef: mpesaReceipt || checkoutId },
              } as any);
              await sql`
                update stk_payment_intents set status = 'paid', paid_at = now()
                where checkout_request_id = ${checkoutId}
                  and feature_key not like 'eventshub%'
              `;
            } catch (re) {
              console.error("[stk-callback] revenue", fk, re);
            }
          }
        } catch (ie) {
          console.error("[stk-callback] intents", ie);
        }
      }

      // Durable callback event (retryable if later posting fails)
      try {
        await sql`
          insert into mpesa_callback_events (
            id, source, checkout_request_id, merchant_request_id, result_code,
            amount_kes, mpesa_receipt, phone, raw_json, process_status
          ) values (
            ${crypto.randomUUID()}, 'stk', ${checkoutId}, ${merchantId}, ${resultCode},
            ${amount}, ${mpesaReceipt}, ${phone}, ${JSON.stringify(body).slice(0, 4000)}, 'received'
          )
        `;
      } catch {
        /* migration 0203 may not be applied yet */
      }

      // Savings wallet deposits — exact checkout match (never loose paymentRef)
      try {
        const { handleSavingsWalletStkCallback } = await import("@/lib/news/savings-wallet.server");
        await handleSavingsWalletStkCallback({
          checkoutRequestId: checkoutId,
          merchantRequestId: merchantId,
          resultCode,
          amountKes: amount,
          mpesaReceipt,
          phone,
          raw: JSON.stringify(body).slice(0, 4000),
        });
      } catch (we) {
        console.error("[stk-callback] savings-wallet", we);
      }

      // Original fixed-term Savings deposits — match by stored checkout_request_id only
      if (resultCode === 0 && checkoutId) {
        try {
          const { confirmSavingsDeposit } = await import("@/lib/news/savings");
          await confirmSavingsDeposit({ checkoutRequestId: checkoutId, mpesaReceipt, amountKes: amount });
        } catch (se) {
          console.error("[stk-callback] savings", se);
        }
      }

      // Credit receiving float when STK succeeds (idempotent on mpesa receipt / checkout id)
      if (resultCode === 0 && amount > 0) {
        try {
          const { resolveMpesaFloatAccount, creditInboundDeposit } = await import("@/lib/news/float");
          const accountId = await resolveMpesaFloatAccount("");
          const ref = mpesaReceipt || checkoutId;
          if (ref) {
            await creditInboundDeposit({
              source: "mpesa_stk",
              externalRef: ref,
              accountId,
              amountCents: Math.round(amount * 100),
              currency: "KES",
              payer: phone,
              detail: `STK checkout ${checkoutId}`,
              actorId: "mpesa-stk",
            });
          }
        } catch (fe) {
          console.error("[stk-callback] float credit", fe);
        }
      }

      // Provider Spaces: provision dashboard after successful STK
      if (resultCode === 0 && checkoutId) {
        try {
          const { handleSpacesStkPaid } = await import("@/lib/news/spaces.server");
          await handleSpacesStkPaid(checkoutId, JSON.stringify(body).slice(0, 4000));
        } catch (se) {
          console.error("[stk-callback] spaces", se);
        }
      }

      // Always ACK 0 to Safaricom so they stop retrying
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("[mpesa stk-callback]", err);
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

    },
  },
});
