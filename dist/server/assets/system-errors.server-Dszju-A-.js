import { t as __commonJSMin } from "./rolldown-runtime-7_rZTKki.js";
import { r as getDb } from "./db-DQZhupqQ.js";
import * as m from "node:fs";
import { existsSync } from "node:fs";
import { join } from "node:path";
//#region builtin:esm-external-require-node:fs
var require_builtin_esm_external_require_node_fs = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = m.default;
}));
//#endregion
//#region src/lib/news/system-errors.server.ts
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
var PROJECT = process.cwd();
/** Extract first app source path from a stack string */
function locateSourceFromStack(stack, message = "") {
	const text = `${stack}\n${message}`;
	for (const re of [
		/((?:src|migrations|public)\/[^\s:?)'"]+\.(?:tsx?|jsx?|css|sql|md|json))(?::(\d+))?/gi,
		/file:\/\/\/[^\s]*?\/((?:src|migrations|public)\/[^\s:]+):(\d+)/gi,
		/\(((?:src|migrations|public)\/[^)]+\.(?:tsx?|jsx?))(?::(\d+))?\)/gi
	]) {
		re.lastIndex = 0;
		let m;
		while (m = re.exec(text)) {
			let file = m[1].replace(/\\/g, "/");
			file = file.split("?")[0];
			if (file.startsWith("/")) file = file.replace(/^\/+/, "");
			const idx = file.indexOf("src/");
			const idx2 = file.indexOf("migrations/");
			const idx3 = file.indexOf("public/");
			if (idx >= 0) file = file.slice(idx);
			else if (idx2 >= 0) file = file.slice(idx2);
			else if (idx3 >= 0) file = file.slice(idx3);
			const abs = join(PROJECT, file);
			if (existsSync(abs) || file.startsWith("src/") || file.startsWith("migrations/")) return {
				file,
				line: m[2] ? parseInt(m[2], 10) : null
			};
		}
	}
	return {
		file: "",
		line: null
	};
}
async function reportSystemErrorFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const stack = data.stack || "";
	let located = locateSourceFromStack(stack, data.message);
	data.source;
	if (!located.file && isSqlErrorMessage(data.message || "", stack)) located = locateSqlMigrationFile(data.message || "", stack);
	const id = crypto.randomUUID();
	try {
		await q(`insert into site_error_logs
         (id, level, source, message, stack, path, user_id, meta_json, suspected_file, suspected_line, env)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [
			id,
			data.level || "error",
			data.source || "unknown",
			String(data.message || "").slice(0, 4e3),
			stack.slice(0, 8e3),
			data.path || "",
			context?.user?.id || "",
			JSON.stringify(data.meta || {}),
			located.file,
			located.line,
			data.env || "client"
		]);
	} catch {
		await q(`insert into site_error_logs (id, level, source, message, stack, path, user_id)
         values ($1,$2,$3,$4,$5,$6,$7)`, [
			id,
			data.level || "error",
			data.source || "unknown",
			String(data.message || "").slice(0, 4e3),
			stack.slice(0, 8e3),
			data.path || "",
			context?.user?.id || ""
		]).catch(() => null);
	}
	return {
		ok: true,
		id,
		suspectedFile: located.file,
		suspectedLine: located.line
	};
}
async function adminGetErrorWithCodeFn(opts) {
	const data = opts?.data;
	opts?.context;
	const row = await q1(`select * from site_error_logs where id = $1`, [data.id]);
	if (!row) throw new Error("Error not found");
	let file = row.suspected_file || "";
	let line = row.suspected_line;
	if (!file) {
		const loc = locateSourceFromStack(row.stack || "", row.message || "");
		file = loc.file;
		line = loc.line;
	}
	let code = "";
	if (file) try {
		const { readFileSync } = await import("node:fs");
		const { resolve, normalize, relative } = await import("node:path");
		const abs = resolve(PROJECT, normalize(file));
		if (!relative(PROJECT, abs).startsWith("..") && existsSync(abs)) code = readFileSync(abs, "utf8");
	} catch {
		code = "";
	}
	return {
		error: row,
		suspectedFile: file,
		suspectedLine: line,
		code,
		hasCode: !!code
	};
}
var SQL_HINTS = /relation ["']?(\w+)["']? does not exist|column ["']?(\w+)["']? (?:of relation|does not exist)|duplicate key|violates (?:not-null|foreign key|check|unique) constraint|syntax error at|permission denied for|undefined table|undefined column|42P01|42703|23505|23503|23502|42601|28P01|pg_|postgres|SQLSTATE|failed query|query failed/i;
function isSqlErrorMessage(message, stack = "") {
	return SQL_HINTS.test(`${message}\n${stack}`);
}
/** Find migration .sql files that mention a table/column from the error text */
function locateSqlMigrationFile(message, stack = "") {
	const text = `${message}\n${stack}`;
	const names = /* @__PURE__ */ new Set();
	const re = /relation ["']?([a-z_][a-z0-9_]*)["']?|column ["']?([a-z_][a-z0-9_]*)["']?|constraint ["']?([a-z_][a-z0-9_]*)["']?|table ["']?([a-z_][a-z0-9_]*)["']?/gi;
	let m;
	while (m = re.exec(text)) for (let i = 1; i <= 4; i++) if (m[i]) names.add(m[i].toLowerCase());
	const bare = text.match(/\b([a-z_][a-z0-9_]{2,})\b/g) || [];
	for (const b of bare) if (/^(users|profiles|stories|site_settings|migrations|room_|social_|football_|prediction_|course_|house_ads|feature_)/i.test(b)) names.add(b.toLowerCase());
	try {
		const { readdirSync, readFileSync } = require_builtin_esm_external_require_node_fs();
		const migDir = join(PROJECT, "migrations");
		if (!existsSync(migDir)) return {
			file: "",
			line: null
		};
		const files = readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort().reverse();
		let best = {
			file: "",
			line: null,
			score: 0
		};
		for (const f of files) {
			const rel = `migrations/${f}`;
			const content = readFileSync(join(migDir, f), "utf8");
			let score = 0;
			let lineHit = null;
			const lines = content.split("\n");
			for (const name of names) if (content.toLowerCase().includes(name)) {
				score += 2;
				if (lineHit == null) {
					const idx = lines.findIndex((l) => l.toLowerCase().includes(name));
					if (idx >= 0) lineHit = idx + 1;
				}
			}
			if (score > best.score) best = {
				file: rel,
				line: lineHit,
				score
			};
		}
		if (best.score > 0) return {
			file: best.file,
			line: best.line
		};
	} catch {}
	return {
		file: "",
		line: null
	};
}
async function reportSqlErrorFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const message = data.message || "SQL error";
	const stack = data.stack || "";
	const fromStack = locateSourceFromStack(stack, message);
	const fromMig = locateSqlMigrationFile(message, `${stack}\n${data.sql || ""}`);
	const file = fromStack.file || fromMig.file;
	const line = fromStack.line ?? fromMig.line;
	const id = crypto.randomUUID();
	const meta = {
		kind: "sql",
		sqlPreview: (data.sql || "").slice(0, 1500),
		locatedMigration: fromMig.file
	};
	try {
		await q(`insert into site_error_logs
         (id, level, source, message, stack, path, user_id, meta_json, suspected_file, suspected_line, env)
         values ($1,'error',$2,$3,$4,$5,$6,$7,$8,$9,'server')`, [
			id,
			data.source || "sql",
			message.slice(0, 4e3),
			`${stack}\n--- SQL ---\n${(data.sql || "").slice(0, 2e3)}`.slice(0, 8e3),
			data.path || "",
			context?.user?.id || "",
			JSON.stringify(meta),
			file,
			line
		]);
	} catch {
		await q(`insert into site_error_logs (id, level, source, message, stack, path)
         values ($1,'error',$2,$3,$4,$5)`, [
			id,
			data.source || "sql",
			message.slice(0, 4e3),
			stack.slice(0, 8e3),
			data.path || ""
		]).catch(() => null);
	}
	return {
		ok: true,
		id,
		suspectedFile: file,
		suspectedLine: line,
		isSql: true
	};
}
async function adminListSqlErrorsFn() {
	return { errors: await q(`select * from site_error_logs
       where resolved = false
         and (
           source ilike '%sql%'
           or message ~* 'relation|column|SQLSTATE|postgres|syntax error|duplicate key|constraint'
           or coalesce(meta_json,'') ilike '%sql%'
         )
       order by created_at desc
       limit 100`).catch(() => []) };
}
async function adminPreviewMigrationFn(opts) {
	const data = opts?.data;
	opts?.context;
	if (!data.path.startsWith("migrations/") || !data.path.endsWith(".sql")) throw new Error("Only migrations/*.sql allowed.");
	const { readFileSync } = await import("node:fs");
	const { resolve, relative, normalize } = await import("node:path");
	const abs = resolve(PROJECT, normalize(data.path));
	if (relative(PROJECT, abs).startsWith("..")) throw new Error("Path not allowed");
	if (!existsSync(abs)) throw new Error("File missing");
	return {
		path: data.path,
		content: readFileSync(abs, "utf8")
	};
}
//#endregion
export { adminGetErrorWithCodeFn, adminListSqlErrorsFn, adminPreviewMigrationFn, isSqlErrorMessage, locateSourceFromStack, locateSqlMigrationFile, reportSqlErrorFn, reportSystemErrorFn };

//# sourceMappingURL=system-errors.server-Dszju-A-.js.map