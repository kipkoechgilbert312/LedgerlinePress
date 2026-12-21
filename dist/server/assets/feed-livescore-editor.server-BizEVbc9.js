import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/feed-livescore-editor.server.ts
/**
* Nested feed replies, room reactions, livescore auto-settle, admin code editor (restricted).
*/
var socialCommentReplyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e238ed710610c89d84557729bff9a301b0724ba5513f861ac24d83c902c90153"));
var listSocialCommentsTreeFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("61dfc18e01046db53f94cfbee81a58da39d588b4b68759d2336ce2b9893c8839"));
var reactRoomMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bdd7f34bec9b8b1dd527e5ada67bde5fbb681e0b36199341b47c4e39aa132d02"));
var replyRoomMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9a506552d6e9139abeb973739cf2946bbf27a1883b7478d92887001b2e98a798"));
var pollLivescoresAndSettleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("efbb1cb42bc05cc14b95355bb9337f7e7a4be290c750e02972063af5f0a133be"));
var adminListEditableFilesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("bbcc34f4b8447d975d70e46774c29ed094873db2204895a45d4567a7ed9f59c7"));
var adminReadCodeFileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("514b08bed032dc6101e603090f6860e3132991839116bd38dbbf13fd3afd06d3"));
var adminSaveCodeFileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0b02136a8a07eea7f12427534028993bb90d5917dce486085dca60d1aed3e323"));
/** Save a draft that does NOT write to live website files until Apply is used */
var adminSaveCodeDraftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7b56363a49ed6541453d568e0d2a20787293e79b4c10f2c716c7afc4fc880e6b"));
var adminListCodeDraftsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e8d4ac57173086b569aa693d6c473d19d2c4e3099c108f6650e30bb20588a41a"));
var adminLoadCodeDraftFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a06fb34fad4f9543fe8112cf27ba64d5178bb6db69a47fd91822e6b1dcebc8b0"));
var adminApplyCodeDraftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("65ca34faf04fc4b7f250503355cc78af1c74242649d7bc07dba18e8aac0eba3e"));
var adminDiscardCodeDraftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("69f92904b6bef75270dfeebd9c3debe56c0671634c8de707318d5dee749762b3"));
var adminListCodeBackupsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("101cfdfdb1c92e73d5886792d6dbe3bb0b9be2b123d2c9d36862757bffa37645"));
var adminPreviewCodeBackupFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("647ca78b424e19d6b6adfdf1272885635569306a3d193eaf6fa218bf59cf3307"));
/** Restore a previous version of a file from backup. Takes a new backup of current file first. */
var adminRestoreCodeBackupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b1c18d04f2c86e3f947363f995ab442b979164db4cdbdad250d4e1f448f6776e"));
//#endregion
export { adminApplyCodeDraftFn, adminDiscardCodeDraftFn, adminListCodeBackupsFn, adminListCodeDraftsFn, adminListEditableFilesFn, adminLoadCodeDraftFn, adminPreviewCodeBackupFn, adminReadCodeFileFn, adminRestoreCodeBackupFn, adminSaveCodeDraftFn, adminSaveCodeFileFn, listSocialCommentsTreeFn, pollLivescoresAndSettleFn, reactRoomMessageFn, replyRoomMessageFn, socialCommentReplyFn };

//# sourceMappingURL=feed-livescore-editor.server-BizEVbc9.js.map