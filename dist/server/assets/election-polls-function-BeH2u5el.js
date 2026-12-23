import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
//#region src/lib/news/election-polls-function.ts
var election_polls_function_exports = /* @__PURE__ */ __exportAll({
	adminCloseElectionPollFn: () => adminCloseElectionPollFn,
	adminDeleteElectionPollFn: () => adminDeleteElectionPollFn,
	adminListElectionPollsFn: () => adminListElectionPollsFn,
	adminSaveElectionPollFn: () => adminSaveElectionPollFn,
	adminSetElectionPollExpiryFn: () => adminSetElectionPollExpiryFn,
	getActiveCelebrationFn: () => getActiveCelebrationFn,
	getElectionPollFn: () => getElectionPollFn,
	listElectionPollsFn: () => listElectionPollsFn,
	listKenyaCountiesFn: () => listKenyaCountiesFn,
	listPollCommentsFn: () => listPollCommentsFn,
	postPollCommentFn: () => postPollCommentFn,
	startPollUnlockPaymentFn: () => startPollUnlockPaymentFn,
	unlockPollResultsFn: () => unlockPollResultsFn,
	voteElectionPollFn: () => voteElectionPollFn
});
/**
* Thin wrappers — always fail soft so the front page never crashes when
* polls tables are missing or the DB is cold.
*/
var listKenyaCountiesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("08ac9d472dce825795ecea9c66f2a14292bc6bdb014d6c3ea16776571e793793"));
var listElectionPollsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("8b626165862fa3d27ccce112a99bd9637321c60623f65877995f1c5cb85f47a3"));
var getElectionPollFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("12267e68e6d108cf933ec61c5dc7f166f26b782d0140ab72da903afb994b0336"));
var voteElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("9a52356b719c84c7a26c9fc93533dc730dfadb4a02bd01864eb043a9dadf0c31"));
var unlockPollResultsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("5d6e7053235612f6e3a9116ada240d9bfaaf7f4f0b9661d5db6b9f3fc5f7b188"));
var startPollUnlockPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("3ec3f36310f0beee46da1340a2cd25e2aad7182e134983c805f2911b63ebf83d"));
var adminListElectionPollsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("71a1c5ef33f5be9f1f524a453c99e856a552e96a27684bf70ce9563b8fd758ae"));
var adminSaveElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("4d47379c1677342cce7bf57498c37dbaf921ec66cccbedfad1eeba6155419194"));
var adminCloseElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("89a0cf466103752e618c0fd7464bf03170734637e36cd85380c75a92a78ec540"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("0eace02f971e9da0eac1885982e4872d5bf4560a3731d3e5d5e140aeae66a005"));
var getActiveCelebrationFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6868816ff7fe15a919dfbd6cec73ba387ace305263ac925e1a76dd893fbbde51"));
var listPollCommentsFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("9e65205ccd6a34f2f2317da85cd6c90d5622fc272be799a9fc49547ee4189258"));
var postPollCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("f096ae918a7bba853e2206fe2ee4918c73bdb4b9e85a9617a98218a45af1e81d"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("437c830b44aee79aaff528486ab4d2c48523c1b8ba9d962ee2c0d1d7b2664ac6"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("e7ce63b77c741ef930246574a94fbe606af221cce80d477b8ebbb3104f115bb7"));
var adminDeleteElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4d43bb984213980912b37bfc980bfc36991143291c1e2fbd7ef337958dd66c26"));
var adminSetElectionPollExpiryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("111ee37662dfc435c4403a84231f8a52f0e014cf8a0742bfa45569f6bec4c099"));
//#endregion
export { adminSetElectionPollExpiryFn as a, getElectionPollFn as c, listPollCommentsFn as d, postPollCommentFn as f, voteElectionPollFn as h, adminSaveElectionPollFn as i, listElectionPollsFn as l, unlockPollResultsFn as m, adminDeleteElectionPollFn as n, election_polls_function_exports as o, startPollUnlockPaymentFn as p, adminListElectionPollsFn as r, getActiveCelebrationFn as s, adminCloseElectionPollFn as t, listKenyaCountiesFn as u };

//# sourceMappingURL=election-polls-function-BeH2u5el.js.map