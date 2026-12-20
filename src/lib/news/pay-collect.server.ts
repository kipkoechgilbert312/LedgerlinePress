/**
 * Sitewide payment collection: always LedgerlinePress accounts unless the account is labelled a LedgerlinePress partner.
 * Import this from tips, gifts, jobs, classifieds, courses, self-serve, etc.
 */
import { createServerFn } from "@tanstack/react-start";
import {
  getCollectAccountsForCheckout,
  canShowDirectReceive,
  getPaymentPolicy,
  creditWallet,
} from "./platform-payments.server";

export { getCollectAccountsForCheckout, canShowDirectReceive, getPaymentPolicy, creditWallet };

/** Any feature that needs "where does the customer pay?" must call this — never raw profile payment_phone of another user. */
export const getSitewidePayInstructionsFn = createServerFn({ method: "GET" })
  .validator((d?: { payeeUserId?: string; featureKey?: string }) => d || {})
  .handler(async ({ data }) => {
    const result = await getCollectAccountsForCheckout(data.payeeUserId);
    return {
      ...result,
      featureKey: data.featureKey || "any",
      brand: "LedgerlinePress",
      authorNote:
        result.mode === "platform"
          ? "Pay LedgerlinePress. The recipient is paid from their wallet after withdrawal — they do not publish personal payment numbers on this site."
          : "This account is labelled as a LedgerlinePress partner.",
    };
  });

/** Strip public exposure of another user's payment fields */
export async function redactPaymentProfileForViewer(
  profileUserId: string,
  viewerIsAdmin: boolean,
): Promise<Record<string, string>> {
  if (viewerIsAdmin) {
    return { _adminOnly: "true" };
  }
  if (await canShowDirectReceive(profileUserId)) {
    return { directReceiveAuthorized: "true" };
  }
  return {
    payment_phone: "",
    payment_details: "",
    payment_bank_account: "",
    market_pay_phone: "",
    market_pay_till: "",
    note: "Payment details are managed by LedgerlinePress. Use platform checkout.",
  };
}
