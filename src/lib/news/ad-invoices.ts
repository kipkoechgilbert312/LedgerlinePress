/** Invoices and receipts for priced advertiser campaigns. A paid invoice never changes. */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export const listAdInvoicesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { all?: boolean }) => d)
  .handler(async ({ context, data }) => {
    const user = (context as { userId?: string }).userId;
    if (!user) throw new Error("Sign in first.");
    const sql = await getSql();
    if (data.all) {
      const role = await sql`select role from profiles where user_id = ${user} limit 1`;
      if (!["admin", "super_admin"].includes(String(role[0]?.role))) throw new Error("Admins only.");
    }
    // issue invoices for amounts now due or paid; update only unpaid ones
    await sql`
      insert into ad_invoices (ad_id, user_id, business_name, contact_email, description, amount_cents, paid_at, payment_ref)
      select a.id, a.advertiser_user_id, coalesce(p.business_name, a.advertiser_name), coalesce(p.contact_email, ''),
        a.title, a.price_cents, a.paid_at, case when a.paid_at is null then '' else a.payment_ref end
      from house_ads a left join advertiser_profiles p on p.user_id = a.advertiser_user_id
      where a.advertiser_user_id <> '' and a.price_cents > 0 and (a.status = 'awaiting_payment' or a.paid_at is not null)
      on conflict (ad_id) do update set amount_cents = excluded.amount_cents, paid_at = excluded.paid_at,
        payment_ref = excluded.payment_ref, description = excluded.description
      where ad_invoices.paid_at is null`;
    const all = Boolean(data.all);
    return await sql`
      select i.number, i.business_name, i.contact_email, i.description, i.amount_cents, i.payment_ref,
        to_char(i.issued_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD') as issued,
        to_char(i.paid_at at time zone 'Africa/Nairobi', 'YYYY-MM-DD HH24:MI') as paid,
        (i.paid_at is null and coalesce(a.status, 'deleted') <> 'awaiting_payment') as void
      from ad_invoices i left join house_ads a on a.id = i.ad_id
      where (${all}::boolean or i.user_id = ${user}) order by i.number desc limit 500`;
  });
