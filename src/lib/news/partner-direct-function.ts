import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const getPartnerTermsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./partner-direct.server");
    return m.getPartnerTermsFn({ context });
  });

export const getBuyerCautionFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./partner-direct.server");
    return m.getBuyerCautionFn({ context });
  });

export const submitPartnerAgreementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    activities: string[];
    statement?: string;
    termsVersion: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./partner-direct.server");
    return m.submitPartnerAgreementFn({ data, context });
  });

export const startPartnerDirectSubFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { agreementId?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./partner-direct.server");
    return m.startPartnerDirectSubFn({ data, context });
  });

export const savePublicPayDetailsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    method: string;
    phone?: string;
    till?: string;
    paybill?: string;
    account?: string;
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./partner-direct.server");
    return m.savePublicPayDetailsFn({ data, context });
  });

export const adminReviewPartnerAgreementFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { agreementId: string; approve: boolean; note?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./partner-direct.server");
    return m.adminReviewPartnerAgreementFn({ data, context });
  });

export const listPendingPartnerAgreementsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./partner-direct.server");
    return m.listPendingPartnerAgreementsFn({ context });
  });

export const adminPlatformWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./partner-direct.server");
    return m.adminPlatformWalletFn({ context });
  });

export const adminWithdrawPlatformFundsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    amountCents: number;
    destinationId?: string;
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./partner-direct.server");
    return m.adminWithdrawPlatformFundsFn({ data, context });
  });
