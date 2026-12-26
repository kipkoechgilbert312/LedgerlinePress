/**
 * Server-side checks for customer CV uploads.
 * - The file type is decided by its content (magic bytes), never by the browser or file name.
 * - Documents with macros, embedded objects or active scripts are refused.
 * - Filenames are rebuilt from safe characters only; the extension comes from the detected type.
 *
 * This is a strong first line of defence, not a substitute for an antivirus scan.
 */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export type DetectedType = { ext: "pdf" | "doc" | "docx"; mime: string };

const MIME_BY_EXT: Record<DetectedType["ext"], string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const B64 = /^[A-Za-z0-9+/]*={0,2}$/;

/** Strict base64 decode. Rejects anything that is not base64, and oversize input. */
export function decodeUpload(dataBase64: string): Uint8Array {
  const raw = String(dataBase64 || "").replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
  if (!raw || raw.length % 4 !== 0 || !B64.test(raw)) throw new Error("The file could not be read. Please attach it again.");
  // 4 base64 characters carry 3 bytes; check the decoded size before allocating it.
  const approx = Math.floor((raw.length * 3) / 4) - (raw.endsWith("==") ? 2 : raw.endsWith("=") ? 1 : 0);
  if (approx > MAX_UPLOAD_BYTES) throw new Error("Your CV must be 4 MB or smaller.");
  const bin = atob(raw);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (bytes.length === 0) throw new Error("The file is empty.");
  if (bytes.length > MAX_UPLOAD_BYTES) throw new Error("Your CV must be 4 MB or smaller.");
  return bytes;
}

function latin1(bytes: Uint8Array, max = bytes.length): string {
  let out = "";
  const end = Math.min(bytes.length, max);
  const CHUNK = 0x8000;
  for (let i = 0; i < end; i += CHUNK) {
    out += String.fromCharCode(...bytes.subarray(i, Math.min(end, i + CHUNK)));
  }
  return out;
}

/** Same text as UTF-16LE (how Word stores names inside .doc files). */
function utf16le(s: string) {
  return s.split("").join("\u0000") + "\u0000";
}

function startsWith(bytes: Uint8Array, sig: number[]) {
  return sig.every((b, i) => bytes[i] === b);
}

/** Detects the real type of the bytes and refuses anything unsafe. */
export function inspectCvBytes(bytes: Uint8Array, declaredMime: string): DetectedType {
  // PDF: %PDF- header in the first KB.
  if (latin1(bytes, 1024).includes("%PDF-")) {
    const body = latin1(bytes);
    const bad = ["/JavaScript", "/JS ", "/JS(", "/JS<", "/Launch", "/EmbeddedFile", "/RichMedia"];
    if (bad.some((p) => body.includes(p))) {
      throw new Error("This PDF contains active content, which we cannot accept. Save a clean copy and attach it again.");
    }
    return finish("pdf", declaredMime);
  }

  // DOCX: a ZIP archive with Word's main part.
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    const body = latin1(bytes);
    if (!body.includes("word/document.xml") || !body.includes("[Content_Types].xml")) {
      throw new Error("This file is not a valid Word document.");
    }
    if (body.includes("vbaProject.bin") || body.includes("oleObject") || body.includes("activeX")) {
      throw new Error("This Word file contains macros or embedded objects, which we cannot accept. Remove them and attach it again.");
    }
    return finish("docx", declaredMime);
  }

  // DOC: legacy Word compound file.
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    const body = latin1(bytes);
    const macroNames = ["_VBA_PROJECT", "VBA", "Macros"];
    if (macroNames.some((n) => body.includes(n) || body.includes(utf16le(n)))) {
      throw new Error("This Word file contains macros, which we cannot accept. Save it without macros and attach it again.");
    }
    return finish("doc", declaredMime);
  }

  throw new Error("Attach your CV as a PDF or Word document.");
}

function finish(ext: DetectedType["ext"], declaredMime: string): DetectedType {
  // The declared type must agree with the content. Browsers sometimes send an empty type; that is fine.
  if (declaredMime && declaredMime !== MIME_BY_EXT[ext] && declaredMime !== "application/octet-stream") {
    throw new Error("The file type does not match its contents. Attach a PDF or Word document.");
  }
  return { ext, mime: MIME_BY_EXT[ext] };
}

/** Safe, short display name: no paths, no control characters, no odd symbols. */
export function safeFilename(name: string, ext: string): string {
  const base = String(name || "cv")
    .split(/[\\/]/)
    .pop()!
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\.[^.]*$/, "")
    .replace(/[^A-Za-z0-9 _-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || "cv";
  return `${base}.${ext}`;
}
