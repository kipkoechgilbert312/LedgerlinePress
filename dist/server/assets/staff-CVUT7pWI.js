import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/staff.ts
/** All assignable roles (admin-facing labels + default duties). */
var STAFF_ROLES = [
	{
		id: "super_admin",
		label: "Super admin",
		department: "Leadership",
		duties: "Full control of the platform, staff, and settings."
	},
	{
		id: "admin",
		label: "Admin",
		department: "Leadership",
		duties: "Site settings, rates, ads, payroll approval, staff and contributor oversight."
	},
	{
		id: "editor",
		label: "Editor",
		department: "Newsroom",
		duties: "Review queue, approve stories, moderate comments, competitions."
	},
	{
		id: "accountant",
		label: "Accountant",
		department: "Finance",
		duties: "Payroll, payouts, float balances, claims, savings withdrawals."
	},
	{
		id: "support",
		label: "Customer care",
		department: "Support",
		duties: "Answer members, fix registration issues, escalate to other teams."
	},
	{
		id: "technical",
		label: "Technical",
		department: "Engineering",
		duties: "System health, escalated technical tickets, integrations."
	},
	{
		id: "marketer",
		label: "Marketer",
		department: "Growth",
		duties: "Ads, affiliates, campaigns, sponsored inventory."
	},
	{
		id: "author",
		label: "Author",
		department: "Newsroom",
		duties: "Write and submit stories, earn from published work."
	},
	{
		id: "career_adviser",
		label: "Career adviser",
		department: "Contributors",
		duties: "Publish career advice in allowed categories; earn when LedgerlinePress enables monetization."
	},
	{
		id: "football_analyst",
		label: "Football analyst",
		department: "Contributors",
		duties: "Publish football analysis in allowed categories; earn when LedgerlinePress enables monetization."
	},
	{
		id: "columnist",
		label: "Columnist",
		department: "Contributors",
		duties: "Opinion and column content in allowed categories."
	},
	{
		id: "specialist",
		label: "Specialist",
		department: "Contributors",
		duties: "Topic specialist (admin sets categories and review rules)."
	},
	{
		id: "recipe_chef",
		label: "Recipe chef",
		department: "Contributors",
		duties: "Publish structured recipes (ingredients, steps, times) optimised for Google Recipe results."
	},
	{
		id: "subscriber",
		label: "Subscriber",
		department: "Public",
		duties: "Read, comment, referrals."
	}
];
/** Roles that publish content like authors (desk Stories + Earnings + Performance). */
var CONTRIBUTOR_ROLE_IDS = [
	"author",
	"career_adviser",
	"football_analyst",
	"columnist",
	"specialist",
	"recipe_chef"
];
function isContributorRole(role) {
	return CONTRIBUTOR_ROLE_IDS.includes(role);
}
STAFF_ROLES.map((r) => r.id);
/** Desk tabs per role (order matters). */
function deskTabsForRole(role, opts) {
	const writerBase = [
		"Overview",
		"Stories",
		"Performance",
		"Earnings",
		"Comments",
		"Payouts",
		"Referrals",
		"Notifications",
		"Messages",
		"Subscriptions",
		"My topics"
	];
	const writerWithJobs = [
		"Overview",
		"Stories",
		"Performance",
		"Jobs",
		"Earnings",
		"Comments",
		"Payouts",
		"Referrals",
		"Notifications",
		"Messages",
		"Subscriptions",
		"My topics"
	];
	const writer = writerWithJobs;
	switch (role) {
		case "super_admin": return [
			...writer,
			"CMS",
			"Entertainment",
			"Discovery",
			"Intelligence",
			"Editorial",
			"Recipes kitchen",
			"Ranking",
			"Social networks",
			"Queue",
			"Graphics",
			"People",
			"Employers",
			"Contributors",
			"Breaking",
			"Polls",
			"Magazine",
			"Staff",
			"Rates",
			"Pages",
			"Advertising",
			"Payroll",
			"Competitions",
			"Sample CVs",
			"Analytics",
			"Float",
			"Services",
			"Claims",
			"Affiliates",
			"Social",
			"Finance",
			"Activity",
			"Setup",
			"Wealth / Savings",
			"Support",
			"Reader earn",
			"Community",
			"Typography",
			"Profile",
			"Settings",
			"Security",
			"System",
			"Super admin"
		];
		case "admin": return [
			...writer,
			"CMS",
			"Entertainment",
			"Discovery",
			"Intelligence",
			"Editorial",
			"Recipes kitchen",
			"Ranking",
			"Social networks",
			"Queue",
			"Graphics",
			"People",
			"Employers",
			"Contributors",
			"Breaking",
			"Polls",
			"Magazine",
			"Staff",
			"Rates",
			"Pages",
			"Advertising",
			"Payroll",
			"Competitions",
			"Sample CVs",
			"Analytics",
			"Float",
			"Services",
			"Claims",
			"Affiliates",
			"Social",
			"Finance",
			"Activity",
			"Setup",
			"Wealth / Savings",
			"Support",
			"Reader earn",
			"Community",
			"Typography",
			"Profile",
			"Settings",
			"Security",
			"System"
		];
		case "editor": return [
			...writer,
			"Entertainment",
			"Discovery",
			"Graphics",
			"Queue",
			"People",
			"Magazine",
			"Competitions",
			"Sample CVs",
			"Recipes kitchen",
			"Support"
		];
		case "accountant": return [
			"Overview",
			"Payroll",
			"Float",
			"Claims",
			"Wealth / Savings",
			"Support",
			"Notifications",
			"Messages"
		];
		case "support": return [
			"Overview",
			"Support",
			"People",
			"Notifications",
			"Messages"
		];
		case "technical": return [
			"Overview",
			"Support",
			"System",
			"Security",
			"Notifications",
			"Messages"
		];
		case "marketer": return [
			"Overview",
			"Advertising",
			"Affiliates",
			"Analytics",
			"Services",
			"Notifications",
			"Messages"
		];
		case "author":
		case "career_adviser":
		case "football_analyst":
		case "columnist":
		case "specialist":
		case "recipe_chef": return opts?.authorsCanPostJobs ? writerWithJobs : writerBase;
		case "subscriber":
		case "employer": return [
			"Overview",
			"Jobs",
			"Sample CVs",
			"Notifications",
			"Messages",
			"Profile"
		];
		default: return [
			"Overview",
			"Referrals",
			"Messages",
			"Reader earn"
		];
	}
}
var staffRolesCatalogFn = createServerFn({ method: "GET" }).handler(createSsrRpc("465781793f23e85b71f1e47b43ea9ab586df766856fdcf0445374f95712fce0f"));
var staffListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0317a59d86b7ff96fb1e67a04dd36e17dc1aaf148c3c68ca52322cd87695815b"));
var staffUpdateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("8a511fda0c3ee637d2b84133c28fd71ad7a409cd5d3bde49df9d7f60fa5ba7ee"));
var supportTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("95c2e0d5135203fcfb289d1e2b11eaf45cc7749f145e6bb92383c9b162311511"));
var supportTicketDetailFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((ticketId) => ticketId).handler(createSsrRpc("7d19543d9b41a2de3409e106774ea75b03bc0047a7ade82e1180b2b5e72fb35c"));
var supportCreateTicketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("a1e944e2e4fe54be52beca67c66346e6f5864df6c94fc2dad8f68a1ddd12f4b8"));
var supportReplyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("351ba4144f08785ca526ee23e46a7eda6216ff0fee2fd333068e4e9e7a976452"));
var supportAssignFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("e7b61e2fbe083d4ea5089d99b3a5016632c45e51adba316b3b3461c585f7ef36"));
var supportEscalateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("bb0e3d6e21115ac6d14225baf79403c740527af440a324f719916ab03e89a944"));
var supportResolveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("06d52c2042f1bff4e5c2a7f5957a4fea2a5720819116e6bc65db0f70f950da4b"));
var mySupportTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("164c03c0e152e547577481c5eabfe573ba2658b7951c7b44eacad978dd06ed42"));
//#endregion
export { mySupportTicketsFn as a, staffUpdateFn as c, supportEscalateFn as d, supportReplyFn as f, supportTicketsFn as h, isContributorRole as i, supportAssignFn as l, supportTicketDetailFn as m, STAFF_ROLES as n, staffListFn as o, supportResolveFn as p, deskTabsForRole as r, staffRolesCatalogFn as s, CONTRIBUTOR_ROLE_IDS as t, supportCreateTicketFn as u };

//# sourceMappingURL=staff-CVUT7pWI.js.map