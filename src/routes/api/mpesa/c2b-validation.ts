/**
 * M-Pesa C2B Validation — Safaricom asks whether to accept an inbound Paybill/Till payment.
 * Always accept (ResultCode 0) unless you need to reject unknown account refs.
 * Register this URL via Daraja C2B RegisterURL.
 */
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/mpesa/c2b-validation")({
  server: {
    handlers: {
  POST: async () => {
    // Accept all; tighten later if admin wants BillRefNumber whitelist
    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  },

    },
  },
});
