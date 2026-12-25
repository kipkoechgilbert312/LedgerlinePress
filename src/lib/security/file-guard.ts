/**
 * Magic-byte (file signature) checks so renamed malware cannot pass as images.
 */
import { assertSafeMediaFile, assertSafeProofFile, MEDIA_MIME, PROOF_MIME } from "./input-hardening";

type Sig = { mime: string; bytes: number[]; mask?: number[] };

const SIGNATURES: Sig[] = [
  { mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: "image/gif", bytes: [0x47, 0x49, 0x46, 0x38] }, // GIF8
  { mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46] }, // RIFF....WEBP checked below
  { mime: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { mime: "video/mp4", bytes: [0x00, 0x00, 0x00], mask: [0, 0, 0] }, // ftyp often at offset 4
];

function matchSig(buf: Uint8Array, sig: Sig): boolean {
  if (buf.length < sig.bytes.length) return false;
  for (let i = 0; i < sig.bytes.length; i++) {
    if (sig.mask && sig.mask[i] === 0) continue;
    if (buf[i] !== sig.bytes[i]) return false;
  }
  return true;
}

export function sniffMime(buf: Uint8Array): string | null {
  if (!buf || buf.length < 4) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "image/gif";
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  // PDF
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return "application/pdf";
  // MP4 ftyp
  if (buf.length >= 12) {
    const box = String.fromCharCode(buf[4], buf[5], buf[6], buf[7]);
    if (box === "ftyp") return "video/mp4";
  }
  // WebM / Matroska
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "video/webm";
  return null;
}

/** Reject polyglot / executable headers. */
export function assertNotExecutablePayload(buf: Uint8Array): void {
  if (!buf || buf.length < 2) return;
  // MZ (Windows PE)
  if (buf[0] === 0x4d && buf[1] === 0x5a) throw new Error("Executable payloads are blocked.");
  // ELF
  if (buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) {
    throw new Error("Executable payloads are blocked.");
  }
  // Mach-O
  if (
    (buf[0] === 0xfe && buf[1] === 0xed && buf[2] === 0xfa) ||
    (buf[0] === 0xcf && buf[1] === 0xfa && buf[2] === 0xed)
  ) {
    throw new Error("Executable payloads are blocked.");
  }
  // Shebang scripts
  if (buf[0] === 0x23 && buf[1] === 0x21) throw new Error("Script payloads are blocked.");
  // PHP open tags in binary disguise
  const head = String.fromCharCode(...buf.slice(0, Math.min(64, buf.length)));
  if (/<\?php|<\?=|<script/i.test(head)) throw new Error("Script payloads are blocked.");
}

export function assertSafeUploadBuffer(opts: {
  buf: Uint8Array;
  fileName?: string;
  claimedMime?: string;
  kind?: "media" | "proof";
  maxMb?: number;
}): string {
  const kind = opts.kind || "media";
  const bytes = opts.buf?.byteLength || 0;
  if (kind === "proof") {
    assertSafeProofFile({ fileName: opts.fileName, mime: opts.claimedMime, bytes });
  } else {
    assertSafeMediaFile({ fileName: opts.fileName, mime: opts.claimedMime, bytes, maxMb: opts.maxMb });
  }
  assertNotExecutablePayload(opts.buf);
  const sniffed = sniffMime(opts.buf);
  if (!sniffed) {
    throw new Error("File content does not match a known safe media type.");
  }
  const claimed = String(opts.claimedMime || "").toLowerCase();
  if (claimed && claimed !== "application/octet-stream") {
    const normalize = (m: string) => (m === "image/jpg" ? "image/jpeg" : m);
    if (normalize(claimed) !== normalize(sniffed) && !(claimed.startsWith("video/") && sniffed.startsWith("video/"))) {
      // WEBP may be claimed as image/webp only
      if (!(sniffed === "image/webp" && claimed === "image/webp")) {
        throw new Error("File content does not match the declared type.");
      }
    }
  }
  const allow = kind === "proof" ? PROOF_MIME : MEDIA_MIME;
  if (!allow.has(sniffed) && !(kind === "media" && sniffed.startsWith("video/"))) {
    throw new Error("Sniffed type is not on the allow-list.");
  }
  return sniffed;
}
