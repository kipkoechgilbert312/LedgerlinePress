import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

async function q(text: string, params: unknown[] = []): Promise<any[]> {
  const { getSql } = await import("@/lib/db");
  const db: any = await getSql();
  return db.unsafe ? db.unsafe(text, params) : db.query(text, params);
}
async function admin(context: any) {
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [context.userId || ""]);
  if (!["admin", "super_admin"].includes(rows[0]?.role)) throw new Error("Admins only.");
}

export const partnersListFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await admin(context);
    return {
      partners: await q(`select * from seo_partners order by name limit 200`),
      research: await q(`select * from seo_research order by id desc limit 50`),
    };
  });

export const partnerSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: number; name: string; email: string; status: string; notes: string }) => d)
  .handler(async ({ data, context }) => {
    await admin(context);
    if (!data.name.trim()) throw new Error("Name is required.");
    const v = [data.name.slice(0, 160), data.email.slice(0, 200), data.status.slice(0, 20), data.notes.slice(0, 2000)];
    if (data.id) await q(`update seo_partners set name=$1, email=$2, status=$3, notes=$4 where id=$5`, [...v, data.id]);
    else await q(`insert into seo_partners (name,email,status,notes) values ($1,$2,$3,$4)`, v);
    return { ok: true };
  });

export const researchSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: number; title: string; body: string }) => d)
  .handler(async ({ data, context }) => {
    await admin(context);
    if (!data.title.trim()) throw new Error("Title is required.");
    const v = [data.title.slice(0, 200), data.body.slice(0, 20000)];
    if (data.id) await q(`update seo_research set title=$1, body=$2 where id=$3`, [...v, data.id]);
    else await q(`insert into seo_research (title,body) values ($1,$2)`, v);
    return { ok: true };
  });

/** Totals only: no employer names or contact details leave the database. */
export const jobFiguresFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((months: number) => Math.min(24, Math.max(1, Math.floor(Number(months) || 3))))
  .handler(async ({ data, context }) => {
    await admin(context);
    const jobs = await q(
      `select distinct on (j.company_id, lower(j.title)) coalesce(c.name,'Uncategorised') as category,
         j.employment_type as type, (j.salary_min > 0 or j.salary_max > 0) as paid, to_jsonb(j)->>'skills' as skills
       from jobs j left join job_categories c on c.id = j.category_id
       where j.status in ('published','closed')
         and coalesce(j.published_at, j.created_at) > now() - make_interval(months => $1::int)
       order by j.company_id, lower(j.title)`, [data]);
    const top = (values: string[]) => {
      const n = new Map<string, number>();
      for (const v of values) n.set(v, (n.get(v) || 0) + 1);
      return [...n].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, c]) => `${k} (${c})`).join(", ") || "none recorded";
    };
    return [
      `Job adverts on LedgerlinePress, last ${data} months: ${jobs.length} (repeat listings removed).`,
      `Categories: ${top(jobs.map((j) => j.category))}`,
      `Work types: ${top(jobs.map((j) => j.type))}`,
      `Stating pay: ${jobs.filter((j) => j.paid).length} of ${jobs.length}`,
      `Skills: ${top(jobs.flatMap((j) => String(j.skills || "").toLowerCase().split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)))}`,
      jobs.length < 100 ? "Caution: small sample. Widen the period before drawing conclusions." : "Limit: online adverts are not the whole job market.",
    ].join("\n");
  });

export const partnerDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { kind: "partner" | "research"; id: number }) => d)
  .handler(async ({ data, context }) => {
    await admin(context);
    await q(`delete from ${data.kind === "partner" ? "seo_partners" : "seo_research"} where id = $1`, [data.id]);
    return { ok: true };
  });
