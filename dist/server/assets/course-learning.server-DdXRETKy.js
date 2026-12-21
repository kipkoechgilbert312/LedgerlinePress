import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/course-learning.server.ts
/**
* Course learning: notes, timed exams, certificates.
*/
var getCourseLearningFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("94c0083e5187f8d591e6599e694889b6c6e4bb8eb23b541b9e62e4f9f68aea1e"));
/** Unauthenticated course shell (for CTA before login) */
var getCourseLearningPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("a359d5b48edf12948f9256259cf51dce5e64a5a73af3c261f69c175ec70b9add"));
var getCourseNoteFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4089e2aaa25d321b1cc667cfe719374422dfd68d7346b4e2a577be4e5a8f6932"));
var markNoteCompleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4cea217c5be90fa9d791072d7ad8edb5abca873f8064760e9bbcf80192605226"));
var startExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fc7ffa5a42fd95f1debefcd13f6e25cbf49ea62c28c3f5b07a0c815a27e01a2f"));
var submitExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("086fce95c6654a19a546b19bed6536541e85bcd81061826522d4e3595878730f"));
var issueCertificateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b5b5363facac71dd619cebebf861d8cff554dd5e8ccc6a215e21dc93bfb8a284"));
var getCertificateFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("ed651f8270390805dce0bd578adb6cbf27a973f72c0b797b0cb5b14db944a374"));
var markCoursePaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a8f9116ea091d1e006f0beacaa30c64e9cb277459af2944c84c63af43b9531f5"));
var getExamAttemptFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b4c6274a62e4cbc817a58e79930ee225cc998fa8c329a938a4ad76ea6c1d471d"));
var adminSaveCourseNoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("aeec6a4af2c2d577c3c8f46d72c1f8ca5b750d2636d08f40aa397544aa63b1b8"));
var adminSaveExamFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bd1d627b9d4c28f1af3cc96fb1d9378ed78156fa30bea4c569e69ecfbd8bcef0"));
var adminSaveExamQuestionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("841fcbaae49ab28570e73381f0bef33213edb32ff6578373a7a7d55428ffa26c"));
/** Generate a simple exam from note titles (system-set exam) */
var adminGenerateExamFromNotesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("25dcd3ee86c803d8e03bdd7686fe0b7d52535b8c78f4100027cf71f556f6aaa2"));
var adminUpdateCourseLearningSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c869e43636c1f5acc3c57ca629aaaf581ddd7be26af06d495d673a26b84b7b48"));
var adminSaveCertificateBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("510244eb28344dab2c86808977e48bc0701f69733f113309ead9e0383fde46b2"));
var listMyNotificationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("65ec8b527a2fadb72c68615777a396f8b2e7fa3cf7ef7af6fb97ed313ba1ede1"));
var markNotificationReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8bcd3ec4d1d76b7f6e797a1866358f3557bafac62476e8402364e1967e6fae5f"));
/** Examiner marks a pending attempt */
var examinerMarkAttemptFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("891f5d56b718f46111d6179fc42addcc3f68f4d49fc33ee717ffe9f14f697a9b"));
var listPendingExamReviewsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4935106e9361e434b3826a73cbe3b31d6424987c013cc71254bd4562a4f51488"));
//#endregion
export { adminGenerateExamFromNotesFn, adminSaveCertificateBrandingFn, adminSaveCourseNoteFn, adminSaveExamFn, adminSaveExamQuestionFn, adminUpdateCourseLearningSettingsFn, examinerMarkAttemptFn, getCertificateFn, getCourseLearningFn, getCourseLearningPublicFn, getCourseNoteFn, getExamAttemptFn, issueCertificateFn, listMyNotificationsFn, listPendingExamReviewsFn, markCoursePaidFn, markNoteCompleteFn, markNotificationReadFn, startExamFn, submitExamFn };

//# sourceMappingURL=course-learning.server-DdXRETKy.js.map