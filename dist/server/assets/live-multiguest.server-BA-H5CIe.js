import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/live-multiguest.server.ts
/**
* TikTok-style multi-guest: host enables seats, viewers request (+), host accept/invite/disconnect.
*/
/** Host: turn multi-guest on/off and set policy / max / layout */
var setMultiguestSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b1978ea8e6543eca0af9084eed29cb7882ebb1f6ab0b1f7f0d1c6e7fe895d7da"));
/** Viewer: request to join as guest (TikTok + / Request) */
var requestMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("726003349151c0548afe5e5325759241466b631c82d5dd584ae87fc7ef33812a"));
/** Host: accept a pending request or invite a viewer */
var acceptMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e7493c8c44432b98693900accce2c136a885708f184bf67223d907242ae7d232"));
/** Host: invite (same as accept but marks invited first if not pending) */
var inviteMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("537920bcf9d8f7e6aa3d4a8ea70c2398ef70945ecf386610bae8a30194237e45"));
/** Viewer: accept host invite → become active guest */
var acceptInviteMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6f8642f64038fe25ca0dbadc5cc01f536d1b00e07f7f7e61c1ddb274d70911ac"));
var declineMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0d628bdf622804752ab3f421180a3d3314a9b764e46c28a439d30986746705a0"));
var kickMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("13800fa3eed7fd4e7de566209b85b27aaac229a4df2eee35963fac7ab8afd001"));
var leaveMultiguestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("be2ac5abaa3c25de6e90623af0a588758db11cc35010e9edc98a4bb6a1d1f8e9"));
var listMultiguestFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("56e5bd4e7f188c9db1ba7f9f33c78a0440b4ce3a97366e5bd9a986a60a1fef3f"));
//#endregion
export { acceptInviteMultiguestFn, acceptMultiguestFn, declineMultiguestFn, inviteMultiguestFn, kickMultiguestFn, leaveMultiguestFn, listMultiguestFn, requestMultiguestFn, setMultiguestSettingsFn };

//# sourceMappingURL=live-multiguest.server-BA-H5CIe.js.map