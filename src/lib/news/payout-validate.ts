/**
 * Validate that the name on the profile roughly matches the M-Pesa / bank account name
 * before allowing automatic payout. Heuristic — admin can still override.
 */
export function namesMatch(profileName: string, paymentName: string): { ok: boolean; reason: string } {
  const a = normalize(profileName);
  const b = normalize(paymentName);
  if (!a || !b) return { ok: false, reason: "Missing name on profile or payment details." };
  if (a === b) return { ok: true, reason: "Exact match." };
  // Token overlap
  const ta = new Set(a.split(" ").filter((t) => t.length > 1));
  const tb = new Set(b.split(" ").filter((t) => t.length > 1));
  let overlap = 0;
  for (const t of ta) if (tb.has(t)) overlap++;
  const ratio = overlap / Math.max(ta.size, tb.size);
  if (ratio >= 0.5) return { ok: true, reason: `Partial match (${Math.round(ratio * 100)}%).` };
  return { ok: false, reason: `Name mismatch: profile “${profileName}” vs payment “${paymentName}”.` };
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
