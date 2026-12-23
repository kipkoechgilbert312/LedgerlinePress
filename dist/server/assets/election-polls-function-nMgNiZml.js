import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/election-polls-function.ts?tss-serverfn-split
/**
* Thin wrappers — always fail soft so the front page never crashes when
* polls tables are missing or the DB is cold.
*/
var listKenyaCountiesFn_createServerFn_handler = createServerRpc({
	id: "08ac9d472dce825795ecea9c66f2a14292bc6bdb014d6c3ea16776571e793793",
	name: "listKenyaCountiesFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => listKenyaCountiesFn.__executeServer(opts));
var listKenyaCountiesFn = createServerFn({ method: "GET" }).handler(listKenyaCountiesFn_createServerFn_handler, async () => {
	try {
		return await (await import("./election-polls.server-C_UXDHtX.js")).listKenyaCountiesFn() ?? { counties: [] };
	} catch {
		return { counties: [] };
	}
});
var listElectionPollsFn_createServerFn_handler = createServerRpc({
	id: "8b626165862fa3d27ccce112a99bd9637321c60623f65877995f1c5cb85f47a3",
	name: "listElectionPollsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => listElectionPollsFn.__executeServer(opts));
var listElectionPollsFn = createServerFn({ method: "GET" }).handler(listElectionPollsFn_createServerFn_handler, async () => {
	try {
		return await (await import("./election-polls.server-C_UXDHtX.js")).listElectionPollsFn() ?? { polls: [] };
	} catch (err) {
		console.error("[listElectionPollsFn]", err);
		return { polls: [] };
	}
});
var getElectionPollFn_createServerFn_handler = createServerRpc({
	id: "12267e68e6d108cf933ec61c5dc7f166f26b782d0140ab72da903afb994b0336",
	name: "getElectionPollFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => getElectionPollFn.__executeServer(opts));
var getElectionPollFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getElectionPollFn_createServerFn_handler, async ({ data }) => {
	const res = await (await import("./election-polls.server-C_UXDHtX.js")).getElectionPollFn({ data });
	if (!res?.poll) {
		console.error("[getElectionPollFn] Empty poll response", { pollId: data.id });
		throw new Error("Poll could not be loaded. The server returned an empty response.");
	}
	return res;
});
var voteElectionPollFn_createServerFn_handler = createServerRpc({
	id: "9a52356b719c84c7a26c9fc93533dc730dfadb4a02bd01864eb043a9dadf0c31",
	name: "voteElectionPollFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => voteElectionPollFn.__executeServer(opts));
var voteElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(voteElectionPollFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).voteElectionPollFn({ data: {
		...data,
		_userId: context.userId
	} });
});
var unlockPollResultsFn_createServerFn_handler = createServerRpc({
	id: "5d6e7053235612f6e3a9116ada240d9bfaaf7f4f0b9661d5db6b9f3fc5f7b188",
	name: "unlockPollResultsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => unlockPollResultsFn.__executeServer(opts));
var unlockPollResultsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(unlockPollResultsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).unlockPollResultsFn({ data: {
		...data,
		_userId: context.userId
	} });
});
var startPollUnlockPaymentFn_createServerFn_handler = createServerRpc({
	id: "3ec3f36310f0beee46da1340a2cd25e2aad7182e134983c805f2911b63ebf83d",
	name: "startPollUnlockPaymentFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => startPollUnlockPaymentFn.__executeServer(opts));
var startPollUnlockPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startPollUnlockPaymentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).startPollUnlockPaymentFn({ data: {
		...data,
		_userId: context.userId
	} });
});
var adminListElectionPollsFn_createServerFn_handler = createServerRpc({
	id: "71a1c5ef33f5be9f1f524a453c99e856a552e96a27684bf70ce9563b8fd758ae",
	name: "adminListElectionPollsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminListElectionPollsFn.__executeServer(opts));
var adminListElectionPollsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListElectionPollsFn_createServerFn_handler, async () => {
	try {
		return await (await import("./election-polls.server-C_UXDHtX.js")).adminListElectionPollsFn() ?? { polls: [] };
	} catch (err) {
		console.error("[adminListElectionPollsFn]", err);
		return { polls: [] };
	}
});
var adminSaveElectionPollFn_createServerFn_handler = createServerRpc({
	id: "4d47379c1677342cce7bf57498c37dbaf921ec66cccbedfad1eeba6155419194",
	name: "adminSaveElectionPollFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminSaveElectionPollFn.__executeServer(opts));
var adminSaveElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSaveElectionPollFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminSaveElectionPollFn({ data });
});
var adminCloseElectionPollFn_createServerFn_handler = createServerRpc({
	id: "89a0cf466103752e618c0fd7464bf03170734637e36cd85380c75a92a78ec540",
	name: "adminCloseElectionPollFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminCloseElectionPollFn.__executeServer(opts));
var adminCloseElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminCloseElectionPollFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminCloseElectionPollFn({ data });
});
var adminPollGeoStatsFn_createServerFn_handler = createServerRpc({
	id: "0eace02f971e9da0eac1885982e4872d5bf4560a3731d3e5d5e140aeae66a005",
	name: "adminPollGeoStatsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminPollGeoStatsFn.__executeServer(opts));
var adminPollGeoStatsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((data) => data).handler(adminPollGeoStatsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminPollGeoStatsFn({ data });
});
var getActiveCelebrationFn_createServerFn_handler = createServerRpc({
	id: "6868816ff7fe15a919dfbd6cec73ba387ace305263ac925e1a76dd893fbbde51",
	name: "getActiveCelebrationFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => getActiveCelebrationFn.__executeServer(opts));
var getActiveCelebrationFn = createServerFn({ method: "GET" }).handler(getActiveCelebrationFn_createServerFn_handler, async () => {
	try {
		return await (await import("./election-polls.server-C_UXDHtX.js")).getActiveCelebrationFn() ?? { active: false };
	} catch {
		return { active: false };
	}
});
var listPollCommentsFn_createServerFn_handler = createServerRpc({
	id: "9e65205ccd6a34f2f2317da85cd6c90d5622fc272be799a9fc49547ee4189258",
	name: "listPollCommentsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => listPollCommentsFn.__executeServer(opts));
var listPollCommentsFn = createServerFn({ method: "GET" }).validator((data) => data).handler(listPollCommentsFn_createServerFn_handler, async ({ data }) => {
	try {
		return await (await import("./election-polls.server-C_UXDHtX.js")).listPollCommentsFn({ data }) ?? { comments: [] };
	} catch {
		return { comments: [] };
	}
});
var postPollCommentFn_createServerFn_handler = createServerRpc({
	id: "f096ae918a7bba853e2206fe2ee4918c73bdb4b9e85a9617a98218a45af1e81d",
	name: "postPollCommentFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => postPollCommentFn.__executeServer(opts));
var postPollCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(postPollCommentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).postPollCommentFn({ data });
});
var adminModeratePollCommentFn_createServerFn_handler = createServerRpc({
	id: "437c830b44aee79aaff528486ab4d2c48523c1b8ba9d962ee2c0d1d7b2664ac6",
	name: "adminModeratePollCommentFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminModeratePollCommentFn.__executeServer(opts));
var adminModeratePollCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminModeratePollCommentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminModeratePollCommentFn({ data });
});
var adminSetPollFlagsFn_createServerFn_handler = createServerRpc({
	id: "e7ce63b77c741ef930246574a94fbe606af221cce80d477b8ebbb3104f115bb7",
	name: "adminSetPollFlagsFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminSetPollFlagsFn.__executeServer(opts));
var adminSetPollFlagsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(adminSetPollFlagsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminSetPollFlagsFn({ data });
});
var adminDeleteElectionPollFn_createServerFn_handler = createServerRpc({
	id: "4d43bb984213980912b37bfc980bfc36991143291c1e2fbd7ef337958dd66c26",
	name: "adminDeleteElectionPollFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminDeleteElectionPollFn.__executeServer(opts));
var adminDeleteElectionPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminDeleteElectionPollFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminDeleteElectionPollFn({
		data,
		context
	});
});
var adminSetElectionPollExpiryFn_createServerFn_handler = createServerRpc({
	id: "111ee37662dfc435c4403a84231f8a52f0e014cf8a0742bfa45569f6bec4c099",
	name: "adminSetElectionPollExpiryFn",
	filename: "src/lib/news/election-polls-function.ts"
}, (opts) => adminSetElectionPollExpiryFn.__executeServer(opts));
var adminSetElectionPollExpiryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetElectionPollExpiryFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./election-polls.server-C_UXDHtX.js")).adminSetElectionPollExpiryFn({
		data,
		context
	});
});
//#endregion
export { adminCloseElectionPollFn_createServerFn_handler, adminDeleteElectionPollFn_createServerFn_handler, adminListElectionPollsFn_createServerFn_handler, adminModeratePollCommentFn_createServerFn_handler, adminPollGeoStatsFn_createServerFn_handler, adminSaveElectionPollFn_createServerFn_handler, adminSetElectionPollExpiryFn_createServerFn_handler, adminSetPollFlagsFn_createServerFn_handler, getActiveCelebrationFn_createServerFn_handler, getElectionPollFn_createServerFn_handler, listElectionPollsFn_createServerFn_handler, listKenyaCountiesFn_createServerFn_handler, listPollCommentsFn_createServerFn_handler, postPollCommentFn_createServerFn_handler, startPollUnlockPaymentFn_createServerFn_handler, unlockPollResultsFn_createServerFn_handler, voteElectionPollFn_createServerFn_handler };

//# sourceMappingURL=election-polls-function-nMgNiZml.js.map