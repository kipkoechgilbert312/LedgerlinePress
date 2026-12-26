import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/engagement-extra.ts
var REACTION_TYPES = [
	"like",
	"love",
	"wow",
	"sad",
	"angry",
	"fire"
];
var publicBreakingFn = createServerFn({ method: "GET" }).handler(createSsrRpc("88ca6b71168fb029418322f4cf1eff5687b4457c343b64aafb962f23c8694a94"));
var adminBreakingListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4607bf865c3454e41f5c5a8ba9c8dcb6de66511c7e5a8ecc2c4ac04e16bf330b"));
var adminSaveBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("66322beb59cd5fa3ed600f7780a7472ab013a82b3deb81bdd3e2ea0ccaa22fbb"));
var adminDeleteBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("207249325f4b1fc6a2c4de8291b45b78845dc8f832d5a5b7646ec910d47f965a"));
var adminPublishBreakingStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("5533cce43bd06c239d553564aa03d3f126df6670701bb0a25fdb233fbe19a53f"));
var publicPollsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("807a412ac32d98181d0afcbab92f172b1e12888132387db6134276b052224ca9"));
var adminSavePollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("8f63eec49e702d2ec0cc79dbfb1d45abc89701df6993eca0047c7380fc203e70"));
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("6d353db8dc25e46103628f5302b0faf4e53b66362936e517bbfdbe353c2c974e"));
var reactionCountsFn = createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("e2f485143c4f464a1ed31e391f0ac8a3d8b50df9d6968f395c1d92ed1263137a"));
var toggleReactionFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("3be8f7d09046776db413557d6ac265df9e6b3780f1fcae3a553435a5e41990c5"));
//#endregion
export { adminSaveBreakingFn as a, publicPollsFn as c, adminPublishBreakingStoryFn as i, reactionCountsFn as l, adminBreakingListFn as n, adminSavePollFn as o, adminDeleteBreakingFn as r, publicBreakingFn as s, REACTION_TYPES as t, toggleReactionFn as u };

//# sourceMappingURL=engagement-extra-w7mXTK3G.js.map