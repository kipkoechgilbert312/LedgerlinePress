//#region src/lib/news/messaging-access.ts
/**
* In-app message box is restricted to desk roles and promoted contributors.
* Regular readers / subscribers use Contact, Help, Support, and email only.
*/
var MESSAGING_ROLES = [
	"super_admin",
	"admin",
	"editor",
	"author",
	"columnist",
	"specialist",
	"career_adviser",
	"football_analyst",
	"support",
	"accountant",
	"marketer",
	"technical",
	"community_reporter"
];
function canUseInAppMessaging(role) {
	const r = String(role || "").toLowerCase().trim();
	if (!r) return false;
	if (r === "subscriber" || r === "reader" || r === "member" || r === "user") return false;
	return MESSAGING_ROLES.includes(r);
}
var PUBLIC_CONTACT_HINT = "To reach Ledgerline, use the Contact form, Help & Support, or email. In-app messaging is limited to staff and promoted contributors.";
//#endregion
export { canUseInAppMessaging as n, PUBLIC_CONTACT_HINT as t };

//# sourceMappingURL=messaging-access-CYFD6lkH.js.map