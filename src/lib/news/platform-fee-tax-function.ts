import { createServerFn } from "@tanstack/react-start";

export const adminGetFeeTaxPolicyFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminGetFeeTaxPolicyFn();
  });

export const adminSetFeeTaxPolicyFn = createServerFn({ method: "POST" })
  .validator((data: {
    platformFeeEnabled?: boolean;
    giftFeeBps?: number;
    earningsFeeBps?: number;
    feeLabel?: string;
    taxEnabled?: boolean;
    taxBps?: number;
    taxLabel?: string;
    taxOnGiftsEnabled?: boolean;
    taxOnGiftsBps?: number;
    depositFeeEnabled?: boolean;
    depositFeeBps?: number;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminSetFeeTaxPolicyFn({ data });
  });

export const adminPlatformRevenueSummaryFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminPlatformRevenueSummaryFn();
  });

export const adminListPlatformDestinationsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminListPlatformDestinationsFn();
  });

export const adminSavePlatformDestinationFn = createServerFn({ method: "POST" })
  .validator((data: {
    id?: string;
    kind: string;
    label?: string;
    identifier: string;
    accountName?: string;
    bankName?: string;
    extra?: string;
    isDefault?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminSavePlatformDestinationFn({ data });
  });

export const adminSetPlatformDepositSettingsFn = createServerFn({ method: "POST" })
  .validator((data: { autoDeposit?: boolean; revenueAccountId?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminSetPlatformDepositSettingsFn({ data });
  });

export const adminWithdrawPlatformRevenueFn = createServerFn({ method: "POST" })
  .validator((data: {
    amountCents: number;
    destinationId?: string;
    kind?: string;
    identifier?: string;
    label?: string;
    note?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminWithdrawPlatformRevenueFn({ data });
  });

export const adminListPlatformWithdrawalsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./platform-fee-tax.server");
    return mod.adminListPlatformWithdrawalsFn();
  });
