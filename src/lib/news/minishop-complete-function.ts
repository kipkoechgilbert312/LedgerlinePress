import { createServerFn } from "@tanstack/react-start";

const server = () => import("./minishop-complete.server");

export const buyerAcknowledgeFn = createServerFn({ method: "POST" })
  .validator((data: { token: string }) => data)
  .handler(async ({ data }) =>
    (await server()).buyerAcknowledgeFn({ data })
  );

export const sellerMiniShopDashboardFn = createServerFn({ method: "GET" })
  .handler(async () =>
    (await server()).sellerMiniShopDashboardFn()
  );

export const getMiniShopTermsFn = createServerFn({ method: "GET" })
  .handler(async () =>
    (await server()).getMiniShopTermsFn()
  );

export const sellerSaveProductFn = createServerFn({ method: "POST" })
  .validator((data: {
    id?: string;
    title: string;
    description?: string;
    priceCents: number;
    discountPercent?: number;
    imagesJson?: string;
    categoryId?: string;
    deliveryMode?: string;
    deliveryFeeCents?: number;
    deliveryNote?: string;
    stock?: number;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).sellerSaveProductFn({ data })
  );

export const submitSellerVerificationFn = createServerFn({ method: "POST" })
  .validator((data: {
    fullName: string;
    businessName: string;
    kraPin?: string;
    businessRegNo?: string;
    businessLocation?: string;
    phone?: string;
    email?: string;
    idFrontUrl?: string;
    idBackUrl?: string;
    proofNote?: string;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).submitSellerVerificationFn({ data })
  );

export const saveSellerPayoutFn = createServerFn({ method: "POST" })
  .validator((data: {
    method: string;
    phone?: string;
    till?: string;
    paybill?: string;
    account?: string;
    shopName?: string;
    shopBio?: string;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).saveSellerPayoutFn({ data })
  );

export const sellerSetTrackingFn = createServerFn({ method: "POST" })
  .validator((data: {
    orderId: string;
    courierName?: string;
    courierPhone?: string;
    driverName?: string;
    driverPhone?: string;
    vehicleReg?: string;
    trackingNumber?: string;
    note?: string;
    markInTransit?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).sellerSetTrackingFn({ data })
  );
