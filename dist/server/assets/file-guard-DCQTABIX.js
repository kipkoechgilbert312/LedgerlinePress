import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/security/input-hardening.ts
/** Path traversal & sensitive file probes. */
var PATH_TRAVERSAL = /\.\.[\\/]|%2e%2e|%252e|\/etc\/passwd|\/proc\/self|\\windows\\system32|boot\.ini|web\.config|\.env(\.|$)|\/\.git\/|\/\.ssh\//i;
/** Allow-list for payment proof uploads */
var PROOF_MIME = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif",
	"application/pdf"
]);
var PROOF_EXT = /* @__PURE__ */ new Set([
	".jpg",
	".jpeg",
	".png",
	".webp",
	".gif",
	".pdf"
]);
/** Dangerous extensions often used for malware drops */
var DANGEROUS_EXT = /\.(exe|bat|cmd|sh|bash|zsh|js|mjs|cjs|php|phtml|php3|php4|php5|phar|asp|aspx|cgi|jar|dll|so|dylib|py|rb|pl|ps1|vbs|vbe|wsf|wsh|scr|com|msi|msp|hta|html|htm|svg|xml|xsl|xhtml|shtml|jsp|jspx|war|ear|class|swf|action|bin|dat|iso|img|apk|ipa|deb|rpm)$/i;
function assertSafeProofFile(opts) {
	const name = String(opts.fileName || "").toLowerCase();
	const mime = String(opts.mime || "").toLowerCase();
	if ((Number(opts.bytes) || 0) > 4194304) throw new Error("File too large (max 4 MB).");
	if (name) {
		if (PATH_TRAVERSAL.test(name) || name.includes("\0")) throw new Error("Invalid file name.");
		const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
		if (ext && !PROOF_EXT.has(ext)) throw new Error("File type not allowed.");
		if (DANGEROUS_EXT.test(name)) throw new Error("Executable or script files are not allowed.");
	}
	if (mime && !PROOF_MIME.has(mime)) throw new Error("Only image or PDF proofs are accepted.");
}
/** Image / media uploads for the newsroom (stricter than proofs). */
var MEDIA_MIME = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif",
	"image/avif",
	"video/mp4",
	"video/webm",
	"video/quicktime"
]);
var MEDIA_EXT = /* @__PURE__ */ new Set([
	".jpg",
	".jpeg",
	".png",
	".webp",
	".gif",
	".avif",
	".mp4",
	".webm",
	".mov"
]);
function assertSafeMediaFile(opts) {
	const name = String(opts.fileName || "").toLowerCase();
	const mime = String(opts.mime || "").toLowerCase();
	const maxBytes = Math.max(1, Number(opts.maxMb) || 8) * 1024 * 1024;
	if ((Number(opts.bytes) || 0) > maxBytes) throw new Error(`File too large (max ${Math.round(maxBytes / 1024 / 1024)} MB).`);
	if (name) {
		if (PATH_TRAVERSAL.test(name) || name.includes("\0")) throw new Error("Invalid file name.");
		if (DANGEROUS_EXT.test(name)) throw new Error("Executable or script files are not allowed.");
		if (/\.(php|phtml|asp|aspx|exe|js|sh|cgi)\.[a-z0-9]+$/i.test(name)) throw new Error("Suspicious double extension.");
		const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
		if (ext && !MEDIA_EXT.has(ext)) throw new Error("Media type not allowed.");
	}
	if (mime && !MEDIA_MIME.has(mime) && mime !== "application/octet-stream") throw new Error("MIME type not allowed for media uploads.");
	if (mime === "image/svg+xml" || /\.svg$/i.test(name)) throw new Error("SVG uploads are disabled for security.");
}
//#endregion
//#region src/lib/security/file-guard.ts
/**
* Magic-byte (file signature) checks so renamed malware cannot pass as images.
*/
var file_guard_exports = /* @__PURE__ */ __exportAll({
	assertNotExecutablePayload: () => assertNotExecutablePayload,
	assertSafeUploadBuffer: () => assertSafeUploadBuffer,
	sniffMime: () => sniffMime
});
function sniffMime(buf) {
	if (!buf || buf.length < 4) return null;
	if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return "image/jpeg";
	if (buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71) return "image/png";
	if (buf[0] === 71 && buf[1] === 73 && buf[2] === 70 && buf[3] === 56) return "image/gif";
	if (buf.length >= 12 && buf[0] === 82 && buf[1] === 73 && buf[2] === 70 && buf[3] === 70 && buf[8] === 87 && buf[9] === 69 && buf[10] === 66 && buf[11] === 80) return "image/webp";
	if (buf[0] === 37 && buf[1] === 80 && buf[2] === 68 && buf[3] === 70) return "application/pdf";
	if (buf.length >= 12) {
		if (String.fromCharCode(buf[4], buf[5], buf[6], buf[7]) === "ftyp") return "video/mp4";
	}
	if (buf[0] === 26 && buf[1] === 69 && buf[2] === 223 && buf[3] === 163) return "video/webm";
	return null;
}
/** Reject polyglot / executable headers. */
function assertNotExecutablePayload(buf) {
	if (!buf || buf.length < 2) return;
	if (buf[0] === 77 && buf[1] === 90) throw new Error("Executable payloads are blocked.");
	if (buf[0] === 127 && buf[1] === 69 && buf[2] === 76 && buf[3] === 70) throw new Error("Executable payloads are blocked.");
	if (buf[0] === 254 && buf[1] === 237 && buf[2] === 250 || buf[0] === 207 && buf[1] === 250 && buf[2] === 237) throw new Error("Executable payloads are blocked.");
	if (buf[0] === 35 && buf[1] === 33) throw new Error("Script payloads are blocked.");
	const head = String.fromCharCode(...buf.slice(0, Math.min(64, buf.length)));
	if (/<\?php|<\?=|<script/i.test(head)) throw new Error("Script payloads are blocked.");
}
function assertSafeUploadBuffer(opts) {
	const kind = opts.kind || "media";
	const bytes = opts.buf?.byteLength || 0;
	if (kind === "proof") assertSafeProofFile({
		fileName: opts.fileName,
		mime: opts.claimedMime,
		bytes
	});
	else assertSafeMediaFile({
		fileName: opts.fileName,
		mime: opts.claimedMime,
		bytes,
		maxMb: opts.maxMb
	});
	assertNotExecutablePayload(opts.buf);
	const sniffed = sniffMime(opts.buf);
	if (!sniffed) throw new Error("File content does not match a known safe media type.");
	const claimed = String(opts.claimedMime || "").toLowerCase();
	if (claimed && claimed !== "application/octet-stream") {
		const normalize = (m) => m === "image/jpg" ? "image/jpeg" : m;
		if (normalize(claimed) !== normalize(sniffed) && !(claimed.startsWith("video/") && sniffed.startsWith("video/"))) {
			if (!(sniffed === "image/webp" && claimed === "image/webp")) throw new Error("File content does not match the declared type.");
		}
	}
	if (!(kind === "proof" ? PROOF_MIME : MEDIA_MIME).has(sniffed) && !(kind === "media" && sniffed.startsWith("video/"))) throw new Error("Sniffed type is not on the allow-list.");
	return sniffed;
}
//#endregion
export { file_guard_exports as n, assertSafeMediaFile as r, assertSafeUploadBuffer as t };

//# sourceMappingURL=file-guard-DCQTABIX.js.map