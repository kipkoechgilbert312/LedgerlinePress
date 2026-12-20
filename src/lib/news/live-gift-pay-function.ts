import { createServerFn } from "@tanstack/react-start";

export const listLiveGiftsCatalogRichFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./live-gift-pay.server");
    return mod.listLiveGiftsCatalogRichFn();
  });

export const startLiveGiftCheckoutFn = createServerFn({ method: "POST" })
  .validator((data: {
    postId: string;
    giftId: string;
    toUserId?: string;
    quantity?: number;
    payMethod?: "points" | "wallet" | "mpesa" | "paypal" | "other";
    phone?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-gift-pay.server");
    return mod.startLiveGiftCheckoutFn({ data });
  });

export const confirmLiveGiftOrderFn = createServerFn({ method: "POST" })
  .validator((data: { orderId: string; paymentRef?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-gift-pay.server");
    return mod.confirmLiveGiftOrderFn({ data });
  });

export const getLiveGiftOrderStatusFn = createServerFn({ method: "GET" })
  .validator((data: { orderId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-gift-pay.server");
    return mod.getLiveGiftOrderStatusFn({ data });
  });
