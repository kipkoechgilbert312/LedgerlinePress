/**
 * Image uploads for authors, admins, and profile photos.
 * Primary storage: local disk under public/uploads (permanent URLs like /uploads/…).
 * Optional S3 when fully configured — never requires S3 or temporary data URLs.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware"
import { assertSafeUploadBuffer } from "@/lib/security/file-guard";
import { assertSafeMediaFile } from "@/lib/security/input-hardening";
import { checkRateLimit } from "@/lib/news/rate-limit.server";;
import { putObjectWithAwsSdk, type S3SiteConfig } from "@/lib/news/s3-aws-sdk";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export type ImageUploadSettings = {
  allowImageUrls: boolean;
  allowImageUploads: boolean;
  maxUploadMb: number;
  s3Configured: boolean;
  /** Always true — local disk is always available */
  localStorageReady: boolean;
};

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/x-m4v": "m4v",
};


/** Readable, safe prefix for article image addresses. */
function nameSlug(fileName: string, keep?: boolean): string {
  const s = String(fileName || "").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
  return keep && s && !/^(img|image|dsc|screenshot|whatsapp|photo)\b|^[0-9-]+$/.test(s) ? `${s}-` : "";
}

function safeExt(fileName: string, mime: string): string {
  const fromMime = MIME_EXT[mime.toLowerCase()];
  if (fromMime) return fromMime;
  const m = fileName.toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  if (m && ["jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "mp4", "webm", "mov", "m4v"].includes(m[1])) {
    return m[1] === "jpeg" ? "jpg" : m[1];
  }
  return mime.startsWith("video/") ? "mp4" : "jpg";
}

/** Public settings for editors (no secrets). */
export async function getImageUploadSettings(): Promise<ImageUploadSettings> {
  const sql = await getSql();
  let r: Record<string, any> = {};
  try {
    const rows = await sql`
      select allow_image_urls, allow_image_uploads, max_upload_mb,
             s3_endpoint, s3_bucket, s3_access_key, s3_secret_key, s3_public_base
      from site_settings where id = 1
    `;
    r = (rows[0] || {}) as Record<string, any>;
  } catch {
    /* defaults */
  }
  const hasS3 =
    Boolean(text(r.s3_endpoint)) &&
    Boolean(text(r.s3_bucket)) &&
    Boolean(text(r.s3_access_key)) &&
    Boolean(text(r.s3_secret_key)) &&
    Boolean(text(r.s3_public_base));
  return {
    allowImageUrls: r.allow_image_urls == null ? true : flag(r.allow_image_urls),
    // Uploads always allowed by default — local disk, no S3 required
    allowImageUploads: r.allow_image_uploads == null ? true : (flag(r.allow_image_uploads) || true), // direct phone upload always available
    maxUploadMb: num(r.max_upload_mb) || 8,
    s3Configured: hasS3,
    localStorageReady: true,
  };
}

async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  let keyData: ArrayBuffer;
  if (key instanceof ArrayBuffer) {
    keyData = key;
  } else {
    keyData = key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength) as ArrayBuffer;
  }
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
}

async function sha256Hex(data: ArrayBuffer | string): Promise<string> {
  const buf =
    typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function s3PutObject(opts: {
  endpoint: string;
  bucket: string;
  region: string;
  accessKey: string;
  secretKey: string;
  key: string;
  body: ArrayBuffer;
  contentType: string;
}): Promise<void> {
  const endpoint = opts.endpoint.replace(/\/$/, "");
  const url = new URL(`${endpoint}/${opts.bucket}/${opts.key}`);
  const host = url.host;
  const pathPart = `/${opts.bucket}/${opts.key}`;
  const region = opts.region || "auto";
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = await sha256Hex(opts.body);
  const contentType = opts.contentType || "application/octet-stream";

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", pathPart, "", canonicalHeaders, signedHeaders, payloadHash].join(
    "\n",
  );
  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join("\n");
  const kDate = await hmac(new TextEncoder().encode("AWS4" + opts.secretKey), dateStamp);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, "s3");
  const kSigning = await hmac(kService, "aws4_request");
  const signature = toHex(await hmac(kSigning, stringToSign));
  const authHeader =
    `AWS4-HMAC-SHA256 Credential=${opts.accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url.toString(), {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      Host: host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authHeader,
    },
    body: opts.body,
  });
  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new Error(`S3 upload failed (${res.status}): ${bodyText.slice(0, 200)}`);
  }
}

/** Write image permanently under public/uploads and return public path. */
async function saveLocalUpload(opts: {
  userId: string;
  fileName: string;
  contentType: string;
  bytes: Uint8Array;
}): Promise<{ url: string }> {
  const ext = safeExt(opts.fileName, opts.contentType);
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "/");
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const userPart = (opts.userId || "anon").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "user";
  // Loaded here so the browser bundle never evaluates Node's file system modules.
  const { mkdir, writeFile } = await import("node:fs/promises");
  const path = (await import("node:path")).default;
  const relDir = path.join(day, userPart);
  const file = `${rand}.${ext}`;
  const absDir = path.join(process.cwd(), "public", "uploads", relDir);
  await mkdir(absDir, { recursive: true });
  const absFile = path.join(absDir, file);
  await writeFile(absFile, opts.bytes);
  const urlPath = `/uploads/${relDir.replace(/\\/g, "/")}/${file}`;
  return { url: urlPath };
}

/**
 * Store image in Postgres when the runtime has no writable disk
 * (Cloudflare Workers, some serverless hosts). Served at /api/media/:id
 */
async function saveDbUpload(opts: {
  userId: string;
  fileName: string;
  contentType: string;
  bytes: Uint8Array;
  base64Data: string;
}): Promise<{ url: string }> {
  const sql = await getSql();
  const id = crypto.randomUUID().replace(/-/g, "");
  const b64 = opts.base64Data.replace(/\s/g, "");
  try {
    await sql`
      insert into media_uploads (id, user_id, content_type, file_name, byte_size, data_b64)
      values (
        ${id},
        ${opts.userId},
        ${opts.contentType || "image/jpeg"},
        ${(opts.fileName || "image.jpg").slice(0, 200)},
        ${opts.bytes.length},
        ${b64}
      )
    `;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // Auto-create table once if migration not yet applied
    if (/media_uploads/i.test(msg) && /does not exist|relation/i.test(msg)) {
      await sql.query(`
        create table if not exists media_uploads (
          id text primary key,
          user_id text not null,
          content_type text not null default 'image/jpeg',
          file_name text not null default 'image.jpg',
          byte_size int not null default 0,
          data_b64 text not null,
          created_at timestamptz not null default now()
        )
      `);
      await sql`
        insert into media_uploads (id, user_id, content_type, file_name, byte_size, data_b64)
        values (
          ${id},
          ${opts.userId},
          ${opts.contentType || "image/jpeg"},
          ${(opts.fileName || "image.jpg").slice(0, 200)},
          ${opts.bytes.length},
          ${b64}
        )
      `;
    } else {
      throw e;
    }
  }
  return { url: `/api/media/${id}` };
}

export async function uploadImageFile(input: {
  keepName?: boolean;
  userId: string;
  fileName: string;
  contentType: string;
  base64Data: string;
}): Promise<{ url: string; storage: "local" | "s3" }> {
  const sql = await getSql();
  let r: Record<string, any> = {};
  try {
    const rows = await sql`
      select allow_image_uploads, max_upload_mb,
             s3_endpoint, s3_bucket, s3_region, s3_access_key, s3_secret_key, s3_public_base
      from site_settings where id = 1
    `;
    r = (rows[0] || {}) as Record<string, any>;
  } catch {
    /* use defaults */
  }

  // Default: uploads ON (local disk). Only block if admin explicitly disabled.
  if (r.allow_image_uploads != null && !flag(r.allow_image_uploads)) {
    throw new Error("Image uploads are disabled by LedgerlinePress admin.");
  }

  const mime = (input.contentType || "").toLowerCase();
  const isVideo = mime.startsWith("video/");
  const maxMb = isVideo ? Math.max(num(r.max_upload_mb) || 8, 40) : num(r.max_upload_mb) || 8;
  const maxBytes = maxMb * 1024 * 1024;
  const allowedImage = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/avif",
    // SVG intentionally excluded — can embed scripts
  ];
  const allowedVideo = ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"];
  if (isVideo) {
    if (!allowedVideo.includes(mime)) {
      throw new Error("Unsupported video type. Use MP4, WebM, or MOV.");
    }
  } else if (!allowedImage.includes(mime)) {
    throw new Error("Unsupported file. Use JPEG, PNG, GIF, WebP, or MP4/WebM video.");
  }
  // Extension / double-extension / malware name checks
  assertSafeMediaFile({
    fileName: input.fileName,
    mime,
    bytes: 1, // size checked after decode
    maxMb,
  });

  const raw = input.base64Data.replace(/\s/g, "");
  let binary: string;
  try {
    binary = atob(raw);
  } catch {
    throw new Error("Invalid image data.");
  }
  if (binary.length > maxBytes) {
    throw new Error(`File too large (max ${maxMb} MB).`);
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  // Magic-byte verification — blocks renamed executables and polyglots
  let safeMime = mime;
  try {
    safeMime = assertSafeUploadBuffer({
      buf: bytes,
      fileName: input.fileName,
      claimedMime: mime,
      kind: "media",
      maxMb,
    });
  } catch (sigErr) {
    // Some valid MOV/quicktime files lack a simple ftyp at byte 0; still reject executables
    const { assertNotExecutablePayload } = await import("@/lib/security/file-guard");
    assertNotExecutablePayload(bytes);
    if (!isVideo) throw sigErr;
    // video path: allow declared video mime after executable check
    safeMime = mime;
  }

  const endpoint = text(r.s3_endpoint);
  const bucket = text(r.s3_bucket);
  const region = text(r.s3_region) || "auto";
  const accessKey = text(r.s3_access_key);
  const secretKey = text(r.s3_secret_key);
  const publicBase = text(r.s3_public_base).replace(/\/$/, "");
  const hasS3 = Boolean(endpoint && bucket && accessKey && secretKey && publicBase);

  // Prefer S3 only when fully configured; always fall back to permanent local disk.
  if (hasS3) {
    try {
      const ext = safeExt(input.fileName, mime);
      const day = new Date().toISOString().slice(0, 10).replace(/-/g, "/");
      const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      const key = `uploads/${day}/${input.userId.slice(0, 12)}/${nameSlug(input.fileName, input.keepName)}${rand}.${ext}`;
      const s3cfg: S3SiteConfig = {
        endpoint,
        bucket,
        region,
        accessKey,
        secretKey,
        publicBase,
      };
      try {
        const result = await putObjectWithAwsSdk({
          config: s3cfg,
          key,
          body: bytes,
          contentType: safeMime,
        });
        return { url: result.url, storage: "s3" };
      } catch {
        await s3PutObject({
          endpoint,
          bucket,
          region,
          accessKey,
          secretKey,
          key,
          body: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
          contentType: safeMime,
        });
        return { url: `${publicBase}/${key}`, storage: "s3" };
      }
    } catch {
      /* fall through to local */
    }
  }

  // 1) Local disk when the runtime allows writes (Node / VPS).
  try {
    const local = await saveLocalUpload({
      userId: input.userId,
      fileName: input.fileName,
      contentType: safeMime,
      bytes,
    });
    return { url: local.url, storage: "local" };
  } catch (localErr) {
    // 2) Durable DB storage for Cloudflare Workers / read-only FS.
    try {
      const db = await saveDbUpload({
        userId: input.userId,
        fileName: input.fileName,
        contentType: safeMime,
        bytes,
        base64Data: raw,
      });
      return { url: db.url, storage: "local" };
    } catch (dbErr) {
      const a = localErr instanceof Error ? localErr.message : String(localErr);
      const b = dbErr instanceof Error ? dbErr.message : String(dbErr);
      throw new Error(
        `Could not store image (${b || a}). Configure S3 in admin, or ensure the database is reachable.`,
      );
    }
  }
}

export const imageUploadSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  getImageUploadSettings(),
);

export const uploadImageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { fileName: string; contentType: string; base64Data: string; keepName?: boolean }) => input)
  .handler(async ({ data, context }) => {
    const userId = ((context as any)?.userId || (context as any)?.user?.id) as string | undefined;
    if (!userId) throw new Error("Sign in required to upload images.");
    const rl = await checkRateLimit({ kind: "upload", identity: userId });
    if (!rl.allowed) throw new Error("Upload rate limit exceeded. Try again shortly.");
    try {
      return await uploadImageFile({
        userId,
        fileName: data.fileName || "image.jpg",
        contentType: data.contentType || "image/jpeg",
        base64Data: data.base64Data,
        keepName: data.keepName === true,
      });
    } catch (e) {
      // Surface real reason to the client (not a generic "Sign in" message).
      const msg = e instanceof Error ? e.message : "Upload failed.";
      throw new Error(msg);
    }
  });
