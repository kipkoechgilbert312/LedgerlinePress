import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const startLiveSessionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; title?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.startLiveSessionFn({ data, context } as any);
  });

export const endLiveSessionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.endLiveSessionFn({ data, context } as any);
  });

export const joinLiveAsViewerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.joinLiveAsViewerFn({ data, context } as any);
  });

export const listLiveViewersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.listLiveViewersFn({ data, context } as any);
  });

export const postLiveSignalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; toId?: string; kind: string; payload: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.postLiveSignalFn({ data, context } as any);
  });

export const pollLiveSignalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; afterId?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./webrtc-live.server");
    return mod.pollLiveSignalsFn({ data, context } as any);
  });

export const getLiveSessionFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./webrtc-live.server");
    return mod.getLiveSessionFn({ data } as any);
  });

export const iceServersFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./webrtc-live.server");
    return mod.iceServersFn();
  });
