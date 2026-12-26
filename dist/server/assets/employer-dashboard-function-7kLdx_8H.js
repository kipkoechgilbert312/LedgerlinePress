import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/employer-dashboard-function.ts
var employer_dashboard_function_exports = /* @__PURE__ */ __exportAll({
	adminApproveEmployerFn: () => adminApproveEmployerFn,
	adminCreateEmployerAccountFn: () => adminCreateEmployerAccountFn,
	adminCreateEmployerInviteFn: () => adminCreateEmployerInviteFn,
	adminDeleteEmployerFn: () => adminDeleteEmployerFn,
	adminListEmployersWithPaymentsFn: () => adminListEmployersWithPaymentsFn,
	adminUpdateEmployerFn: () => adminUpdateEmployerFn,
	employerListApplicantsFn: () => employerListApplicantsFn,
	employerListJobsFn: () => employerListJobsFn,
	employerListScreeningFlagsFn: () => employerListScreeningFlagsFn,
	employerSaveCareerPostFn: () => employerSaveCareerPostFn,
	employerSaveScreeningFn: () => employerSaveScreeningFn,
	employerSetApplicantStatusFn: () => employerSetApplicantStatusFn,
	getEmployerProfileFn: () => getEmployerProfileFn,
	listScreeningQuestionsFn: () => listScreeningQuestionsFn,
	saveEmployerProfileFn: () => saveEmployerProfileFn,
	startEmployerPremiumOrderFn: () => startEmployerPremiumOrderFn,
	submitScreeningAnswerFn: () => submitScreeningAnswerFn
});
var getEmployerProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d57c5dc5fb298c82d1956868eb957ca093a0afe4611c0c216d5f065590f8bb1e"));
var saveEmployerProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4e543b994d087e46b5b58f0e0df596a05d0858177d2e76c293ade43e351b789f"));
var employerListJobsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1a0cc9556d1d048c79bd638884d94a2b359aa2d6cc3bd0171455e06eee95f34f"));
var employerListApplicantsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("bbe36fb824d18bec4f4a249efe8b4c4af741c9668cb8a04f7ca66bde92c82ec6"));
var employerSetApplicantStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f377159fcd9f0ad21caa660424bf8f57eff6f70f0682b4844ada001bcd7be449"));
var employerSaveScreeningFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3c3c5a67557c107a1ba3deb98d013e8020153284fd58c00d1a4ba1b18425f0a0"));
var employerListScreeningFlagsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("7960ce1fd223e0c3ce97315bb27f75470758100887937a50d1d92451fe3d1d58"));
var employerSaveCareerPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fe96ae551e8eaa6f15bff4bacac8da23758cf89bd905e9f9003d635465b14f33"));
var startEmployerPremiumOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("aeb28086faef391c76ddf677626ecb1c7484ed4d4e12db072e04d381e816a1e1"));
createServerFn({ method: "GET" }).handler(createSsrRpc("e68f569f96a35f3a6738224c1f1b988e71748be4c6385cf1053310db190f069d"));
var adminApproveEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4fc3767349941baee12ec59683a06e4276237b66e51dbc03b4ffd2b3952e8c78"));
var adminCreateEmployerInviteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("18fd90d0331950b29ee7217ad4ee6ca4e5bcf02b6f1289874e8fdf74a40e3446"));
var adminListEmployersWithPaymentsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6d4d5841b540dd976c2727d5b108252dc7402203ffd3a52a8da3067f9e2bf0a3"));
var listScreeningQuestionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("10c36a2479ef1cdc98ec1fb304bac5448696fe8fb0aec4243ea4dd29d4da386b"));
var submitScreeningAnswerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("61c1cdbc0cda0b4e3e6e99c08ae0afa40c04a79c50330abfccef511ff232bdd2"));
var adminCreateEmployerAccountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("179a8b59655d4eb9c75b59b8dd05ab088adac6876086fe722a6fc411686393f0"));
var adminUpdateEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e7859aa3939d2ee3c5354e24c3f0b883e622cd667a7a4b878ada51b82e0bde7f"));
var adminDeleteEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d662f18546f18b1f2cf43a6b6776c95f91580812a3b87ac25fb4b1b72a03d1b5"));
//#endregion
export { startEmployerPremiumOrderFn as _, adminListEmployersWithPaymentsFn as a, employerListJobsFn as c, employerSaveScreeningFn as d, employerSetApplicantStatusFn as f, saveEmployerProfileFn as g, listScreeningQuestionsFn as h, adminDeleteEmployerFn as i, employerListScreeningFlagsFn as l, getEmployerProfileFn as m, adminCreateEmployerAccountFn as n, adminUpdateEmployerFn as o, employer_dashboard_function_exports as p, adminCreateEmployerInviteFn as r, employerListApplicantsFn as s, adminApproveEmployerFn as t, employerSaveCareerPostFn as u, submitScreeningAnswerFn as v };

//# sourceMappingURL=employer-dashboard-function-7kLdx_8H.js.map