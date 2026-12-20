import { createServerFn } from "@tanstack/react-start";

export const getPartnerTermsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./partner-direct.server");
    return m.getPartnerTermsFn();
  });

export const getBuyerCautionFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./partner-direct.server");
    return m.getBuyerCautionFn();
  });

export const submitPartnerAgreementFn = createServerFn({ method: "POST" })
  .validator((d: {
    activities: string[];
    statement?: string;
    termsVersion: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./partner-direct.server");
    return m.submitPartnerAgreementFn({ data });
  });

export const startPartnerDirectSubFn = createServerFn({ method: "POST" })
  .validator((d: { agreementId?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./partner-direct.server");
    return m.startPartnerDirectSubFn({ data });
  });

export const savePublicPayDetailsFn = createServerFn({ method: "POST" })
  .validator((d: {
    method: string;
    phone?: string;
    till?: string;
    paybill?: string;
    account?: string;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./partner-direct.server");
    return m.savePublicPayDetailsFn({ data });
  });

export const adminReviewPartnerAgreementFn = createServerFn({ method: "POST" })
  .validator((d: { agreementId: string; approve: boolean; note?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./partner-direct.server");
    return m.adminReviewPartnerAgreementFn({ data });
  });

export const listPendingPartnerAgreementsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./partner-direct.server");
    return m.listPendingPartnerAgreementsFn();
  });

export const adminPlatformWalletFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./partner-direct.server");
    return m.adminPlatformWalletFn();
  });

export const adminWithdrawPlatformFundsFn = createServerFn({ method: "POST" })
  .validator((d: {
    amountCents: number;
    destinationId?: string;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./partner-direct.server");
    return m.adminWithdrawPlatformFundsFn({ data });
  });
