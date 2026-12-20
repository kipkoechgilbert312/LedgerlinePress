import { createServerFn } from "@tanstack/react-start";

const server = () => import("./user-admin.server");

export const searchUsersFn = createServerFn({ method: "GET" })
  .validator((data: { q: string; limit?: number }) => data)
  .handler(async ({ data }) =>
    (await server()).searchUsersFn({ data })
  );

export const adminGetUserDetailFn = createServerFn({ method: "GET" })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) =>
    (await server()).adminGetUserDetailFn({ data })
  );

export const adminListUsersByRoleFn = createServerFn({ method: "GET" })
  .validator((data: { audience?: string; limit?: number } = {}) => data)
  .handler(async ({ data }) =>
    (await server()).adminListUsersByRoleFn({ data })
  );

export const adminBanUserFn = createServerFn({ method: "POST" })
  .validator((data: { userId: string; banned: boolean; reason?: string }) => data)
  .handler(async ({ data }) =>
    (await server()).adminBanUserFn({ data })
  );

export const adminResendPasswordResetFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string; email?: string }) => data)
  .handler(async ({ data }) =>
    (await server()).adminResendPasswordResetFn({ data })
  );

export const adminSendMessageFn = createServerFn({ method: "POST" })
  .validator((data: {
    audience: string;
    targetUserId?: string;
    subject?: string;
    body: string;
    confirmAudience?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).adminSendMessageFn({ data })
  );

export const getSiteLocationFn = createServerFn({ method: "GET" })
  .handler(async () =>
    (await server()).getSiteLocationFn()
  );

export const adminSaveSiteLocationFn = createServerFn({ method: "POST" })
  .validator((data: {
    email?: string;
    phone?: string;
    address?: string;
    mapEmbedUrl?: string;
    lat?: string;
    lng?: string;
    hours?: string;
    publicUserSearchEnabled?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).adminSaveSiteLocationFn({ data })
  );
