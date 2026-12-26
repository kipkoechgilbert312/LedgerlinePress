import { a as getSql } from "./db-RUbJNqVS.js";
//#region src/lib/news/security.ts
/** Security event logging + optional email alert hooks */
async function recentSecurityEvents(limit = 50) {
	return (await (await getSql())`
    select id, event_type, ip, path, detail, email_sent, created_at
    from security_events order by created_at desc limit ${limit}
  `).map((r) => ({
		id: String(r.id),
		eventType: String(r.event_type),
		ip: String(r.ip),
		path: String(r.path),
		detail: String(r.detail),
		emailSent: Boolean(r.email_sent),
		createdAt: String(r.created_at)
	}));
}
//#endregion
export { recentSecurityEvents };

//# sourceMappingURL=security-DxOHTsy0.js.map