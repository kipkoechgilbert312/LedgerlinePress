import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const withdrawalPolicyFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./manual-payments.server");
    return m.withdrawalPolicyFn({ context });
  });

export const listManualPaymentMethodsFn = createServerFn({ method: "GET" })
  .validator((d: { enabledOnly?: boolean }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./manual-payments.server");
    return m.listManualPaymentMethodsFn({ data, context });
  });

export const submitManualPaymentProofFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    featureKey: string;
    refId?: string;
    methodId?: string;
    methodCode?: string;
    amountCents: number;
    transactionCode: string;
    proofUrl?: string;
    proofMime?: string;
    proofBytes?: number;
    fileName?: string;
    payerNote?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./manual-payments.server");
    return m.submitManualPaymentProofFn({ data, context });
  });

export const adminSaveManualPaymentMethodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    code: string;
    label: string;
    logoUrl?: string;
    instructions?: string;
    accountLabel?: string;
    accountValue?: string;
    accountLabel2?: string;
    accountValue2?: string;
    enabled?: boolean;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./manual-payments.server");
    return m.adminSaveManualPaymentMethodFn({ data, context });
  });

export const adminSetWithdrawalPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<{
    minWithdrawalCents: number;
    exemptPages: string;
    manualPaymentMode: boolean;
    manualPaymentOnly: boolean;
  }>) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./manual-payments.server");
    return m.adminSetWithdrawalPolicyFn({ data, context });
  });

export const adminReviewManualProofFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reject"; note?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./manual-payments.server");
    return m.adminReviewManualProofFn({ data, context });
  });
