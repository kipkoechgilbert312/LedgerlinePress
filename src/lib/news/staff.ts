/**
 * Staff roles, duties, and customer-care / support tickets.
 * Roles are assigned by admin; each role sees a tailored desk.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** All assignable roles (admin-facing labels + default duties). */
export const STAFF_ROLES = [
  { id: "super_admin", label: "Super admin", department: "Leadership", duties: "Full control of the platform, staff, and settings." },
  { id: "admin", label: "Admin", department: "Leadership", duties: "Site settings, rates, ads, payroll approval, staff and contributor oversight." },
  { id: "editor", label: "Editor", department: "Newsroom", duties: "Review queue, approve stories, moderate comments, competitions." },
  { id: "accountant", label: "Accountant", department: "Finance", duties: "Payroll, payouts, float balances, claims, savings withdrawals." },
  { id: "support", label: "Customer care", department: "Support", duties: "Answer members, fix registration issues, escalate to other teams." },
  { id: "technical", label: "Technical", department: "Engineering", duties: "System health, escalated technical tickets, integrations." },
  { id: "marketer", label: "Marketer", department: "Growth", duties: "Ads, affiliates, campaigns, sponsored inventory." },
  { id: "author", label: "Author", department: "Newsroom", duties: "Write and submit stories, earn from published work." },
  { id: "career_adviser", label: "Career adviser", department: "Contributors", duties: "Publish career advice in allowed categories; earn when LedgerlinePress enables monetization." },
  { id: "football_analyst", label: "Football analyst", department: "Contributors", duties: "Publish football analysis in allowed categories; earn when LedgerlinePress enables monetization." },
  { id: "columnist", label: "Columnist", department: "Contributors", duties: "Opinion and column content in allowed categories." },
  { id: "specialist", label: "Specialist", department: "Contributors", duties: "Topic specialist (admin sets categories and review rules)." },
  { id: "recipe_chef", label: "Recipe chef", department: "Contributors", duties: "Publish structured recipes (ingredients, steps, times) optimised for Google Recipe results." },
  { id: "subscriber", label: "Subscriber", department: "Public", duties: "Read, comment, referrals." },
] as const;

/** Roles that publish content like authors (desk Stories + Earnings + Performance). */
export const CONTRIBUTOR_ROLE_IDS = [
  "author",
  "career_adviser",
  "football_analyst",
  "columnist",
  "specialist",
  "recipe_chef",
] as const;

export function isContributorRole(role: string): boolean {
  return (CONTRIBUTOR_ROLE_IDS as readonly string[]).includes(role);
}

export type StaffRoleId = (typeof STAFF_ROLES)[number]["id"];

export const STAFF_ROLE_IDS = STAFF_ROLES.map((r) => r.id);

export function isStaffRole(role: string): boolean {
  return ["super_admin", "admin", "editor", "accountant", "support", "technical", "marketer"].includes(role);
}

export function isAdminLike(role: string): boolean {
  return role === "admin" || role === "super_admin";
}

/** Desk tabs per role (order matters). */
export function deskTabsForRole(role: string, opts?: { authorsCanPostJobs?: boolean }): string[] {
  // Authors create content — Jobs is employer territory unless admin enables authors_can_post_jobs.
  const writerBase = [
    "Overview", "Stories", "Performance", "Earnings", "Comments", "Payouts",
    "Referrals", "Notifications", "Messages", "Subscriptions", "My topics",
  ];
  const writerWithJobs = [
    "Overview", "Stories", "Performance", "Jobs", "Earnings", "Comments", "Payouts",
    "Referrals", "Notifications", "Messages", "Subscriptions", "My topics",
  ];
  const staffWriter = writerWithJobs;
  const writer = staffWriter;
  switch (role) {
    case "super_admin":
      return [
        ...writer,
        "CMS", "Entertainment", "Discovery", "Intelligence", "Editorial", "Recipes kitchen", "Ranking", "Social networks", "Queue", "Graphics", "People", "Employers", "Contributors", "Breaking", "Polls", "Magazine", "Staff", "Rates", "Pages", "Advertising", "Payroll",
        "Competitions", "Sample CVs", "Analytics", "Float", "Services", "Claims", "Affiliates", "Social",
        "Finance", "Activity", "Setup", "Wealth / Savings", "Support", "Reader earn", "Community", "Typography", "Profile", "Settings", "Security", "System",
        "Super admin",
      ];
    case "admin":
      return [
        ...writer,
        "CMS", "Entertainment", "Discovery", "Intelligence", "Editorial", "Recipes kitchen", "Ranking", "Social networks", "Queue", "Graphics", "People", "Employers", "Contributors", "Breaking", "Polls", "Magazine", "Staff", "Rates", "Pages", "Advertising", "Payroll",
        "Competitions", "Sample CVs", "Analytics", "Float", "Services", "Claims", "Affiliates", "Social",
        "Finance", "Activity", "Setup", "Wealth / Savings", "Support", "Reader earn", "Community", "Typography", "Profile", "Settings", "Security", "System",
      ];
    case "editor":
      return [...writer, "Entertainment", "Discovery", "Graphics", "Queue", "People", "Magazine", "Competitions", "Sample CVs", "Recipes kitchen", "Support"];
    case "accountant":
      return ["Overview", "Payroll", "Float", "Claims", "Wealth / Savings", "Support", "Notifications", "Messages"];
    case "support":
      return ["Overview", "Support", "People", "Notifications", "Messages"];
    case "technical":
      return ["Overview", "Support", "System", "Security", "Notifications", "Messages"];
    case "marketer":
      return ["Overview", "Advertising", "Affiliates", "Analytics", "Services", "Notifications", "Messages"];
    case "author":
    case "career_adviser":
    case "football_analyst":
    case "columnist":
    case "specialist":
    case "recipe_chef":
      return opts?.authorsCanPostJobs ? writerWithJobs : writerBase;
    case "subscriber":
    case "employer":
      return ["Overview", "Jobs", "Sample CVs", "Notifications", "Messages", "Profile"];
    default:
      return ["Overview", "Referrals", "Messages", "Reader earn"];
  }
}

async function requireStaff(userId: string, roles: string[]) {
  const sql = await getSql();
  const rows = await sql`select role, status from profiles where user_id = ${userId}`;
  const role = text(rows[0]?.role);
  const status = text(rows[0]?.status);
  if (status === "blocked") throw new Error("This account is disabled.");
  if (!roles.includes(role) && !isAdminLike(role)) throw new Error("You do not have access.");
  return role;
}

export type SupportTicket = {
  id: string;
  userId: string;
  email: string;
  subject: string;
  body: string;
  category: string;
  status: string;
  priority: string;
  assignedTo: string;
  escalatedTo: string;
  escalationNote: string;
  resolution: string;
  createdAt: string;
  updatedAt: string;
};

export type TicketMessage = {
  id: string;
  ticketId: string;
  authorId: string;
  authorRole: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
};

function mapTicket(r: Record<string, any>): SupportTicket {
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
    updatedAt: text(r.updated_at),
  };
}

export async function listStaffMembers() {
  const sql = await getSql();
  const rows = await sql`
    select p.user_id, p.display_name, p.handle, p.role, p.status,
           coalesce(p.staff_title, '') as staff_title,
           coalesce(p.staff_duties, '') as staff_duties,
           coalesce(p.staff_department, '') as staff_department,
           u.email
    from profiles p
    left join "user" u on u.id = p.user_id
    where p.role in ('super_admin','admin','editor','accountant','support','technical','marketer')
    order by p.role, p.display_name
  `;
  return rows.map((r: Record<string, any>) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name),
    handle: text(r.handle),
    email: text(r.email),
    role: text(r.role),
    status: text(r.status),
    staffTitle: text(r.staff_title),
    staffDuties: text(r.staff_duties),
    staffDepartment: text(r.staff_department),
  }));
}

export async function updateStaffProfile(input: {
  targetId: string;
  role: string;
  status: string;
  staffTitle?: string;
  staffDuties?: string;
  staffDepartment?: string;
}) {
  if (!STAFF_ROLE_IDS.includes(input.role as StaffRoleId)) throw new Error("Unknown role.");
  if (input.status !== "active" && input.status !== "blocked") throw new Error("Status must be active or blocked.");
  const sql = await getSql();
  const def = STAFF_ROLES.find((r) => r.id === input.role);
  await sql`
    update profiles set
      role = ${input.role},
      status = ${input.status},
      staff_title = ${text(input.staffTitle ?? def?.label ?? "").slice(0, 80)},
      staff_duties = ${text(input.staffDuties ?? def?.duties ?? "").slice(0, 2000)},
      staff_department = ${text(input.staffDepartment ?? def?.department ?? "").slice(0, 80)},
      application_status = case when ${input.role} = 'subscriber' then application_status else 'approved' end
    where user_id = ${input.targetId}
  `;
}

export async function createSupportTicket(input: {
  userId?: string;
  email: string;
  subject: string;
  body: string;
  category?: string;
  priority?: string;
}): Promise<string> {
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into support_tickets (id, user_id, email, subject, body, category, priority, status)
    values (
      ${id}, ${input.userId || null}, ${text(input.email).slice(0, 120)},
      ${text(input.subject).slice(0, 200)}, ${text(input.body).slice(0, 5000)},
      ${text(input.category || "general").slice(0, 40)},
      ${["low", "normal", "high", "urgent"].includes(text(input.priority)) ? text(input.priority) : "normal"},
      'open'
    )
  `;
  await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (${crypto.randomUUID()}, ${id}, ${input.userId || null}, 'customer', ${text(input.body).slice(0, 5000)}, false)
  `;
  return id;
}

export async function listSupportTickets(opts?: {
  status?: string;
  assignedTo?: string;
  escalatedTo?: string;
  limit?: number;
}) {
  const sql = await getSql();
  const lim = Math.min(200, Math.max(1, opts?.limit || 50));
  let rows: Record<string, any>[];
  if (opts?.status) {
    rows = (await sql`
      select * from support_tickets where status = ${opts.status}
      order by updated_at desc limit ${lim}
    `) as any;
  } else if (opts?.assignedTo) {
    rows = (await sql`
      select * from support_tickets where assigned_to = ${opts.assignedTo}
      order by updated_at desc limit ${lim}
    `) as any;
  } else if (opts?.escalatedTo) {
    rows = (await sql`
      select * from support_tickets where escalated_to = ${opts.escalatedTo} and status = 'escalated'
      order by updated_at desc limit ${lim}
    `) as any;
  } else {
    rows = (await sql`select * from support_tickets order by updated_at desc limit ${lim}`) as any;
  }
  return rows.map(mapTicket);
}

export async function getTicketMessages(ticketId: string, includeInternal: boolean) {
  const sql = await getSql();
  const rows = includeInternal
    ? await sql`select * from support_ticket_messages where ticket_id = ${ticketId} order by created_at`
    : await sql`select * from support_ticket_messages where ticket_id = ${ticketId} and is_internal = false order by created_at`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    ticketId: text(r.ticket_id),
    authorId: text(r.author_id),
    authorRole: text(r.author_role),
    body: text(r.body),
    isInternal: r.is_internal === true || r.is_internal === "t",
    createdAt: text(r.created_at),
  }));
}

export async function replyToTicket(input: {
  ticketId: string;
  authorId: string;
  authorRole: string;
  body: string;
  isInternal?: boolean;
  status?: string;
}) {
  const sql = await getSql();
  await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.authorId},
      ${text(input.authorRole).slice(0, 30)}, ${text(input.body).slice(0, 5000)},
      ${Boolean(input.isInternal)}
    )
  `;
  const status = input.status ? text(input.status) : null;
  if (status) {
    await sql`update support_tickets set status = ${status}, updated_at = now() where id = ${input.ticketId}`;
  } else {
    await sql`update support_tickets set updated_at = now() where id = ${input.ticketId}`;
  }
}

export async function assignTicket(ticketId: string, staffUserId: string) {
  const sql = await getSql();
  await sql`
    update support_tickets
    set assigned_to = ${staffUserId}, status = 'in_progress', updated_at = now()
    where id = ${ticketId}
  `;
}

export async function escalateTicket(input: {
  ticketId: string;
  department: string;
  note: string;
  actorId: string;
  actorRole: string;
}) {
  const sql = await getSql();
  const dept = text(input.department).slice(0, 40);
  await sql`
    update support_tickets
    set status = 'escalated',
        escalated_to = ${dept},
        escalation_note = ${text(input.note).slice(0, 1000)},
        updated_at = now()
    where id = ${input.ticketId}
  `;
  await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.actorId}, ${input.actorRole},
      ${`Escalated to ${dept}: ${text(input.note)}`.slice(0, 5000)}, true
    )
  `;
}

export async function resolveTicket(input: {
  ticketId: string;
  resolution: string;
  actorId: string;
  actorRole: string;
}) {
  const sql = await getSql();
  await sql`
    update support_tickets
    set status = 'resolved',
        resolution = ${text(input.resolution).slice(0, 2000)},
        updated_at = now()
    where id = ${input.ticketId}
  `;
  await sql`
    insert into support_ticket_messages (id, ticket_id, author_id, author_role, body, is_internal)
    values (
      ${crypto.randomUUID()}, ${input.ticketId}, ${input.actorId}, ${input.actorRole},
      ${`Resolved: ${text(input.resolution)}`.slice(0, 5000)}, false
    )
  `;
}

// ---------- Server functions ----------

export const staffRolesCatalogFn = createServerFn({ method: "GET" }).handler(async () => STAFF_ROLES);

export const staffListFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff((context as any).userId, ["admin", "super_admin"]);
    return listStaffMembers();
  });

export const staffUpdateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    targetId: string; role: string; status: string;
    staffTitle?: string; staffDuties?: string; staffDepartment?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    await requireStaff((context as any).userId, ["admin", "super_admin"]);
    if (data.targetId === (context as any).userId) throw new Error("You cannot change your own role here.");
    await updateStaffProfile(data);
    return "Staff member updated.";
  });

export const supportTicketsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const role = await requireStaff((context as any).userId, [
      "support", "technical", "accountant", "admin", "super_admin", "editor", "marketer",
    ]);
    const userId = (context as any).userId as string;
    if (role === "support") return listSupportTickets({ limit: 80 });
    if (role === "technical") return listSupportTickets({ escalatedTo: "technical", limit: 80 });
    if (role === "accountant") return listSupportTickets({ escalatedTo: "accountant", limit: 80 });
    if (role === "marketer") return listSupportTickets({ escalatedTo: "marketer", limit: 80 });
    return listSupportTickets({ limit: 100 });
  });

export const supportTicketDetailFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((ticketId: string) => ticketId)
  .handler(async ({ context, data }) => {
    await requireStaff((context as any).userId, [
      "support", "technical", "accountant", "admin", "super_admin", "editor", "marketer",
    ]);
    const sql = await getSql();
    const rows = await sql`select * from support_tickets where id = ${data}`;
    if (!rows[0]) throw new Error("Ticket not found.");
    const messages = await getTicketMessages(data, true);
    return { ticket: mapTicket(rows[0] as Record<string, any>), messages };
  });

export const supportCreateTicketFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { email: string; subject: string; body: string; category?: string; priority?: string }) => input)
  .handler(async ({ context, data }) => {
    const id = await createSupportTicket({
      userId: (context as any).userId,
      ...data,
    });
    return { id, message: "Support ticket submitted." };
  });

export const supportReplyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    ticketId: string; body: string; isInternal?: boolean; status?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const role = await requireStaff((context as any).userId, [
      "support", "technical", "accountant", "admin", "super_admin", "editor", "marketer",
    ]);
    await replyToTicket({
      ticketId: data.ticketId,
      authorId: (context as any).userId,
      authorRole: role,
      body: data.body,
      isInternal: data.isInternal,
      status: data.status,
    });
    if (!data.isInternal) {
      // the account email, not the address typed into the ticket form
      const sql = await getSql();
      const to = (await sql`select u.email, t.subject from support_tickets t join "user" u on u.id = t.user_id where t.id = ${data.ticketId}`)[0];
      if (to?.email) {
        const { sendAuthEmail } = await import("@/lib/auth/send-auth-email");
        await sendAuthEmail({ template: { key: "support_reply", vars: { ticket: String(to.subject) } }, to: String(to.email), subject: "Support replied to your ticket", text: `There is a new reply to "${String(to.subject)}". Sign in to read it.` });
      }
    }
    return "Reply saved.";
  });

export const supportAssignFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { ticketId: string }) => input)
  .handler(async ({ context, data }) => {
    await requireStaff((context as any).userId, ["support", "admin", "super_admin"]);
    await assignTicket(data.ticketId, (context as any).userId);
    return "Ticket assigned to you.";
  });

export const supportEscalateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { ticketId: string; department: string; note: string }) => input)
  .handler(async ({ context, data }) => {
    const role = await requireStaff((context as any).userId, [
      "support", "admin", "super_admin", "editor",
    ]);
    await escalateTicket({
      ticketId: data.ticketId,
      department: data.department,
      note: data.note,
      actorId: (context as any).userId,
      actorRole: role,
    });
    return `Escalated to ${data.department}.`;
  });

export const supportResolveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { ticketId: string; resolution: string }) => input)
  .handler(async ({ context, data }) => {
    const role = await requireStaff((context as any).userId, [
      "support", "technical", "accountant", "admin", "super_admin",
    ]);
    await resolveTicket({
      ticketId: data.ticketId,
      resolution: data.resolution,
      actorId: (context as any).userId,
      actorRole: role,
    });
    return "Ticket resolved.";
  });

export const mySupportTicketsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const userId = (context as any).userId as string;
    const rows = await sql`
      select * from support_tickets where user_id = ${userId}
      order by updated_at desc limit 30
    `;
    return rows.map((r: Record<string, any>) => mapTicket(r));
  });
