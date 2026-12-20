/** Thin re-exports so function layer can gate scan without circular imports */
export async function requireStaffProxy(context: any) {
  const mod = await import("./content-intelligence.server");
  // listRevivalActions enforces staff — reuse overview gate
  await mod.runIntelligenceOverview(context);
}

export async function scanRevivalOpportunities(data?: { limit?: number; minAgeDays?: number }) {
  const mod = await import("./content-intelligence.server");
  return mod.scanRevivalOpportunities(data);
}
