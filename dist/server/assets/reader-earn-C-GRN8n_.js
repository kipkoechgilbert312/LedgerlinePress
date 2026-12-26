import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/reader-earn.ts
/**
* Reader earning: read / share / like / react once per article,
* verification deposits, invite + welcome bonuses, simple dashboard.
*/
var reader_earn_exports = /* @__PURE__ */ __exportAll({
	attachInvite: () => attachInvite,
	claimReaderEarnFn: () => claimReaderEarnFn,
	pendingEarnUsersFn: () => pendingEarnUsersFn,
	readerDashboardFn: () => readerDashboardFn,
	readerEarnSettingsAdminFn: () => readerEarnSettingsAdminFn,
	requestReaderPayoutFn: () => requestReaderPayoutFn,
	saveReaderEarnSettingsFn: () => saveReaderEarnSettingsFn,
	setEarnStatusFn: () => setEarnStatusFn,
	startEarnDepositFn: () => startEarnDepositFn
});
function text(v) {
	return v == null ? "" : String(v);
}
/** Attach invite when someone joins with a ref code (call from ensureProfile path). */
async function attachInvite(inviteeUserId, referralCode) {
	if (!referralCode) return;
	const sql = await getSql();
	const code = referralCode.trim().slice(0, 32);
	const inviter = await sql`
    select user_id from profiles where referral_code = ${code} and user_id <> ${inviteeUserId} limit 1
  `;
	if (!inviter[0]) return;
	const inviterId = text(inviter[0].user_id);
	await sql`
    update profiles set referred_by = coalesce(nullif(referred_by, ''), ${inviterId}),
      invite_code_used = ${code}
    where user_id = ${inviteeUserId}
  `;
	await sql`
    insert into user_invites (id, inviter_user_id, invite_code, invitee_user_id, status, joined_at)
    values (${crypto.randomUUID()}, ${inviterId}, ${code}, ${inviteeUserId}, 'joined', now())
    on conflict (invite_code) do update set
      invitee_user_id = coalesce(user_invites.invitee_user_id, excluded.invitee_user_id),
      status = case when user_invites.status = 'rewarded' then 'rewarded' else 'joined' end,
      joined_at = coalesce(user_invites.joined_at, now())
  `;
}
createServerFn({ method: "GET" }).handler(createSsrRpc("7876999b0b71e4d705d52f51f380c43b97ab2b3bfe01c90c53a5d63e817ff787"));
var readerEarnSettingsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3c4aa50eb07daddd2b0bb515591ec3616836ce3561bf234551d0767c78f35e14"));
var saveReaderEarnSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("7ba3833b7d6544efcbdc041252cb495605d661b7ce06fb8fd59922464b133616"));
var claimReaderEarnFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("b49be1aee4900aba4b358860d85f24fb55a6832049968de38c4b5c95f24ba3d0"));
var readerDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f4aa244294d26c935d4ead4081e42b8bc287eb58fec695c095969491cb14b617"));
var requestReaderPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("3510c7bee2f2b7f6a283d158dca70daa33caa7bd406b418c0da6c09ac476bba6"));
var startEarnDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("bb479ea3fceb8a9bce1727915c12bf0146ea87640a29332785b33ffb8bc48922"));
var pendingEarnUsersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4dad3f5b78dd572176dfa816bb6e2cdf90a39d0315204c3d56fec050064ca85d"));
var setEarnStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("b426d983b74f0961e4fe48e5f490150efead5b9c5ff556e0123280d530888410"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("39b8a766e5308f1433516d416cc06c10437cfb2bd277c64dab3900255f161c3b"));
//#endregion
export { reader_earn_exports as a, setEarnStatusFn as c, readerEarnSettingsAdminFn as i, startEarnDepositFn as l, pendingEarnUsersFn as n, requestReaderPayoutFn as o, readerDashboardFn as r, saveReaderEarnSettingsFn as s, claimReaderEarnFn as t };

//# sourceMappingURL=reader-earn-C-GRN8n_.js.map