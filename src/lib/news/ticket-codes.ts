/**
 * Ticket codes: the code printed on a ticket and encoded in its QR code. Pure.
 *
 * New codes carry 80 random bits (10 bytes from the platform's cryptographic random source)
 * in 16 characters of a 32-character alphabet with no look-alikes (no 0, O, 1, I), grouped
 * as LL-XXXX-XXXX-XXXX-XXXX. Older codes (LL- followed by 10 hex characters) stay valid.
 */

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const NEW_RE = /^LL-?([A-HJ-NP-Z2-9]{4})-?([A-HJ-NP-Z2-9]{4})-?([A-HJ-NP-Z2-9]{4})-?([A-HJ-NP-Z2-9]{4})$/;
const LEGACY_RE = /^LL-?([0-9A-F]{10})$/;

export function ticketCodeFromBytes(bytes: Uint8Array): string {
  if (bytes.length < 10) throw new Error("A ticket code needs 10 random bytes.");
  let acc = 0;
  let bits = 0;
  let chars = "";
  for (let i = 0; i < 10; i++) {
    acc = ((acc << 8) | bytes[i]) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      chars += CODE_ALPHABET[(acc >> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  return `LL-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}-${chars.slice(12, 16)}`;
}

/** The canonical form of a typed or scanned code, or null when it is not a ticket code. */
export function normalizeTicketCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const s = input.trim().toUpperCase().replace(/\s+/g, "");
  const n = s.match(NEW_RE);
  if (n) return `LL-${n[1]}-${n[2]}-${n[3]}-${n[4]}`;
  const l = s.match(LEGACY_RE);
  if (l) return `LL-${l[1]}`;
  return null;
}
