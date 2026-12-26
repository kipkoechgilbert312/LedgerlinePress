import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

async function assertStaff(userId: string) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${userId} limit 1`;
  const role = String(me[0]?.role || "");
  if (!["admin", "super_admin", "editor"].includes(role)) throw new Error("Staff only");
}

const str = (v: unknown, max: number) => String(v ?? "").slice(0, max);

/** Customer: order status for their own order (email must match). */
export const revampOrderStatusFn = createServerFn({ method: "POST" })
  .validator((d: { orderId: string; email: string }) => ({
    orderId: str(d?.orderId, 80),
    email: str(d?.email, 190),
  }))
  .handler(async ({ data }) => {
    const mod = await import("./revamp-orders.server");
    return mod.revampOrderStatus(data.orderId, data.email);
  });

/** Customer: upload a CV after payment (for orders placed without one). */
export const submitRevampCvFn = createServerFn({ method: "POST" })
  .validator((d: { orderId: string; email: string; filename: string; mime: string; dataBase64: string }) => ({
    orderId: str(d?.orderId, 80),
    email: str(d?.email, 190),
    filename: str(d?.filename, 200),
    mime: str(d?.mime, 100),
    dataBase64: str(d?.dataBase64, 6_000_000),
  }))
  .handler(async ({ data }) => {
    const mod = await import("./revamp-orders.server");
    return mod.submitRevampCv(data);
  });

/** Staff: every order with an attachment, with customer email. Files shown only when paid. */
export const adminListRevampOrdersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaff((context as any).userId);
    const mod = await import("./revamp-orders.server");
    return mod.listRevampOrders();
  });

/** Staff: download one attachment (only for paid orders). */
export const adminGetRevampFileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { fileId: string }) => ({ fileId: str(d?.fileId, 80) }))
  .handler(async ({ context, data }) => {
    await assertStaff((context as any).userId);
    const mod = await import("./revamp-orders.server");
    return mod.getRevampFile(data.fileId);
  });

/** Customer: place an order, with an optional CV for services that accept one. */
export const placeOrderWithCvFn = createServerFn({ method: "POST" })
  .validator((d: any) => {
    const f = d?.cvFile;
    return {
      serviceId: str(d?.serviceId, 80),
      customerName: str(d?.customerName, 160),
      customerEmail: str(d?.customerEmail, 190),
      customerPhone: str(d?.customerPhone, 40),
      brief: str(d?.brief, 2000),
      cvFile:
        f && typeof f === "object" && f.dataBase64
          ? { filename: str(f.filename, 200), mime: str(f.mime, 100), dataBase64: str(f.dataBase64, 6_000_000) }
          : null,
    };
  })
  .handler(async ({ data }) => {
    const mod = await import("./revamp-orders.server");
    return mod.placeOrderWithCv(data);
  });
