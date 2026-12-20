import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./savings-wallet.server");

export const getSavingsWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).getSavingsWalletFn({ context }));

export const initiateSavingsWalletDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      amountCents: number;
      method: string;
      phone?: string;
      destination?: "wallet" | "lock";
      productId?: string;
      accountId?: string;
      paymentRef?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).initiateSavingsWalletDepositFn({ data, context }),
  );

export const transferWalletToLockFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; productId?: string; accountId?: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).transferWalletToLockFn({ data, context }),
  );

export const requestSavingsWalletWithdrawFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; destination?: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).requestSavingsWalletWithdrawFn({ data, context }),
  );

export const adminListSavingsWalletDepositsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).adminListSavingsWalletDepositsFn({ context }));

export const adminListSavingsWalletWithdrawalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).adminListSavingsWalletWithdrawalsFn({ context }));

export const adminCreditSavingsWalletDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { depositId: string; adminNote?: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).adminCreditSavingsWalletDepositFn({ data, context }),
  );

export const adminVerifyWalletDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      depositId: string;
      providerRef?: string;
      note?: string;
      amountCents?: number;
      creditNow?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).adminVerifyWalletDepositFn({ data, context }),
  );

export const adminResolveWalletWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      withdrawalId: string;
      action: "approve" | "reject" | "mark_paid";
      note?: string;
      providerRef?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await server()).adminResolveWalletWithdrawalFn({ data, context }),
  );

export const submitWalletWithdrawalB2cFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { withdrawalId: string; resultUrl?: string; timeoutUrl?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).submitWalletWithdrawalB2c({
      withdrawalId: data.withdrawalId,
      adminUserId: userId,
      resultUrl: data.resultUrl,
      timeoutUrl: data.timeoutUrl,
    });
  });
