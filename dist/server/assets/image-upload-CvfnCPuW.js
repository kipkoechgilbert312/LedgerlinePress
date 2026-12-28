import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-BOmPPaE0.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { r as assertSafeMediaFile, t as assertSafeUploadBuffer } from "./file-guard-DCQTABIX.js";
import { n as checkRateLimit } from "./rate-limit.server-DY5Y9oF4.js";
//#region src/lib/news/s3-aws-sdk.ts
/** Dynamic import so builds succeed before `npm install @aws-sdk/client-s3`. */
async function putObjectWithAwsSdk(opts) {
	let S3Client;
	let PutObjectCommand;
	try {
		const mod = await import("./dist-es-CwCZJcHu.js");
		S3Client = mod.S3Client;
		PutObjectCommand = mod.PutObjectCommand;
	} catch (e) {
		throw new Error("AWS SDK not installed. Run: npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner");
	}
	const endpoint = opts.config.endpoint.replace(/\/$/, "");
	const region = opts.config.region || "auto";
	const client = new S3Client({
		region,
		endpoint,
		forcePathStyle: true,
		credentials: {
			accessKeyId: opts.config.accessKey,
			secretAccessKey: opts.config.secretKey
		}
	});
	const body = opts.body instanceof ArrayBuffer ? new Uint8Array(opts.body) : opts.body;
	await client.send(new PutObjectCommand({
		Bucket: opts.config.bucket,
		Key: opts.key,
		Body: body,
		ContentType: opts.contentType || "application/octet-stream",
		ACL: "public-read"
	}));
	return {
		url: `${opts.config.publicBase.replace(/\/$/, "")}/${opts.key}`,
		key: opts.key
	};
}
//#endregion
//#region src/lib/news/image-upload.ts?tss-serverfn-split
/**
* Image uploads for authors, admins, and profile photos.
* Primary storage: local disk under public/uploads (permanent URLs like /uploads/…).
* Optional S3 when fully configured — never requires S3 or temporary data URLs.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
var MIME_EXT = {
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
	"video/x-m4v": "m4v"
};
/** Readable, safe prefix for article image addresses. */
function nameSlug(fileName, keep) {
	const s = String(fileName || "").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
	return keep && s && !/^(img|image|dsc|screenshot|whatsapp|photo)\b|^[0-9-]+$/.test(s) ? `${s}-` : "";
}
function safeExt(fileName, mime) {
	const fromMime = MIME_EXT[mime.toLowerCase()];
	if (fromMime) return fromMime;
	const m = fileName.toLowerCase().match(/\.([a-z0-9]{2,5})$/);
	if (m && [
		"jpg",
		"jpeg",
		"png",
		"gif",
		"webp",
		"avif",
		"svg",
		"mp4",
		"webm",
		"mov",
		"m4v"
	].includes(m[1])) return m[1] === "jpeg" ? "jpg" : m[1];
	return mime.startsWith("video/") ? "mp4" : "jpg";
}
/** Public settings for editors (no secrets). */
async function getImageUploadSettings() {
	const sql = await getSql();
	let r = {};
	try {
		r = (await sql`
      select allow_image_urls, allow_image_uploads, max_upload_mb,
             s3_endpoint, s3_bucket, s3_access_key, s3_secret_key, s3_public_base
      from site_settings where id = 1
    `)[0] || {};
	} catch {}
	const hasS3 = Boolean(text(r.s3_endpoint)) && Boolean(text(r.s3_bucket)) && Boolean(text(r.s3_access_key)) && Boolean(text(r.s3_secret_key)) && Boolean(text(r.s3_public_base));
	return {
		allowImageUrls: r.allow_image_urls == null ? true : flag(r.allow_image_urls),
		allowImageUploads: r.allow_image_uploads == null ? true : flag(r.allow_image_uploads) || true,
		maxUploadMb: num(r.max_upload_mb) || 8,
		s3Configured: hasS3,
		localStorageReady: true
	};
}
async function hmac(key, data) {
	let keyData;
	if (key instanceof ArrayBuffer) keyData = key;
	else keyData = key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength);
	const cryptoKey = await crypto.subtle.importKey("raw", keyData, {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
}
async function sha256Hex(data) {
	const buf = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
	const hash = await crypto.subtle.digest("SHA-256", buf);
	return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function toHex(buf) {
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function s3PutObject(opts) {
	const endpoint = opts.endpoint.replace(/\/$/, "");
	const url = new URL(`${endpoint}/${opts.bucket}/${opts.key}`);
	const host = url.host;
	const pathPart = `/${opts.bucket}/${opts.key}`;
	const region = opts.region || "auto";
	const amzDate = (/* @__PURE__ */ new Date()).toISOString().replace(/[:-]|\.\d{3}/g, "");
	const dateStamp = amzDate.slice(0, 8);
	const payloadHash = await sha256Hex(opts.body);
	const contentType = opts.contentType || "application/octet-stream";
	const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
	const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
	const canonicalRequest = [
		"PUT",
		pathPart,
		"",
		canonicalHeaders,
		signedHeaders,
		payloadHash
	].join("\n");
	const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
	const stringToSign = [
		"AWS4-HMAC-SHA256",
		amzDate,
		credentialScope,
		await sha256Hex(canonicalRequest)
	].join("\n");
	const signature = toHex(await hmac(await hmac(await hmac(await hmac(await hmac(new TextEncoder().encode("AWS4" + opts.secretKey), dateStamp), region), "s3"), "aws4_request"), stringToSign));
	const authHeader = `AWS4-HMAC-SHA256 Credential=${opts.accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
	const res = await fetch(url.toString(), {
		method: "PUT",
		headers: {
			"Content-Type": contentType,
			Host: host,
			"x-amz-content-sha256": payloadHash,
			"x-amz-date": amzDate,
			Authorization: authHeader
		},
		body: opts.body
	});
	if (!res.ok) {
		const bodyText = await res.text().catch(() => "");
		throw new Error(`S3 upload failed (${res.status}): ${bodyText.slice(0, 200)}`);
	}
}
/** Write image permanently under public/uploads and return public path. */
async function saveLocalUpload(opts) {
	const ext = safeExt(opts.fileName, opts.contentType);
	const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "/");
	const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
	const userPart = (opts.userId || "anon").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "user";
	const { mkdir, writeFile } = await import("node:fs/promises");
	const path = (await import("node:path")).default;
	const relDir = path.join(day, userPart);
	const file = `${rand}.${ext}`;
	const absDir = path.join(process.cwd(), "public", "uploads", relDir);
	await mkdir(absDir, { recursive: true });
	await writeFile(path.join(absDir, file), opts.bytes);
	return { url: `/uploads/${relDir.replace(/\\/g, "/")}/${file}` };
}
/**
* Store image in Postgres when the runtime has no writable disk
* (Cloudflare Workers, some serverless hosts). Served at /api/media/:id
*/
async function saveDbUpload(opts) {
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
		} else throw e;
	}
	return { url: `/api/media/${id}` };
}
async function uploadImageFile(input) {
	const sql = await getSql();
	let r = {};
	try {
		r = (await sql`
      select allow_image_uploads, max_upload_mb,
             s3_endpoint, s3_bucket, s3_region, s3_access_key, s3_secret_key, s3_public_base
      from site_settings where id = 1
    `)[0] || {};
	} catch {}
	if (r.allow_image_uploads != null && !flag(r.allow_image_uploads)) throw new Error("Image uploads are disabled by LedgerlinePress admin.");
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
		"image/avif"
	];
	const allowedVideo = [
		"video/mp4",
		"video/webm",
		"video/quicktime",
		"video/x-m4v"
	];
	if (isVideo) {
		if (!allowedVideo.includes(mime)) throw new Error("Unsupported video type. Use MP4, WebM, or MOV.");
	} else if (!allowedImage.includes(mime)) throw new Error("Unsupported file. Use JPEG, PNG, GIF, WebP, or MP4/WebM video.");
	assertSafeMediaFile({
		fileName: input.fileName,
		mime,
		bytes: 1,
		maxMb
	});
	const raw = input.base64Data.replace(/\s/g, "");
	let binary;
	try {
		binary = atob(raw);
	} catch {
		throw new Error("Invalid image data.");
	}
	if (binary.length > maxBytes) throw new Error(`File too large (max ${maxMb} MB).`);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	let safeMime = mime;
	try {
		safeMime = assertSafeUploadBuffer({
			buf: bytes,
			fileName: input.fileName,
			claimedMime: mime,
			kind: "media",
			maxMb
		});
	} catch (sigErr) {
		const { assertNotExecutablePayload } = await import("./file-guard-DCQTABIX.js").then((n) => n.n);
		assertNotExecutablePayload(bytes);
		if (!isVideo) throw sigErr;
		safeMime = mime;
	}
	const endpoint = text(r.s3_endpoint);
	const bucket = text(r.s3_bucket);
	const region = text(r.s3_region) || "auto";
	const accessKey = text(r.s3_access_key);
	const secretKey = text(r.s3_secret_key);
	const publicBase = text(r.s3_public_base).replace(/\/$/, "");
	if (Boolean(endpoint && bucket && accessKey && secretKey && publicBase)) try {
		const ext = safeExt(input.fileName, mime);
		const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "/");
		const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
		const key = `uploads/${day}/${input.userId.slice(0, 12)}/${nameSlug(input.fileName, input.keepName)}${rand}.${ext}`;
		const s3cfg = {
			endpoint,
			bucket,
			region,
			accessKey,
			secretKey,
			publicBase
		};
		try {
			return {
				url: (await putObjectWithAwsSdk({
					config: s3cfg,
					key,
					body: bytes,
					contentType: safeMime
				})).url,
				storage: "s3"
			};
		} catch {
			await s3PutObject({
				endpoint,
				bucket,
				region,
				accessKey,
				secretKey,
				key,
				body: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
				contentType: safeMime
			});
			return {
				url: `${publicBase}/${key}`,
				storage: "s3"
			};
		}
	} catch {}
	try {
		return {
			url: (await saveLocalUpload({
				userId: input.userId,
				fileName: input.fileName,
				contentType: safeMime,
				bytes
			})).url,
			storage: "local"
		};
	} catch (localErr) {
		try {
			return {
				url: (await saveDbUpload({
					userId: input.userId,
					fileName: input.fileName,
					contentType: safeMime,
					bytes,
					base64Data: raw
				})).url,
				storage: "local"
			};
		} catch (dbErr) {
			const a = localErr instanceof Error ? localErr.message : String(localErr);
			const b = dbErr instanceof Error ? dbErr.message : String(dbErr);
			throw new Error(`Could not store image (${b || a}). Configure S3 in admin, or ensure the database is reachable.`);
		}
	}
}
var imageUploadSettingsFn_createServerFn_handler = createServerRpc({
	id: "fcb37f173e26297283a9987d34d3d63bc0458e6cfeffad63f806f5687c75bd51",
	name: "imageUploadSettingsFn",
	filename: "src/lib/news/image-upload.ts"
}, (opts) => imageUploadSettingsFn.__executeServer(opts));
var imageUploadSettingsFn = createServerFn({ method: "GET" }).handler(imageUploadSettingsFn_createServerFn_handler, async () => getImageUploadSettings());
var uploadImageFn_createServerFn_handler = createServerRpc({
	id: "e74933127811c6f7d999a460e413c23dec6503a9e67fa4d91c0717e68d0d1687",
	name: "uploadImageFn",
	filename: "src/lib/news/image-upload.ts"
}, (opts) => uploadImageFn.__executeServer(opts));
var uploadImageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(uploadImageFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId || context?.user?.id;
	if (!userId) throw new Error("Sign in required to upload images.");
	if (!(await checkRateLimit({
		kind: "upload",
		identity: userId
	})).allowed) throw new Error("Upload rate limit exceeded. Try again shortly.");
	try {
		return await uploadImageFile({
			userId,
			fileName: data.fileName || "image.jpg",
			contentType: data.contentType || "image/jpeg",
			base64Data: data.base64Data,
			keepName: data.keepName === true
		});
	} catch (e) {
		const msg = e instanceof Error ? e.message : "Upload failed.";
		throw new Error(msg);
	}
});
//#endregion
export { imageUploadSettingsFn_createServerFn_handler, uploadImageFn_createServerFn_handler };

//# sourceMappingURL=image-upload-CvfnCPuW.js.map