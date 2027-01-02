import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const getMyWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./platform-payments.server");
    return m.getMyWalletFn({ context });
  });

export const saveMyWithdrawDestinationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    method: string;
    phone?: string;
    till?: string;
    paybill?: string;
    account?: string;
    airtelPhone?: string;
    bankName?: string;
    bankAccount?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./platform-payments.server");
    return m.saveMyWithdrawDestinationFn({ data, context });
  });

export const requestWalletWithdrawFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./platform-payments.server");
    return m.requestWalletWithdrawFn({ data, context });
  });

export const startWalletDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./platform-payments.server");
    return m.startWalletDepositFn({ data, context });
  });

export const getPaymentPolicyFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./platform-payments.server");
    return m.getPaymentPolicyFn({ context });
  });

export const adminSavePaymentPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./platform-payments.server");
    return m.adminSavePaymentPolicyFn({ data, context });
  });

export const adminSaveReceiveAccountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./platform-payments.server");
    return m.adminSaveReceiveAccountFn({ data, context });
  });
