import { createServerFn } from "@tanstack/react-start";

const server = () => import("./feed-livescore-editor.server");

export const socialCommentReplyFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data }) => (await server()).socialCommentReplyFn({ data }));

export const listSocialCommentsTreeFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => (await server()).listSocialCommentsTreeFn({ data }));

export const reactRoomMessageFn = createServerFn({ method: "POST" })
  .validator((d: { messageId: string; reaction?: string }) => d)
  .handler(async ({ data }) => (await server()).reactRoomMessageFn({ data }));

export const replyRoomMessageFn = createServerFn({ method: "POST" })
  .validator((d: { roomKind: string; body: string; parentId: string }) => d)
  .handler(async ({ data }) => (await server()).replyRoomMessageFn({ data }));

export const pollLivescoresAndSettleFn = createServerFn({ method: "POST" })
  .handler(async () => (await server()).pollLivescoresAndSettleFn());

export const adminListEditableFilesFn = createServerFn({ method: "GET" })
  .validator((d: { dir?: string } = {}) => d)
  .handler(async ({ data }) => (await server()).adminListEditableFilesFn({ data }));

export const adminReadCodeFileFn = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => (await server()).adminReadCodeFileFn({ data }));

export const adminSaveCodeFileFn = createServerFn({ method: "POST" })
  .validator((d: { path: string; content: string; reason?: string; errorLogId?: string }) => d)
  .handler(async ({ data }) => (await server()).adminSaveCodeFileFn({ data }));

export const adminSaveCodeDraftFn = createServerFn({ method: "POST" })
  .validator((d: { path: string; content: string; reason?: string }) => d)
  .handler(async ({ data }) => (await server()).adminSaveCodeDraftFn({ data }));

export const adminListCodeDraftsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).adminListCodeDraftsFn());

export const adminLoadCodeDraftFn = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => (await server()).adminLoadCodeDraftFn({ data }));

export const adminApplyCodeDraftFn = createServerFn({ method: "POST" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => (await server()).adminApplyCodeDraftFn({ data }));

export const adminDiscardCodeDraftFn = createServerFn({ method: "POST" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => (await server()).adminDiscardCodeDraftFn({ data }));

export const adminListCodeBackupsFn = createServerFn({ method: "GET" })
  .validator((d: { path?: string; limit?: number }) => d)
  .handler(async ({ data }) => (await server()).adminListCodeBackupsFn({ data }));

export const adminPreviewCodeBackupFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => (await server()).adminPreviewCodeBackupFn({ data }));

export const adminRestoreCodeBackupFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; reason?: string }) => d)
  .handler(async ({ data }) => (await server()).adminRestoreCodeBackupFn({ data }));
