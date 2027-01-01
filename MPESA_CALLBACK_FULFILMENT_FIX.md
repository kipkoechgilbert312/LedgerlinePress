# M-Pesa callback fulfilment fix

## Problem
A successful STK payment did not switch on most paid items (boosts, course purchases, and
other revenue features). The callback at `/api/mpesa/stk-callback` only completed a subset
of products, and the fulfilment helpers it called require a signed-in user. Safaricom's
callback has no user session, so those helpers threw and the payment intent stayed
`prompted`. Only predictions worked. Admin manual confirm worked only because an admin
was signed in.

## Fix
1. `src/lib/system-context.server.ts` (new): `runAsSystem` / `inSystemContext`, built on
   AsyncLocalStorage. Only code started inside `runAsSystem` sees the flag.
2. `src/lib/local-fn.server.ts`: inside the system context the sign-in guard is skipped.
   User requests are unaffected.
3. `src/lib/news/house-ads-stk.server.ts`: the full per-feature dispatcher moved out of
   `confirmStkPaidFn` into `fulfillStkIntentRecord(intent)`. It returns the list of failed
   steps. The admin confirm still calls it and now also returns `failures`.
4. `src/routes/api/mpesa/stk-callback.ts`: after a successful result, each open intent for
   the checkout is claimed in one statement (`fulfilling`), then fulfilled by the shared
   dispatcher inside the system context, then set to `paid`. A failed step sets
   `fulfil_failed` and writes a `mpesa_fulfil_failed` security event, so it can be
   reconciled from the desk. Premium, employer and EventsHub bookings are still completed by
   their own blocks, so they are not dispatched twice. The callback's secret check still runs
   first.
5. `src/lib/system-context.test.ts` (new), registered in `npm test`.

## Reconciling a failed intent
Open the intent and use the admin manual confirm. It re-runs fulfilment for any intent
whose status is not `paid`.

## Not covered here
- `author_verify` (the optional priority-review fee) has no order row to link the payment
  to. The popup passes a fixed reference, and nothing reads the `author_verify_boosts`
  status. This needs a product decision before it can be fulfilled.
