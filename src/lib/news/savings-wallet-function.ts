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

export const adminCreditSavingsWalletDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { depositId: string; adminNote?: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).adminCreditSavingsWalletDepositFn({ data, context }),
  );
