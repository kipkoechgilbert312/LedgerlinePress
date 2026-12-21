import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/partner-direct.server.ts
/**
* Paid partner direct-receive: pay agreed fee + partner agreement approval
* → may publish personal till/phone on tips, jobs, courses, classifieds, shop.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
/** Active paid partner subscription within validity */
async function hasActivePartnerDirect(userId) {
	const p = await q1(`select partner_direct_until, allow_direct_receive from profiles where user_id = $1 or id = $1`, [userId]);
	if (!p?.allow_direct_receive) return false;
	const until = p?.partner_direct_until;
	if (!until) return !!await q1(`select 1 from partner_direct_subscriptions
       where user_id = $1 and status in ('paid','active')
         and valid_until is not null and valid_until > now()
       limit 1`, [userId]);
	return new Date(until).getTime() > Date.now();
}
var getPartnerTermsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4a4fbc9dabe53baa9b4787bc93c3bd71457fc9bb7e062001ef4e73f4fe59a1cf"));
var getBuyerCautionFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c62d9aa15f4e461d03f5194f61378d98046c14825430d2b76602e57529d1f195"));
/** Register as partner: pick activities + accept agreement */
var submitPartnerAgreementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("196c492814154bfbfe52d35cb15fa803bb2a7065f981616f1bc759153c1e6dca"));
var startPartnerDirectSubFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("83febf8e90075e62d2958162bd0e6b3b045a29989f67f5a90281d41d848a71c9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2791846c2e2f9df081f500882bfe149f30a72e72dc83beb0343a1e2130f5eec"));
var adminReviewPartnerAgreementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("14fc2a866f060afb6cb2487a9b7c8d7dccf4b82c0e60d8a324052d1bf37eb3e4"));
/** Publish personal pay details — only if active partner direct */
var savePublicPayDetailsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0137b0f6d9c261800988e5c4f4f2fe870840d7a627b5400a19d2b65ae42cc76b"));
var listPendingPartnerAgreementsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d597bbf9f7d4861b5be3c3923032ce7f9350c8bb93c8406c7c96fc055697ab08"));
var adminPlatformWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9e8451c8e31c3252f6640b65a8aa5255f26e9f8103f1b7af208c74da17730d05"));
var adminWithdrawPlatformFundsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("08292f1b3049fc38352f26af1e3fcbaa53090834459d88dc615af4feb87a2b94"));
//#endregion
export { adminPlatformWalletFn, adminReviewPartnerAgreementFn, adminWithdrawPlatformFundsFn, getBuyerCautionFn, getPartnerTermsFn, hasActivePartnerDirect, listPendingPartnerAgreementsFn, savePublicPayDetailsFn, startPartnerDirectSubFn, submitPartnerAgreementFn };

//# sourceMappingURL=partner-direct.server-pdDvHpJZ.js.map