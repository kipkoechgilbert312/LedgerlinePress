import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/savings.ts
/**
* Admin-managed savings: products, locked deposits, maturity withdrawals, referrals, T&Cs.
*/
var savings_exports = /* @__PURE__ */ __exportAll({
	confirmSavingsDeposit: () => confirmSavingsDeposit,
	getSavingsSettings: () => getSavingsSettings,
	savingsAdminResolveWithdrawalFn: () => savingsAdminResolveWithdrawalFn,
	savingsAdminSaveProductFn: () => savingsAdminSaveProductFn,
	savingsAdminSaveSettingsFn: () => savingsAdminSaveSettingsFn,
	savingsAdminSettingsFn: () => savingsAdminSettingsFn,
	savingsDepositFn: () => savingsDepositFn,
	savingsMineFn: () => savingsMineFn,
	savingsOpenFn: () => savingsOpenFn,
	savingsPublicFn: () => savingsPublicFn,
	savingsWithdrawFn: () => savingsWithdrawFn
});
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function mapSettings(r) {
	return {
		enabled: flag(r.enabled),
		minDepositCents: num(r.min_deposit_cents) || 1e3,
		currency: text(r.currency) || "KES",
		howItWorks: text(r.how_it_works),
		termsHtml: text(r.terms_html),
		referralEnabled: r.referral_enabled === void 0 || r.referral_enabled === null ? true : flag(r.referral_enabled),
		referralPercentBps: num(r.referral_percent_bps) || 0,
		referralOnlyOnFirstDeposit: r.referral_only_on_first_deposit === void 0 || r.referral_only_on_first_deposit === null ? true : flag(r.referral_only_on_first_deposit),
		noTransportFeeNote: text(r.no_transport_fee_note),
		kycRequired: flag(r.kyc_required),
		kycInstructions: text(r.kyc_instructions)
	};
}
async function getSavingsSettings() {
	const sql = await getSql();
	try {
		const rows = await sql`select * from savings_settings where id = 1`;
		if (rows[0]) return mapSettings(rows[0]);
	} catch {}
	return {
		enabled: false,
		minDepositCents: 1e3,
		currency: "KES",
		howItWorks: "",
		termsHtml: "",
		referralEnabled: true,
		referralPercentBps: 500,
		referralOnlyOnFirstDeposit: true,
		noTransportFeeNote: "Withdrawals at maturity have no transport or handling fees.",
		kycRequired: false,
		kycInstructions: ""
	};
}
async function applyConfirmedDeposit(depositId) {
	const sql = await getSql();
	const d = (await sql`select * from savings_deposits where id = ${depositId}`)[0];
	if (!d || text(d.status) !== "confirmed") return;
	await sql`
    update savings_accounts
    set principal_cents = principal_cents + ${num(d.amount_cents)},
        updated_at = now()
    where id = ${text(d.account_id)} and status = 'active'
  `;
	try {
		const settings = await getSavingsSettings();
		if (!settings.referralEnabled || settings.referralPercentBps <= 0) return;
		const ref = (await sql`
      select * from savings_referrals
      where referee_user_id = ${text(d.user_id)} and status = 'pending'
      limit 1
    `)[0];
		if (!ref) return;
		if (settings.referralOnlyOnFirstDeposit) {
			if (num((await sql`
        select count(*)::int as n from savings_deposits
        where user_id = ${text(d.user_id)} and status = 'confirmed' and id <> ${depositId}
      `)[0]?.n) > 0) return;
		}
		const bonus = Math.round(num(d.amount_cents) * settings.referralPercentBps / 1e4);
		if (bonus <= 0) return;
		await sql`
      update savings_referrals
      set bonus_cents = ${bonus},
          percent_bps = ${settings.referralPercentBps},
          status = 'earned',
          deposit_id = ${depositId}
      where id = ${text(ref.id)}
    `;
	} catch {}
}
/** Admin or payment webhook confirms a pending deposit by id or payment_ref */
async function confirmSavingsDeposit(opts) {
	const sql = await getSql();
	let row;
	if (opts.depositId) row = (await sql`select * from savings_deposits where id = ${opts.depositId}`)[0];
	else if (opts.paymentRef) row = (await sql`select * from savings_deposits where payment_ref = ${opts.paymentRef}`)[0];
	if (!row) throw new Error("Deposit not found.");
	if (text(row.status) === "confirmed") return;
	await sql`
    update savings_deposits
    set status = 'confirmed', confirmed_at = now()
    where id = ${text(row.id)}
  `;
	await applyConfirmedDeposit(text(row.id));
}
var savingsPublicFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ca75ecb03d743baccc253c0daa26d6a132dc11d8f7c47b9b2e02c0f7457f03da"));
var savingsMineFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9c436388da6a5814c7d305e91bd46ee5e1a207a2dcb9e973db6ab1a5fc9f5697"));
var savingsOpenFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("be22218caae706c7e370ae45857c3edb32876d747408ba59ec3072b8eeca34fa"));
var savingsDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("b6020d7a464315e4aca3e8479bdd2ceabd644ddedc9890b00ee00835deb073eb"));
var savingsWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("1b68be12d22c68d8b10ee548609cd50f0690974302669eb43679ac5b7f928c98"));
var savingsAdminSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7e2bc8eafe1747ad19e4a90df695260c525cbc2eb6105bebc581df6bef991670"));
var savingsAdminSaveSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("e52f270b06265974484a4abe66a5a4ac21d5083b32422b66ede16f3bd1e4568f"));
var savingsAdminSaveProductFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("f90b7e17bb84b09790c117c5345ff121d522e45dd45ae91bb5fcfbcda03d4fb2"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("0945038322079374f15b4f5f64d3f37ef09d9a353a72ed7ed9540452dd5e5fb6"));
var savingsAdminResolveWithdrawalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("5f0d3dd0dc8582b4ebcdefa5bff3d6a04f680bbcadc9611614c668c971ace66a"));
//#endregion
export { savingsDepositFn as a, savingsPublicFn as c, savingsAdminSettingsFn as i, savingsWithdrawFn as l, savingsAdminSaveProductFn as n, savingsMineFn as o, savingsAdminSaveSettingsFn as r, savingsOpenFn as s, savingsAdminResolveWithdrawalFn as t, savings_exports as u };

//# sourceMappingURL=savings-Cw_rpTr7.js.map