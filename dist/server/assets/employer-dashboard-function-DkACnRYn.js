import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/employer-dashboard-function.ts?tss-serverfn-split
var server = () => import("./employer-dashboard.server-zDqKm_TG.js");
var getEmployerProfileFn_createServerFn_handler = createServerRpc({
	id: "d57c5dc5fb298c82d1956868eb957ca093a0afe4611c0c216d5f065590f8bb1e",
	name: "getEmployerProfileFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => getEmployerProfileFn.__executeServer(opts));
var getEmployerProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getEmployerProfileFn_createServerFn_handler, async ({ context }) => {
	return (await server()).getEmployerProfileFn({ context });
});
var saveEmployerProfileFn_createServerFn_handler = createServerRpc({
	id: "4e543b994d087e46b5b58f0e0df596a05d0858177d2e76c293ade43e351b789f",
	name: "saveEmployerProfileFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => saveEmployerProfileFn.__executeServer(opts));
var saveEmployerProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveEmployerProfileFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).saveEmployerProfileFn({
		data,
		context
	});
});
var employerListJobsFn_createServerFn_handler = createServerRpc({
	id: "1a0cc9556d1d048c79bd638884d94a2b359aa2d6cc3bd0171455e06eee95f34f",
	name: "employerListJobsFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerListJobsFn.__executeServer(opts));
var employerListJobsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(employerListJobsFn_createServerFn_handler, async ({ context }) => {
	return (await server()).employerListJobsFn({ context });
});
var employerListApplicantsFn_createServerFn_handler = createServerRpc({
	id: "bbe36fb824d18bec4f4a249efe8b4c4af741c9668cb8a04f7ca66bde92c82ec6",
	name: "employerListApplicantsFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerListApplicantsFn.__executeServer(opts));
var employerListApplicantsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(employerListApplicantsFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).employerListApplicantsFn({
		data,
		context
	});
});
var employerSetApplicantStatusFn_createServerFn_handler = createServerRpc({
	id: "f377159fcd9f0ad21caa660424bf8f57eff6f70f0682b4844ada001bcd7be449",
	name: "employerSetApplicantStatusFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerSetApplicantStatusFn.__executeServer(opts));
var employerSetApplicantStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(employerSetApplicantStatusFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).employerSetApplicantStatusFn({
		data,
		context
	});
});
var employerSaveScreeningFn_createServerFn_handler = createServerRpc({
	id: "3c3c5a67557c107a1ba3deb98d013e8020153284fd58c00d1a4ba1b18425f0a0",
	name: "employerSaveScreeningFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerSaveScreeningFn.__executeServer(opts));
var employerSaveScreeningFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(employerSaveScreeningFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).employerSaveScreeningFn({
		data,
		context
	});
});
var employerListScreeningFlagsFn_createServerFn_handler = createServerRpc({
	id: "7960ce1fd223e0c3ce97315bb27f75470758100887937a50d1d92451fe3d1d58",
	name: "employerListScreeningFlagsFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerListScreeningFlagsFn.__executeServer(opts));
var employerListScreeningFlagsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(employerListScreeningFlagsFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).employerListScreeningFlagsFn({
		data,
		context
	});
});
var employerSaveCareerPostFn_createServerFn_handler = createServerRpc({
	id: "fe96ae551e8eaa6f15bff4bacac8da23758cf89bd905e9f9003d635465b14f33",
	name: "employerSaveCareerPostFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => employerSaveCareerPostFn.__executeServer(opts));
var employerSaveCareerPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(employerSaveCareerPostFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).employerSaveCareerPostFn({
		data,
		context
	});
});
var startEmployerPremiumOrderFn_createServerFn_handler = createServerRpc({
	id: "aeb28086faef391c76ddf677626ecb1c7484ed4d4e12db072e04d381e816a1e1",
	name: "startEmployerPremiumOrderFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => startEmployerPremiumOrderFn.__executeServer(opts));
var startEmployerPremiumOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startEmployerPremiumOrderFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).startEmployerPremiumOrderFn({
		data,
		context
	});
});
var listHomepageEmployerContentFn_createServerFn_handler = createServerRpc({
	id: "e68f569f96a35f3a6738224c1f1b988e71748be4c6385cf1053310db190f069d",
	name: "listHomepageEmployerContentFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => listHomepageEmployerContentFn.__executeServer(opts));
var listHomepageEmployerContentFn = createServerFn({ method: "GET" }).handler(listHomepageEmployerContentFn_createServerFn_handler, async () => {
	return (await server()).listHomepageEmployerContentFn();
});
var adminApproveEmployerFn_createServerFn_handler = createServerRpc({
	id: "4fc3767349941baee12ec59683a06e4276237b66e51dbc03b4ffd2b3952e8c78",
	name: "adminApproveEmployerFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminApproveEmployerFn.__executeServer(opts));
var adminApproveEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminApproveEmployerFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).adminApproveEmployerFn({
		data,
		context
	});
});
var adminCreateEmployerInviteFn_createServerFn_handler = createServerRpc({
	id: "18fd90d0331950b29ee7217ad4ee6ca4e5bcf02b6f1289874e8fdf74a40e3446",
	name: "adminCreateEmployerInviteFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminCreateEmployerInviteFn.__executeServer(opts));
var adminCreateEmployerInviteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminCreateEmployerInviteFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).adminCreateEmployerInviteFn({
		data,
		context
	});
});
var adminListEmployersWithPaymentsFn_createServerFn_handler = createServerRpc({
	id: "6d4d5841b540dd976c2727d5b108252dc7402203ffd3a52a8da3067f9e2bf0a3",
	name: "adminListEmployersWithPaymentsFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminListEmployersWithPaymentsFn.__executeServer(opts));
var adminListEmployersWithPaymentsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListEmployersWithPaymentsFn_createServerFn_handler, async ({ context }) => {
	const mod = await server();
	const actorId = context?.userId || context?.user?.id || context?.session?.userId || null;
	return mod.adminListEmployersWithPayments(actorId);
});
var listScreeningQuestionsFn_createServerFn_handler = createServerRpc({
	id: "10c36a2479ef1cdc98ec1fb304bac5448696fe8fb0aec4243ea4dd29d4da386b",
	name: "listScreeningQuestionsFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => listScreeningQuestionsFn.__executeServer(opts));
var listScreeningQuestionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(listScreeningQuestionsFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).listScreeningQuestionsFn({
		data,
		context
	});
});
var submitScreeningAnswerFn_createServerFn_handler = createServerRpc({
	id: "61c1cdbc0cda0b4e3e6e99c08ae0afa40c04a79c50330abfccef511ff232bdd2",
	name: "submitScreeningAnswerFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => submitScreeningAnswerFn.__executeServer(opts));
var submitScreeningAnswerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(submitScreeningAnswerFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).submitScreeningAnswerFn({
		data,
		context
	});
});
var adminCreateEmployerAccountFn_createServerFn_handler = createServerRpc({
	id: "179a8b59655d4eb9c75b59b8dd05ab088adac6876086fe722a6fc411686393f0",
	name: "adminCreateEmployerAccountFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminCreateEmployerAccountFn.__executeServer(opts));
var adminCreateEmployerAccountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminCreateEmployerAccountFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).adminCreateEmployerAccountFn({
		data,
		context
	});
});
var adminUpdateEmployerFn_createServerFn_handler = createServerRpc({
	id: "e7859aa3939d2ee3c5354e24c3f0b883e622cd667a7a4b878ada51b82e0bde7f",
	name: "adminUpdateEmployerFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminUpdateEmployerFn.__executeServer(opts));
var adminUpdateEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpdateEmployerFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).adminUpdateEmployerFn({
		data,
		context
	});
});
var adminDeleteEmployerFn_createServerFn_handler = createServerRpc({
	id: "d662f18546f18b1f2cf43a6b6776c95f91580812a3b87ac25fb4b1b72a03d1b5",
	name: "adminDeleteEmployerFn",
	filename: "src/lib/news/employer-dashboard-function.ts"
}, (opts) => adminDeleteEmployerFn.__executeServer(opts));
var adminDeleteEmployerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminDeleteEmployerFn_createServerFn_handler, async ({ data, context }) => {
	return (await server()).adminDeleteEmployerFn({
		data,
		context
	});
});
//#endregion
export { adminApproveEmployerFn_createServerFn_handler, adminCreateEmployerAccountFn_createServerFn_handler, adminCreateEmployerInviteFn_createServerFn_handler, adminDeleteEmployerFn_createServerFn_handler, adminListEmployersWithPaymentsFn_createServerFn_handler, adminUpdateEmployerFn_createServerFn_handler, employerListApplicantsFn_createServerFn_handler, employerListJobsFn_createServerFn_handler, employerListScreeningFlagsFn_createServerFn_handler, employerSaveCareerPostFn_createServerFn_handler, employerSaveScreeningFn_createServerFn_handler, employerSetApplicantStatusFn_createServerFn_handler, getEmployerProfileFn_createServerFn_handler, listHomepageEmployerContentFn_createServerFn_handler, listScreeningQuestionsFn_createServerFn_handler, saveEmployerProfileFn_createServerFn_handler, startEmployerPremiumOrderFn_createServerFn_handler, submitScreeningAnswerFn_createServerFn_handler };

//# sourceMappingURL=employer-dashboard-function-DkACnRYn.js.map