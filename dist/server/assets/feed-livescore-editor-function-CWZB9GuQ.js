import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/feed-livescore-editor-function.ts?tss-serverfn-split
var server = () => import("./feed-livescore-editor.server-BGHxr03j.js");
var socialCommentReplyFn_createServerFn_handler = createServerRpc({
	id: "e933f7e3262948b15b89e6c2cb55556931019225e51fb2bc1eea1ea04dac8f7a",
	name: "socialCommentReplyFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => socialCommentReplyFn.__executeServer(opts));
var socialCommentReplyFn = createServerFn({ method: "POST" }).validator((d) => d).handler(socialCommentReplyFn_createServerFn_handler, async ({ data }) => (await server()).socialCommentReplyFn({ data }));
var listSocialCommentsTreeFn_createServerFn_handler = createServerRpc({
	id: "e86ab60f97002f30bb4ee888e468911a0e6fa181d40189e0c76dc9cbff9e4dd4",
	name: "listSocialCommentsTreeFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => listSocialCommentsTreeFn.__executeServer(opts));
var listSocialCommentsTreeFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listSocialCommentsTreeFn_createServerFn_handler, async ({ data }) => (await server()).listSocialCommentsTreeFn({ data }));
var reactRoomMessageFn_createServerFn_handler = createServerRpc({
	id: "8d91bc08a4959a50192908f5bd543acaefa56a70caaecc676804d8bfce67a5d9",
	name: "reactRoomMessageFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => reactRoomMessageFn.__executeServer(opts));
var reactRoomMessageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(reactRoomMessageFn_createServerFn_handler, async ({ data }) => (await server()).reactRoomMessageFn({ data }));
var replyRoomMessageFn_createServerFn_handler = createServerRpc({
	id: "ae760a2953575f2fe775aa9d04e8005cc48da8143029c0499744efecc155eaab",
	name: "replyRoomMessageFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => replyRoomMessageFn.__executeServer(opts));
var replyRoomMessageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(replyRoomMessageFn_createServerFn_handler, async ({ data }) => (await server()).replyRoomMessageFn({ data }));
var pollLivescoresAndSettleFn_createServerFn_handler = createServerRpc({
	id: "bcdfb966133d613e651db0b9bbf9bdef28139bcfbc8e84d9e202cf963cc5970b",
	name: "pollLivescoresAndSettleFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => pollLivescoresAndSettleFn.__executeServer(opts));
var pollLivescoresAndSettleFn = createServerFn({ method: "POST" }).handler(pollLivescoresAndSettleFn_createServerFn_handler, async () => (await server()).pollLivescoresAndSettleFn());
var adminListEditableFilesFn_createServerFn_handler = createServerRpc({
	id: "dc5839f1f27a93ccffb04f4fada7dfa460643dee4ba6ec3ed3c555302f2b3d68",
	name: "adminListEditableFilesFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminListEditableFilesFn.__executeServer(opts));
var adminListEditableFilesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(adminListEditableFilesFn_createServerFn_handler, async ({ data }) => (await server()).adminListEditableFilesFn({ data }));
var adminReadCodeFileFn_createServerFn_handler = createServerRpc({
	id: "c5a6f84f8830b2c8e086afe6318641117259d9e364e98f5428832d4b560b11a7",
	name: "adminReadCodeFileFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminReadCodeFileFn.__executeServer(opts));
var adminReadCodeFileFn = createServerFn({ method: "GET" }).validator((d) => d).handler(adminReadCodeFileFn_createServerFn_handler, async ({ data }) => (await server()).adminReadCodeFileFn({ data }));
var adminSaveCodeFileFn_createServerFn_handler = createServerRpc({
	id: "eef953db41eb7bd3fae7598d58cb9e5ff3033b6e167e2e72fc000234f91bcead",
	name: "adminSaveCodeFileFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminSaveCodeFileFn.__executeServer(opts));
var adminSaveCodeFileFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveCodeFileFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveCodeFileFn({ data }));
var adminSaveCodeDraftFn_createServerFn_handler = createServerRpc({
	id: "c5adbf148eaeb14050d0191ab536ff121f04058a22a477d4bf8eb735983decef",
	name: "adminSaveCodeDraftFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminSaveCodeDraftFn.__executeServer(opts));
var adminSaveCodeDraftFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveCodeDraftFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveCodeDraftFn({ data }));
var adminListCodeDraftsFn_createServerFn_handler = createServerRpc({
	id: "28f398884582ac4fb89b03fc8c84b16f3d7337606f08e68b19da8232b0e858d4",
	name: "adminListCodeDraftsFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminListCodeDraftsFn.__executeServer(opts));
var adminListCodeDraftsFn = createServerFn({ method: "GET" }).handler(adminListCodeDraftsFn_createServerFn_handler, async () => (await server()).adminListCodeDraftsFn());
var adminLoadCodeDraftFn_createServerFn_handler = createServerRpc({
	id: "20c5ca959eadf0f19fd25862cc082b1d022c67db50dc4bab61d4de061ea6251d",
	name: "adminLoadCodeDraftFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminLoadCodeDraftFn.__executeServer(opts));
var adminLoadCodeDraftFn = createServerFn({ method: "GET" }).validator((d) => d).handler(adminLoadCodeDraftFn_createServerFn_handler, async ({ data }) => (await server()).adminLoadCodeDraftFn({ data }));
var adminApplyCodeDraftFn_createServerFn_handler = createServerRpc({
	id: "9b4cff36e78f334bcc2f43ffada6d4d0a6ccbf1f1f772e58d9823b8de0a8baff",
	name: "adminApplyCodeDraftFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminApplyCodeDraftFn.__executeServer(opts));
var adminApplyCodeDraftFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminApplyCodeDraftFn_createServerFn_handler, async ({ data }) => (await server()).adminApplyCodeDraftFn({ data }));
var adminDiscardCodeDraftFn_createServerFn_handler = createServerRpc({
	id: "34555976d30b7c05286a8942f07d36b8f2c896e124646c1d4148373cd8bd8aee",
	name: "adminDiscardCodeDraftFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminDiscardCodeDraftFn.__executeServer(opts));
var adminDiscardCodeDraftFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminDiscardCodeDraftFn_createServerFn_handler, async ({ data }) => (await server()).adminDiscardCodeDraftFn({ data }));
var adminListCodeBackupsFn_createServerFn_handler = createServerRpc({
	id: "39a14c3275f0f5152277a2a24eba37801b3d240a6780ee686de8818901d1825a",
	name: "adminListCodeBackupsFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminListCodeBackupsFn.__executeServer(opts));
var adminListCodeBackupsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(adminListCodeBackupsFn_createServerFn_handler, async ({ data }) => (await server()).adminListCodeBackupsFn({ data }));
var adminPreviewCodeBackupFn_createServerFn_handler = createServerRpc({
	id: "7bb60697f835545cf0ed2df889b04df848828e3e943c030987800c2c97b77c5e",
	name: "adminPreviewCodeBackupFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminPreviewCodeBackupFn.__executeServer(opts));
var adminPreviewCodeBackupFn = createServerFn({ method: "GET" }).validator((d) => d).handler(adminPreviewCodeBackupFn_createServerFn_handler, async ({ data }) => (await server()).adminPreviewCodeBackupFn({ data }));
var adminRestoreCodeBackupFn_createServerFn_handler = createServerRpc({
	id: "e9861511d3c657e73c4ab94eb178246c8b2af25cd2896f61b2e13134e9b5b404",
	name: "adminRestoreCodeBackupFn",
	filename: "src/lib/news/feed-livescore-editor-function.ts"
}, (opts) => adminRestoreCodeBackupFn.__executeServer(opts));
var adminRestoreCodeBackupFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminRestoreCodeBackupFn_createServerFn_handler, async ({ data }) => (await server()).adminRestoreCodeBackupFn({ data }));
//#endregion
export { adminApplyCodeDraftFn_createServerFn_handler, adminDiscardCodeDraftFn_createServerFn_handler, adminListCodeBackupsFn_createServerFn_handler, adminListCodeDraftsFn_createServerFn_handler, adminListEditableFilesFn_createServerFn_handler, adminLoadCodeDraftFn_createServerFn_handler, adminPreviewCodeBackupFn_createServerFn_handler, adminReadCodeFileFn_createServerFn_handler, adminRestoreCodeBackupFn_createServerFn_handler, adminSaveCodeDraftFn_createServerFn_handler, adminSaveCodeFileFn_createServerFn_handler, listSocialCommentsTreeFn_createServerFn_handler, pollLivescoresAndSettleFn_createServerFn_handler, reactRoomMessageFn_createServerFn_handler, replyRoomMessageFn_createServerFn_handler, socialCommentReplyFn_createServerFn_handler };

//# sourceMappingURL=feed-livescore-editor-function-CWZB9GuQ.js.map