import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const ctxUser = (context: unknown) => String((context as any)?.userId || "");

/** Admin: the full financial position, the journal and the settings. */
export const finPositionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./fin-ledger.server");
    // Admins only: this returns the whole financial position.
    const { getSql } = await import("@/lib/db");
    await (await getSql()).query(`select fin_require_admin($1)`, [ctxUser(context)]);
    const [position, journal, settings] = await Promise.all([
      mod.financialPosition(),
      mod.recentJournal(60),
      mod.getFinSettings(),
    ]);
    return { position, journal, settings };
  });

export const finDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { target: string; kes: number; reference: string; note?: string }) => ({
    target: String(d?.target ?? "").slice(0, 40),
    kes: Number(d?.kes) || 0,
    reference: String(d?.reference ?? "").slice(0, 120),
    note: String(d?.note ?? "").slice(0, 200),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.recordDeposit(ctxUser(context), data.target, data.kes, data.reference, data.note);
  });

export const finRevenueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { kes: number; reference: string; note?: string }) => ({
    kes: Number(d?.kes) || 0,
    reference: String(d?.reference ?? "").slice(0, 120),
    note: String(d?.note ?? "").slice(0, 200),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.recordRevenue(ctxUser(context), data.kes, data.reference, data.note);
  });

export const finAllocateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { kes: number; reference: string }) => ({
    kes: Number(d?.kes) || 0,
    reference: String(d?.reference ?? "").slice(0, 120),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.allocateRevenue(ctxUser(context), data.kes, data.reference);
  });

export const finTransferFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { from: string; to: string; kes: number; reference: string }) => ({
    from: String(d?.from ?? "").slice(0, 40),
    to: String(d?.to ?? "").slice(0, 40),
    kes: Number(d?.kes) || 0,
    reference: String(d?.reference ?? "").slice(0, 120),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.transferFunds(ctxUser(context), data.from, data.to, data.kes, data.reference);
  });

export const finSaveSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: Record<string, number>) => d || {})
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.saveFinSettings(ctxUser(context), data);
  });

export const finComplianceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    await (await getSql()).query(`select fin_require_admin($1)`, [ctxUser(context)]);
    const mod = await import("./fin-ledger.server");
    return mod.getCompliance();
  });

export const finConfirmComplianceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { area: string; basis: string; advisorReference?: string; notes?: string }) => ({
    area: String(d?.area ?? "").slice(0, 20),
    basis: String(d?.basis ?? "").slice(0, 30),
    advisorReference: String(d?.advisorReference ?? "").slice(0, 120),
    notes: String(d?.notes ?? "").slice(0, 1000),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.confirmCompliance((context as any).userId, data.area, data.basis, data.advisorReference, data.notes);
  });

export const finRevokeComplianceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { area: string; reason: string }) => ({
    area: String(d?.area ?? "").slice(0, 20),
    reason: String(d?.reason ?? "").slice(0, 300),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./fin-ledger.server");
    return mod.revokeCompliance((context as any).userId, data.area, data.reason);
  });

