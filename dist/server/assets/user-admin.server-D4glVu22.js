import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
//#region src/lib/news/user-admin.server.ts
/**
* User search, admin messaging (LedgerlinePress labels), ban, password reset resend, site location.
*/
/** Public-facing sender label — never includes phone numbers */
function buildSenderLabel(profile) {
	const role = profile.role || "admin";
	const name = (profile.display_name || "").trim();
	const email = (profile.public_email || profile.email || "desk@ledgerlinepress.com").trim();
	const brand = "LedgerlinePress";
	if (role === "super_admin" || role === "admin") return {
		label: name ? `${name} · ${brand} Admin` : `${brand} Admin`,
		email
	};
	if (role === "support") return {
		label: name ? `${name} · ${brand} Customer Care` : `${brand} Customer Care`,
		email
	};
	if (role === "editor") return {
		label: name ? `${name} · ${brand} Editor` : `${brand} Editor`,
		email
	};
	if (role === "technical") return {
		label: name ? `${name} · ${brand} Technical` : `${brand} Technical`,
		email
	};
	if (role === "accountant" || role === "marketer") return {
		label: name ? `${name} · ${brand}` : brand,
		email
	};
	return {
		label: brand,
		email
	};
}
var searchUsersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e6add5ad6fcc57515aafc10205c3eba8d8fcc2809c655554b336b9fe99f5cc96"));
var adminGetUserDetailFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a9aafbd1bdcc4cad9a650f37f569c892fd558eafa4784fffbf333080511fbb24"));
var adminListUsersByRoleFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("93e6e864f3a3be40292a3bb2a6e923eae2d996607c51d6930a0bdfc5bebe838b"));
var adminBanUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("97c94fb1e19610e7a271c1fcc6d406caed860aadd2e4d3e9b43097665ce4de79"));
var adminResendPasswordResetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7c963503acee1090ecaa21fc732dc163c4129c299bba4e05f65493e54aecedfe"));
var adminSendMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea8444892b4c8bbed16fc14d378e577f437d45c95c2a447338faa23ed2ef3b28"));
var getSiteLocationFn = createServerFn({ method: "GET" }).handler(createSsrRpc("a20e764c67907a97f08850a2e8f74eb804cf914e782b251fc741373555545fe7"));
var adminSaveSiteLocationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b8888c6193cfc8cc89e566973d4199cae1f2149b40505dbf26ef8c1572470d6f"));
//#endregion
export { adminBanUserFn, adminGetUserDetailFn, adminListUsersByRoleFn, adminResendPasswordResetFn, adminSaveSiteLocationFn, adminSendMessageFn, buildSenderLabel, getSiteLocationFn, searchUsersFn };

//# sourceMappingURL=user-admin.server-D4glVu22.js.map