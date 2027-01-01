import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export const AUTH_SCREEN_FIELDS = [
  ["brand", "Brand name"], ["tagline", "Tagline"], ["registerTitle", "Create account headline"], ["registerText", "Create account message"],
  ["loginTitle", "Sign in headline"], ["loginText", "Sign in message"], ["trust", "Trust points (one per line)"], ["loginTab", "Sign in tab"], ["registerTab", "Create account tab"],
  ["chooseLabel", "Account chooser label"], ["paidLabel", "Paid services label"],
] as const;
export type AuthScreen = Partial<Record<(typeof AUTH_SCREEN_FIELDS)[number][0], string>>;

export const authScreenFn = createServerFn({ method: "GET" }).handler(async (): Promise<AuthScreen> => {
  try {
    const sql = await getSql();
    return JSON.parse(String((await sql`select data from auth_screen where id = 1`)[0]?.data || "{}"));
  } catch {
    return {};
  }
});

export const saveAuthScreenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: AuthScreen) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const role = (await sql`select role from profiles where user_id = ${(context as { userId?: string }).userId}`)[0]?.role;
    if (!["admin", "super_admin"].includes(String(role))) throw new Error("Admins only.");
    const clean = JSON.stringify(Object.fromEntries(AUTH_SCREEN_FIELDS.map(([k]) => [k, String(data[k] ?? "").trim().slice(0, 400)])));
    await sql`insert into auth_screen (id, data) values (1, ${clean}) on conflict (id) do update set data = excluded.data, updated_at = now()`;
    return { ok: true };
  });

const readText = async (): Promise<Record<string, string>> => {
  const sql = await getSql();
  return JSON.parse(String((await sql`select data from auth_screen where id = 2`)[0]?.data || "{}"));
};

export const authTextFn = createServerFn({ method: "GET" }).handler(() => readText().catch(() => ({}) as Record<string, string>));

export const saveAuthTextFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { changes: Record<string, string> }) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const role = (await sql`select role from profiles where user_id = ${(context as { userId?: string }).userId}`)[0]?.role;
    if (!["admin", "super_admin"].includes(String(role))) throw new Error("Admins only.");
    const next = await readText();
    for (const [k, v] of Object.entries(data.changes || {}).slice(0, 500)) {
      const value = String(v).trim().slice(0, 600);
      if (value) next[k.slice(0, 600)] = value;
      else delete next[k];
    }
    const json = JSON.stringify(next);
    await sql`insert into auth_screen (id, data) values (2, ${json}) on conflict (id) do update set data = excluded.data, updated_at = now()`;
    return { ok: true };
  });

export const emailTextFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const role = (await sql`select role from profiles where user_id = ${(context as { userId?: string }).userId}`)[0]?.role;
    if (!["admin", "super_admin"].includes(String(role))) throw new Error("Admins only.");
    return JSON.parse(String((await sql`select data from auth_screen where id = 3`)[0]?.data || "{}")) as Record<string, string>;
  });

export const saveEmailTextFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { data: Record<string, string> }) => d)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const role = (await sql`select role from profiles where user_id = ${(context as { userId?: string }).userId}`)[0]?.role;
    if (!["admin", "super_admin"].includes(String(role))) throw new Error("Admins only.");
    for (const key of ["verify", "reset"]) {
      const body = String(data.data[`${key}.text`] || "").trim();
      if (body && !body.includes("{link}")) throw new Error("The verification and reset messages must keep {link}.");
    }
    const json = JSON.stringify(Object.fromEntries(Object.entries(data.data).slice(0, 20).map(([k, v]) => [k, String(v).trim().slice(0, 2000)])));
    await sql`insert into auth_screen (id, data) values (3, ${json}) on conflict (id) do update set data = excluded.data, updated_at = now()`;
    return { ok: true };
  });
