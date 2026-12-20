import { createServerFn } from "@tanstack/react-start";

const server = () => import("./live-multiguest.server");

export const setMultiguestSettingsFn = createServerFn({ method: "POST" })
  .validator((d: {
    postId: string;
    enabled?: boolean;
    policy?: "off" | "everyone" | "followers";
    maxGuests?: number;
    layout?: "grid" | "panel";
  }) => d)
  .handler(async ({ data }) =>
    (await server()).setMultiguestSettingsFn({ data }),
  );

export const requestMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; mode?: "video" | "audio" }) => d)
  .handler(async ({ data }) =>
    (await server()).requestMultiguestFn({ data }),
  );

export const acceptMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).acceptMultiguestFn({ data }),
  );

export const inviteMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).inviteMultiguestFn({ data }),
  );

export const acceptInviteMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).acceptInviteMultiguestFn({ data }),
  );

export const declineMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; targetUserId?: string }) => d)
  .handler(async ({ data }) =>
    (await server()).declineMultiguestFn({ data }),
  );

export const kickMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).kickMultiguestFn({ data }),
  );

export const leaveMultiguestFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).leaveMultiguestFn({ data }),
  );

export const listMultiguestFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) =>
    (await server()).listMultiguestFn({ data }),
  );
