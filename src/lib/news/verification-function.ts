import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const siteActionSettingsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./verification.server");
    return m.siteActionSettingsFn({ context });
  });

export const myVerificationStatusFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./verification.server");
    return m.myVerificationStatusFn({ context });
  });

export const submitVerificationRequestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    proofNote?: string;
    paymentMethod?: string;
    paymentRef?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./verification.server");
    return m.submitVerificationRequestFn({ data, context });
  });

export const markVerificationPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; method?: string; ref?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./verification.server");
    return m.markVerificationPaidFn({ data, context });
  });

export const setMyAvatarStyleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { style: "full" | "half" }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./verification.server");
    return m.setMyAvatarStyleFn({ data, context });
  });

export const adminReviewVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reject"; note?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./verification.server");
    return m.adminReviewVerificationFn({ data, context });
  });

export const adminListVerificationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./verification.server");
    return m.adminListVerificationFn({ context });
  });

export const adminSetSiteActionSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<{
    requireSignInForActions: boolean;
    verificationEnabled: boolean;
    verificationFeeCents: number;
    verificationRequiredForDashboard: boolean;
    verificationInstructionsMd: string;
    defaultAvatarStyle: string;
    allowImageUploads: boolean;
    allowImageUrls: boolean;
    heartbridgeAllowPostImages: boolean;
  }>) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./verification.server");
    return m.adminSetSiteActionSettingsFn({ data, context });
  });
