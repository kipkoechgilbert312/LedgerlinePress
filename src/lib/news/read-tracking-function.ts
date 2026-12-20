import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./read-tracking.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const startReadSessionFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const s = await srv();
    return s.startReadSession({
      articleId: String(data?.articleId || ""),
      visitorKey: String(data?.visitorKey || "").slice(0, 80),
      ip: s.ipFromRequest(req),
      userId: "",
      isProxy: s.isProxyRequest(req),
      jsEnabled: true,
    });
  });

export const readHeartbeatFn = createServerFn({ method: "POST" })
  .validator((d: any) => d)
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const s = await srv();
    return s.recordHeartbeat({
      sessionId: String(data?.sessionId || ""),
      visitorKey: String(data?.visitorKey || "").slice(0, 80),
      ip: s.ipFromRequest(req),
      visible: data?.visible === true,
      focused: data?.focused === true,
      scrollPct: Number(data?.scrollPct) || 0,
    });
  });

export const getArticleReadStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const sql = (await import("@/lib/db")).getSql;
    const db = await sql();
    const rows = await db.query(
      `select a.author_id, p.role from articles a left join profiles p on p.user_id = $2 where a.id = $1 limit 1`,
      [String(data?.articleId || ""), uid(context)],
    );
    const r: any = rows[0];
    if (!r) throw new Error("Article not found.");
    const staff = ["admin", "super_admin", "editor"].includes(String(r.role || "").toLowerCase());
    if (!staff && String(r.author_id) !== uid(context)) throw new Error("Not authorised.");
    return (await srv()).articleReadStats(String(data?.articleId || ""));
  });
