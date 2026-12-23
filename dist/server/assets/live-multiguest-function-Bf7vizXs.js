import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/live-multiguest-function.ts?tss-serverfn-split
var server = () => import("./live-multiguest.server-CVbbiNnE.js");
var setMultiguestSettingsFn_createServerFn_handler = createServerRpc({
	id: "6779c994a1e505111ed15f6aeebace5d671e5ab848f0fe4b0bc9d7ac951c4a5f",
	name: "setMultiguestSettingsFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => setMultiguestSettingsFn.__executeServer(opts));
var setMultiguestSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setMultiguestSettingsFn_createServerFn_handler, async ({ data }) => (await server()).setMultiguestSettingsFn({ data }));
var requestMultiguestFn_createServerFn_handler = createServerRpc({
	id: "8354156ebbd55afd1345d836b774d56841b117368e74bbb786f30d04bb029653",
	name: "requestMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => requestMultiguestFn.__executeServer(opts));
var requestMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(requestMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).requestMultiguestFn({ data }));
var acceptMultiguestFn_createServerFn_handler = createServerRpc({
	id: "2a68badb9e7b7c2c9260e1b9979e5c4a44210790992856b2e7820bb3eab758e3",
	name: "acceptMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => acceptMultiguestFn.__executeServer(opts));
var acceptMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(acceptMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).acceptMultiguestFn({ data }));
var inviteMultiguestFn_createServerFn_handler = createServerRpc({
	id: "6e91554ca991a49c9897326acf4b8a3659ea79114e377b41224bf1f3e0a5ea1d",
	name: "inviteMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => inviteMultiguestFn.__executeServer(opts));
var inviteMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(inviteMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).inviteMultiguestFn({ data }));
var acceptInviteMultiguestFn_createServerFn_handler = createServerRpc({
	id: "ab89fa3887c8af9f9638dee022058f68231c244bcec43dacdbb893f09358159d",
	name: "acceptInviteMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => acceptInviteMultiguestFn.__executeServer(opts));
var acceptInviteMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(acceptInviteMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).acceptInviteMultiguestFn({ data }));
var declineMultiguestFn_createServerFn_handler = createServerRpc({
	id: "e9a5b0f16647aa556ec70c7b505e49fbdaf1b736d51673ecee25f3bcfa422438",
	name: "declineMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => declineMultiguestFn.__executeServer(opts));
var declineMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(declineMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).declineMultiguestFn({ data }));
var kickMultiguestFn_createServerFn_handler = createServerRpc({
	id: "6cce9c57b85d64f8b3a769283f47e71ddf2c88c65285d4e66eacfa8ff564cb22",
	name: "kickMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => kickMultiguestFn.__executeServer(opts));
var kickMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(kickMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).kickMultiguestFn({ data }));
var leaveMultiguestFn_createServerFn_handler = createServerRpc({
	id: "be44f838cec7a8b37ecb6d5e643b1e04a248def32ce08b9d7cef03d59b0ff2ca",
	name: "leaveMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => leaveMultiguestFn.__executeServer(opts));
var leaveMultiguestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(leaveMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).leaveMultiguestFn({ data }));
var listMultiguestFn_createServerFn_handler = createServerRpc({
	id: "bfebe2304c2d7858a1f7c0c2c4088564ab3c1a0fb494a6184e4247fb0750b8e6",
	name: "listMultiguestFn",
	filename: "src/lib/news/live-multiguest-function.ts"
}, (opts) => listMultiguestFn.__executeServer(opts));
var listMultiguestFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listMultiguestFn_createServerFn_handler, async ({ data }) => (await server()).listMultiguestFn({ data }));
//#endregion
export { acceptInviteMultiguestFn_createServerFn_handler, acceptMultiguestFn_createServerFn_handler, declineMultiguestFn_createServerFn_handler, inviteMultiguestFn_createServerFn_handler, kickMultiguestFn_createServerFn_handler, leaveMultiguestFn_createServerFn_handler, listMultiguestFn_createServerFn_handler, requestMultiguestFn_createServerFn_handler, setMultiguestSettingsFn_createServerFn_handler };

//# sourceMappingURL=live-multiguest-function-Bf7vizXs.js.map