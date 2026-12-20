import { createServerFn } from "@tanstack/react-start";

export const listPressPackagesFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./press-wire.server")).listPressPackagesFn()) as any;

export const listPressReleasesFn = createServerFn({ method: "GET" })
  .validator((data: { q?: string; limit?: number } = {}) => data)
  .handler(async ({ data }) => (await import("./press-wire.server")).listPressReleasesFn({ data })) as any;

export const getPressReleaseFn = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => (await import("./press-wire.server")).getPressReleaseFn({ data })) as any;

export const submitPressReleaseFn = createServerFn({ method: "POST" })
  .validator((data: {
    packageId: string;
    companyName: string;
    contactEmail?: string;
    contactPhone?: string;
    title: string;
    summary?: string;
    body: string;
    mediaUrls?: string[];
    payMethod?: string;
    phone?: string;
  }) => data)
  .handler(async ({ data }) => (await import("./press-wire.server")).submitPressReleaseFn({ data })) as any;

export const confirmPressPaymentFn = createServerFn({ method: "POST" })
  .validator((data: { releaseId: string }) => data)
  .handler(async ({ data }) => (await import("./press-wire.server")).confirmPressPaymentFn({ data })) as any;

export const adminReviewPressReleaseFn = createServerFn({ method: "POST" })
  .validator((data: { releaseId: string; status: "published" | "rejected" }) => data)
  .handler(async ({ data }) => (await import("./press-wire.server")).adminReviewPressReleaseFn({ data })) as any;
