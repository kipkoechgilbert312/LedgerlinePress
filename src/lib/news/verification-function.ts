import { createServerFn } from "@tanstack/react-start";

export const siteActionSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./verification.server");
    return m.siteActionSettingsFn();
  });

export const myVerificationStatusFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./verification.server");
    return m.myVerificationStatusFn();
  });

export const submitVerificationRequestFn = createServerFn({ method: "POST" })
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    proofNote?: string;
    paymentMethod?: string;
    paymentRef?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./verification.server");
    return m.submitVerificationRequestFn({ data });
  });

export const markVerificationPaidFn = createServerFn({ method: "POST" })
  .validator((d: { requestId: string; method?: string; ref?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./verification.server");
    return m.markVerificationPaidFn({ data });
  });

export const setMyAvatarStyleFn = createServerFn({ method: "POST" })
  .validator((d: { style: "full" | "half" }) => d)
  .handler(async ({ data }) => {
    const m = await import("./verification.server");
    return m.setMyAvatarStyleFn({ data });
  });

export const adminReviewVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; action: "approve" | "reject"; note?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./verification.server");
    return m.adminReviewVerificationFn({ data });
  });

export const adminListVerificationFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./verification.server");
    return m.adminListVerificationFn();
  });

export const adminSetSiteActionSettingsFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./verification.server");
    return m.adminSetSiteActionSettingsFn({ data });
  });
