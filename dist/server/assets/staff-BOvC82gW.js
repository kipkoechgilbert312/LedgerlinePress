import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-xlfG-JoR.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/staff.ts?tss-serverfn-split
/**
* Staff roles, duties, and customer-care / support tickets.
* Roles are assigned by admin; each role sees a tailored desk.
*/
function text(v) {
	return v == null ? "" : String(v);
}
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
var STAFF_ROLE_IDS = STAFF_ROLES.map((r) => r.id);
function isAdminLike(role) {
	return role === "admin" || role === "super_admin";
}
async function requireStaff(userId, roles) {
	const rows = await (await getSql())`select role, status from profiles where user_id = ${userId}`;
	const role = text(rows[0]?.role);
	if (text(rows[0]?.status) === "blocked") throw new Error("This account is disabled.");
	if (!roles.includes(role) && !isAdminLike(role)) throw new Error("You do not have access.");
	return role;
}
function mapTicket(r) {
	return {
		id: text(r.id),
		userId: text(r.user_id),
		email: text(r.email),
		subject: text(r.subject),
		body: text(r.body),
		category: text(r.category),
		status: text(r.status),
		priority: text(r.priority),
		assignedTo: text(r.assigned_to),
		escalatedTo: text(r.escalated_to),
		escalationNote: text(r.escalation_note),
		resolution: text(r.resolution),
		createdAt: text(r.created_at),
		updatedAt: text(r.updated_at)
	};
}
async function listStaffMembers() {
	return (await (await getSql())`
    select p.user_id, p.display_name, p.handle, p.role, p.status,
           coalesce(p.staff_title, '') as staff_title,
           coalesce(p.staff_duties, '') as staff_duties,
           coalesce(p.staff_department, '') as staff_department,
           u.email
    from profiles p
    left join "user" u on u.id = p.user_id
    where p.role in ('super_admin','admin','editor','accountant','support','technical','marketer')
    order by p.role, p.display_name
  `).map((r) => ({
		userId: text(r.user_id),
		displayName: text(r.display_name),
		handle: text(r.handle),
		email: text(r.email),
		role: text(r.role),
		status: text(r.status),
		staffTitle: text(r.staff_title),
		staffDuties: text(r.staff_duties),
		staffDepartment: text(r.staff_department)
	}));
}
async function updateStaffProfile(input) {
	if (!STAFF_ROLE_IDS.includes(input.role)) throw new Error("Unknown role.");
	if (input.status !== "active" && input.status !== "blocked") throw new Error("Status must be active or blocked.");
	const sql = await getSql();
	const def = STAFF_ROLES.find((r) => r.id === input.role);
	await sql`
    update profiles set
      role = ${input.role},
      status = ${input.status},
      staff_title = ${text(input.staffTitle ?? def?.label ?? "").slice(0, 80)},
      staff_duties = ${text(input.staffDuties ?? def?.duties ?? "").slice(0, 2e3)},
      staff_department = ${text(input.staffDepartment ?? def?.department ?? "").slice(0, 80)},
      application_status = case when ${input.role} = 'subscriber' then application_status else 'approved' end
    where user_id = ${input.targetId}
  `;
}
async function createSupportTicket(input) {
	const sql = await getSql();
	const id = crypto.randomUUID();
	await sql`
    insert into support_tickets (id, user_id, email, subject, body, category, priority, status)
    values (
      ${id}, ${input.userId || null}, ${text(input.email).slice(0, 120)},
      ${text(input.subject).slice(0, 200)}, ${text(input.body).slice(0, 5e3)},
      ${text(input.category || "general").slice(0, 40)},
      ${[
		"low",
		"normal",
		"high",
		"urgent"
	].includes(text(input.priority)) ? text(input.priority) : "normal"},
      'open'
    )
  `;
	await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (${crypto.randomUUID()}, ${id}, ${input.userId || null}, 'customer', ${text(input.body).slice(0, 5e3)}, false)
  `;
	return id;
}
async function listSupportTickets(opts) {
	const sql = await getSql();
	const lim = Math.min(200, Math.max(1, opts?.limit || 50));
	let rows;
	if (opts?.status) rows = await sql`
      select * from support_tickets where status = ${opts.status}
      order by updated_at desc limit ${lim}
    `;
	else if (opts?.assignedTo) rows = await sql`
      select * from support_tickets where assigned_to = ${opts.assignedTo}
      order by updated_at desc limit ${lim}
    `;
	else if (opts?.escalatedTo) rows = await sql`
      select * from support_tickets where escalated_to = ${opts.escalatedTo} and status = 'escalated'
      order by updated_at desc limit ${lim}
    `;
	else rows = await sql`select * from support_tickets order by updated_at desc limit ${lim}`;
	return rows.map(mapTicket);
}
async function getTicketMessages(ticketId, includeInternal) {
	const sql = await getSql();
	return (includeInternal ? await sql`select * from support_ticket_messages where ticket_id = ${ticketId} order by created_at` : await sql`select * from support_ticket_messages where ticket_id = ${ticketId} and is_internal = false order by created_at`).map((r) => ({
		id: text(r.id),
		ticketId: text(r.ticket_id),
		authorId: text(r.author_id),
		authorRole: text(r.author_role),
		body: text(r.body),
		isInternal: r.is_internal === true || r.is_internal === "t",
		createdAt: text(r.created_at)
	}));
}
async function replyToTicket(input) {
	const sql = await getSql();
	await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.authorId},
      ${text(input.authorRole).slice(0, 30)}, ${text(input.body).slice(0, 5e3)},
      ${Boolean(input.isInternal)}
    )
  `;
	const status = input.status ? text(input.status) : null;
	if (status) await sql`update support_tickets set status = ${status}, updated_at = now() where id = ${input.ticketId}`;
	else await sql`update support_tickets set updated_at = now() where id = ${input.ticketId}`;
}
async function assignTicket(ticketId, staffUserId) {
	await (await getSql())`
    update support_tickets
    set assigned_to = ${staffUserId}, status = 'in_progress', updated_at = now()
    where id = ${ticketId}
  `;
}
async function escalateTicket(input) {
	const sql = await getSql();
	const dept = text(input.department).slice(0, 40);
	await sql`
    update support_tickets
    set status = 'escalated',
        escalated_to = ${dept},
        escalation_note = ${text(input.note).slice(0, 1e3)},
        updated_at = now()
    where id = ${input.ticketId}
  `;
	await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.actorId}, ${input.actorRole},
      ${`Escalated to ${dept}: ${text(input.note)}`.slice(0, 5e3)}, true
    )
  `;
}
async function resolveTicket(input) {
	const sql = await getSql();
	await sql`
    update support_tickets
    set status = 'resolved',
        resolution = ${text(input.resolution).slice(0, 2e3)},
        updated_at = now()
    where id = ${input.ticketId}
  `;
	await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.actorId}, ${input.actorRole},
      ${`Resolved: ${text(input.resolution)}`.slice(0, 5e3)}, false
    )
  `;
}
var staffRolesCatalogFn_createServerFn_handler = createServerRpc({
	id: "465781793f23e85b71f1e47b43ea9ab586df766856fdcf0445374f95712fce0f",
	name: "staffRolesCatalogFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => staffRolesCatalogFn.__executeServer(opts));
var staffRolesCatalogFn = createServerFn({ method: "GET" }).handler(staffRolesCatalogFn_createServerFn_handler, async () => STAFF_ROLES);
var staffListFn_createServerFn_handler = createServerRpc({
	id: "0317a59d86b7ff96fb1e67a04dd36e17dc1aaf148c3c68ca52322cd87695815b",
	name: "staffListFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => staffListFn.__executeServer(opts));
var staffListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(staffListFn_createServerFn_handler, async ({ context }) => {
	await requireStaff(context.userId, ["admin", "super_admin"]);
	return listStaffMembers();
});
var staffUpdateFn_createServerFn_handler = createServerRpc({
	id: "8a511fda0c3ee637d2b84133c28fd71ad7a409cd5d3bde49df9d7f60fa5ba7ee",
	name: "staffUpdateFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => staffUpdateFn.__executeServer(opts));
var staffUpdateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(staffUpdateFn_createServerFn_handler, async ({ context, data }) => {
	await requireStaff(context.userId, ["admin", "super_admin"]);
	if (data.targetId === context.userId) throw new Error("You cannot change your own role here.");
	await updateStaffProfile(data);
	return "Staff member updated.";
});
var supportTicketsFn_createServerFn_handler = createServerRpc({
	id: "95c2e0d5135203fcfb289d1e2b11eaf45cc7749f145e6bb92383c9b162311511",
	name: "supportTicketsFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportTicketsFn.__executeServer(opts));
var supportTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(supportTicketsFn_createServerFn_handler, async ({ context }) => {
	const role = await requireStaff(context.userId, [
		"support",
		"technical",
		"accountant",
		"admin",
		"super_admin",
		"editor",
		"marketer"
	]);
	context.userId;
	if (role === "support") return listSupportTickets({ limit: 80 });
	if (role === "technical") return listSupportTickets({
		escalatedTo: "technical",
		limit: 80
	});
	if (role === "accountant") return listSupportTickets({
		escalatedTo: "accountant",
		limit: 80
	});
	if (role === "marketer") return listSupportTickets({
		escalatedTo: "marketer",
		limit: 80
	});
	return listSupportTickets({ limit: 100 });
});
var supportTicketDetailFn_createServerFn_handler = createServerRpc({
	id: "7d19543d9b41a2de3409e106774ea75b03bc0047a7ade82e1180b2b5e72fb35c",
	name: "supportTicketDetailFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportTicketDetailFn.__executeServer(opts));
var supportTicketDetailFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((ticketId) => ticketId).handler(supportTicketDetailFn_createServerFn_handler, async ({ context, data }) => {
	await requireStaff(context.userId, [
		"support",
		"technical",
		"accountant",
		"admin",
		"super_admin",
		"editor",
		"marketer"
	]);
	const rows = await (await getSql())`select * from support_tickets where id = ${data}`;
	if (!rows[0]) throw new Error("Ticket not found.");
	const messages = await getTicketMessages(data, true);
	return {
		ticket: mapTicket(rows[0]),
		messages
	};
});
var supportCreateTicketFn_createServerFn_handler = createServerRpc({
	id: "a1e944e2e4fe54be52beca67c66346e6f5864df6c94fc2dad8f68a1ddd12f4b8",
	name: "supportCreateTicketFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportCreateTicketFn.__executeServer(opts));
var supportCreateTicketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(supportCreateTicketFn_createServerFn_handler, async ({ context, data }) => {
	return {
		id: await createSupportTicket({
			userId: context.userId,
			...data
		}),
		message: "Support ticket submitted."
	};
});
var supportReplyFn_createServerFn_handler = createServerRpc({
	id: "351ba4144f08785ca526ee23e46a7eda6216ff0fee2fd333068e4e9e7a976452",
	name: "supportReplyFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportReplyFn.__executeServer(opts));
var supportReplyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(supportReplyFn_createServerFn_handler, async ({ context, data }) => {
	const role = await requireStaff(context.userId, [
		"support",
		"technical",
		"accountant",
		"admin",
		"super_admin",
		"editor",
		"marketer"
	]);
	await replyToTicket({
		ticketId: data.ticketId,
		authorId: context.userId,
		authorRole: role,
		body: data.body,
		isInternal: data.isInternal,
		status: data.status
	});
	return "Reply saved.";
});
var supportAssignFn_createServerFn_handler = createServerRpc({
	id: "e7b61e2fbe083d4ea5089d99b3a5016632c45e51adba316b3b3461c585f7ef36",
	name: "supportAssignFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportAssignFn.__executeServer(opts));
var supportAssignFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(supportAssignFn_createServerFn_handler, async ({ context, data }) => {
	await requireStaff(context.userId, [
		"support",
		"admin",
		"super_admin"
	]);
	await assignTicket(data.ticketId, context.userId);
	return "Ticket assigned to you.";
});
var supportEscalateFn_createServerFn_handler = createServerRpc({
	id: "bb0e3d6e21115ac6d14225baf79403c740527af440a324f719916ab03e89a944",
	name: "supportEscalateFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportEscalateFn.__executeServer(opts));
var supportEscalateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(supportEscalateFn_createServerFn_handler, async ({ context, data }) => {
	const role = await requireStaff(context.userId, [
		"support",
		"admin",
		"super_admin",
		"editor"
	]);
	await escalateTicket({
		ticketId: data.ticketId,
		department: data.department,
		note: data.note,
		actorId: context.userId,
		actorRole: role
	});
	return `Escalated to ${data.department}.`;
});
var supportResolveFn_createServerFn_handler = createServerRpc({
	id: "06d52c2042f1bff4e5c2a7f5957a4fea2a5720819116e6bc65db0f70f950da4b",
	name: "supportResolveFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => supportResolveFn.__executeServer(opts));
var supportResolveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(supportResolveFn_createServerFn_handler, async ({ context, data }) => {
	const role = await requireStaff(context.userId, [
		"support",
		"technical",
		"accountant",
		"admin",
		"super_admin"
	]);
	await resolveTicket({
		ticketId: data.ticketId,
		resolution: data.resolution,
		actorId: context.userId,
		actorRole: role
	});
	return "Ticket resolved.";
});
var mySupportTicketsFn_createServerFn_handler = createServerRpc({
	id: "164c03c0e152e547577481c5eabfe573ba2658b7951c7b44eacad978dd06ed42",
	name: "mySupportTicketsFn",
	filename: "src/lib/news/staff.ts"
}, (opts) => mySupportTicketsFn.__executeServer(opts));
var mySupportTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(mySupportTicketsFn_createServerFn_handler, async ({ context }) => {
	return (await (await getSql())`
      select * from support_tickets where user_id = ${context.userId}
      order by updated_at desc limit 30
    `).map((r) => mapTicket(r));
});
//#endregion
export { mySupportTicketsFn_createServerFn_handler, staffListFn_createServerFn_handler, staffRolesCatalogFn_createServerFn_handler, staffUpdateFn_createServerFn_handler, supportAssignFn_createServerFn_handler, supportCreateTicketFn_createServerFn_handler, supportEscalateFn_createServerFn_handler, supportReplyFn_createServerFn_handler, supportResolveFn_createServerFn_handler, supportTicketDetailFn_createServerFn_handler, supportTicketsFn_createServerFn_handler };

//# sourceMappingURL=staff-BOvC82gW.js.map