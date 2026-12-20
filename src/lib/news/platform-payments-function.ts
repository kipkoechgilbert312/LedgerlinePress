import { createServerFn } from "@tanstack/react-start";

export const getMyWalletFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./platform-payments.server");
    return m.getMyWalletFn();
  });

export const saveMyWithdrawDestinationFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./platform-payments.server");
    return m.saveMyWithdrawDestinationFn({ data });
  });

export const requestWalletWithdrawFn = createServerFn({ method: "POST" })
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data }) => {
    const m = await import("./platform-payments.server");
    return m.requestWalletWithdrawFn({ data });
  });

export const startWalletDepositFn = createServerFn({ method: "POST" })
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data }) => {
    const m = await import("./platform-payments.server");
    return m.startWalletDepositFn({ data });
  });
