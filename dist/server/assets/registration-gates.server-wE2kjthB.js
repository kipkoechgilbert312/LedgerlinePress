import { r as getDb } from "./db-BOmPPaE0.js";
import { t as ensureRuntimeSchema } from "./runtime-schema.server-KWVtcQEy.js";
//#region src/lib/news/registration-gates.server.ts
/**
* Per-account-type registration switches (readers, authors, employers, …).
* Keys are the service keys used for each pathway (see service-identity.ts).
*/
var REGISTRATION_GATES = [
	{
		key: "reader",
		label: "Readers / subscribers"
	},
	{
		key: "author",
		label: "Authors & writers"
	},
	{
		key: "employer",
		label: "Employers"
	},
	{
		key: "reporter",
		label: "Community reporters"
	},
	{
		key: "hope",
		label: "Hope Stories contributors"
	},
	{
		key: "heartbridge",
		label: "HeartBridge"
	},
	{
		key: "soko",
		label: "SokoHub sellers"
	},
	{
		key: "business",
		label: "BizConnect businesses"
	},
	{
		key: "seeker",
		label: "Career seekers"
	},
	{
		key: "openfeed",
		label: "Open Feed"
	},
	{
		key: "wealth",
		label: "Savings & wealth"
	},
	{
		key: "advertiser",
		label: "Advertisers"
	},
	{
		key: "community",
		label: "Community members"
	},
	{
		key: "entertainment",
		label: "Entertainment creators"
	},
	{
		key: "events",
		label: "Event organizers"
	}
];
function isKnownGateKey(key) {
	return REGISTRATION_GATES.some((g) => g.key === key);
}
async function rows(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return Array.isArray(r) ? r : r?.rows ?? [];
}
/** Map of key -> enabled. Missing rows count as open so a DB problem never locks everyone out. */
async function getRegistrationGates() {
	const out = {};
	for (const g of REGISTRATION_GATES) out[g.key] = true;
	try {
		await ensureRuntimeSchema();
		const r = await rows(`select key, enabled from registration_gates`);
		for (const x of r) out[String(x.key)] = x.enabled !== false;
	} catch {}
	return out;
}
async function isRegistrationOpen(key) {
	if (!key || key === "admin" || !isKnownGateKey(key)) return true;
	return (await getRegistrationGates())[key] !== false;
}
async function setRegistrationGate(key, enabled) {
	if (!isKnownGateKey(key)) throw new Error("Unknown registration type.");
	await ensureRuntimeSchema();
	await rows(`insert into registration_gates (key, enabled, updated_at) values ($1, $2, now())
     on conflict (key) do update set enabled = excluded.enabled, updated_at = now()`, [key, enabled]);
	return {
		ok: true,
		key,
		enabled
	};
}
//#endregion
export { REGISTRATION_GATES, getRegistrationGates, isRegistrationOpen, setRegistrationGate };

//# sourceMappingURL=registration-gates.server-wE2kjthB.js.map