import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/predictions-ops.server.ts
/**
* Football predictions, cleaner, code-version indicator, payment logos.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
async function listPredictionsFn(data) {
	try {
		const feat = await q1(`select enabled from feature_registry where key = 'predictions'`);
		if (feat && feat.enabled === false) return {
			predictions: [],
			featureEnabled: false
		};
		let rows = await q(`select id, match_label, league, kickoff_at, home_team, away_team, prediction, confidence,
                is_premium, price_cents, status, result, show_in_feed, show_on_home, show_on_football,
                author_name, analysis_md, placements, created_at
         from football_predictions
         where status = 'live' and (expires_at is null or expires_at > now())
         order by kickoff_at nulls last, created_at desc
         limit $1`, [Math.min(50, data.limit || 30)]);
		if (data.placement) rows = rows.filter((r) => {
			try {
				const p = JSON.parse(r.placements || "[]");
				return !p.length || p.includes(data.placement) || p.includes("all");
			} catch {
				return true;
			}
		});
		return {
			predictions: rows.map((r) => ({
				...r,
				prediction: r.is_premium ? "Premium — unlock to view" : r.prediction,
				analysis_md: r.is_premium ? "" : r.analysis_md,
				locked: !!r.is_premium
			})),
			featureEnabled: true
		};
	} catch {
		return {
			predictions: [],
			featureEnabled: true
		};
	}
}
var getPredictionDetailFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("034dbc41602f9c13aaf84d3309f0ddebe64bb8f5937a9f614b33f00104b13232"));
var unlockPredictionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("111e8df46a580b6eef0c2d54fd608f5ce7294a770a7a33fc3b8024bbe516b0e9"));
var adminSavePredictionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("72f23d0de95f08b2a6c689664a25cd2473501b9cf4842386b354c25ae6fdfcf2"));
var getPaymentLogosFn = createServerFn({ method: "GET" }).handler(createSsrRpc("e7f5d54459bf857c577ba628fe7d64e6bb80e8c435b051f5847f1d10ded0ca2a"));
var getUpdateStatusFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d889d36b6b898e7a11715acdd5f2b5fb6cadec71e58d9976c8583700d21500fa"));
var markCodeDeployedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9ed9ec475d03208ea14145d37d176683ae6427d32808169d11aa9458b6dfce92"));
var setUpdateAvailableFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("67305da7ff1335e8feecacc79a75a8cbac8a61559ee09d749ba9cd943d41da26"));
var getCleanerSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("69e014f25bb3eb7fe3d2e4632a9781e05e2eaa86bb482115c178910c746033b0"));
var saveCleanerSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2d8bf22144ba05230c658ad52578a5db2972e02c602a5efef463f09182c414cb"));
var runSiteCleanerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a44333ad1e6cde1e94d8da8a597128fad988e51e73d54390de70e1d4c361a27e"));
//#endregion
export { adminSavePredictionFn, getCleanerSettingsFn, getPaymentLogosFn, getPredictionDetailFn, getUpdateStatusFn, listPredictionsFn, markCodeDeployedFn, runSiteCleanerFn, saveCleanerSettingsFn, setUpdateAvailableFn, unlockPredictionFn };

//# sourceMappingURL=predictions-ops.server-DUXbp_Ec.js.map