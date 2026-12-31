/** Customer side of support tickets. Every query is scoped to the signed-in user. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function mine(context: unknown, ticketId?: string) {
  const user = (context as { userId?: string }).userId;
  if (!user) throw new Error("Sign in first.");
  const sql = await getSql();
  if (ticketId !== undefined) {
    const t = await sql`select status from support_tickets where id = ${ticketId} and user_id = ${user}`;
    if (!t.length) throw new Error("Ticket not found.");
    return { user, sql, status: String(t[0]?.status) };
  }
  return { user, sql, status: "" };
}

export const myThreadsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { user, sql } = await mine(context);
    return await sql`select id, subject, status from support_tickets where user_id = ${user} order by updated_at desc limit 30`;
  });

export const myThreadFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await mine(context, data.id);
    const { getTicketMessages } = await import("./staff");
    // false: internal staff notes are never returned
    return (await getTicketMessages(data.id, false)).map((m: any) => ({
      id: String(m.id), body: String(m.body), staff: (m.author_role ?? m.authorRole) !== "customer",
    }));
  });

export const sendMyTicketFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; subject?: string; body: string }) => d)
  .handler(async ({ context, data: d }) => {
    const { user, sql, status } = await mine(context, d.id);
    const body = String(d.body || "").trim();
    if (body.length < 5) throw new Error("Write a short message.");
    const recent = await sql`select count(*)::int as c from support_ticket_messages where author_id = ${user} and created_at > now() - interval '1 hour'`;
    if (Number(recent[0]?.c) >= 20) throw new Error("Too many messages. Try again later.");
    const { createSupportTicket, replyToTicket } = await import("./staff");
    if (d.id) {
      if (status === "closed") throw new Error("This ticket is closed. Open a new one.");
      await replyToTicket({ ticketId: d.id, authorId: user, authorRole: "customer", body, status: "open" });
    } else {
      const subject = String(d.subject || "").trim();
      if (subject.length < 3) throw new Error("Enter a subject.");
      const email = String((await sql`select email from "user" where id = ${user}`)[0]?.email || "");
      await createSupportTicket({ userId: user, email, subject, body, category: "advertising" });
    }
    return { ok: true };
  });
