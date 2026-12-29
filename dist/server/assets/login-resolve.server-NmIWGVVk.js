import { a as getSql } from "./db-CGL59xec.js";
import { n as normalizeHumanEmail, o as toServiceAuthEmail } from "./service-identity-DhQDKQJF.js";
//#region src/lib/auth/login-resolve.server.ts
/**
* Chooses which account a sign-in should use, so the browser makes ONE sign-in request.
* Priority:
*  1. On the generic /login page, a staff account (admin, super admin, editor) with this email.
*  2. The account for the page the person is using (service-scoped email).
*  3. The main account for the email.
* Nothing is revealed about a password. Only the email address to try is returned.
*/
var STAFF = [
	"admin",
	"super_admin",
	"editor"
];
async function resolveLoginEmail(humanRaw, kind) {
	const human = normalizeHumanEmail(humanRaw);
	const scoped = toServiceAuthEmail(kind, human);
	const admin = kind === "subscriber" ? toServiceAuthEmail("admin", human) : null;
	const candidates = [
		admin,
		scoped,
		human
	].filter((x) => Boolean(x)).map((x) => x.toLowerCase());
	const rows = await (await getSql())`
    select lower(u.email) as email, coalesce(p.role, '') as role
    from "user" u left join profiles p on p.user_id = u.id
    where lower(u.email) = any(${candidates}::text[])
  `;
	const roleOf = new Map(rows.map((r) => [String(r.email), String(r.role)]));
	if (admin && STAFF.includes(roleOf.get(admin.toLowerCase()) || "")) return admin;
	if (roleOf.has(scoped.toLowerCase())) return scoped;
	if (roleOf.has(human.toLowerCase())) return human;
	return scoped;
}
//#endregion
export { resolveLoginEmail };

//# sourceMappingURL=login-resolve.server-NmIWGVVk.js.map