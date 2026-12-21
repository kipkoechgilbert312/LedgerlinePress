import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { n as brandBody, o as brandSubject, t as BRAND_NAME } from "./ledgerlinepress-branding-Bfqut3NM.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/hr-integrations.server.ts
/**
* Applicant Kanban, job skills/types, notification templates,
* Twilio/WhatsApp/OpenAI/n8n hooks, theme, 2FA flags, reports.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
function renderTemplate(str, vars) {
	return (str || "").replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
}
var employerKanbanFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("22ad280439b897a5c702e21efbf51115c03af89f4dc9080ed2e3248276130070"));
var employerMoveKanbanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5dd962aff3055afa91288c067193b8465d91287eab42a45c506613032692b1d7"));
var listJobSkillsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("55f7226649d602dd71a06557650b05148e4c9f45fec221080e8d5d51f7e98286"));
var listJobTypesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("af89c1a6058e253de28f432ac19f1bd7892cb895fead076800abae9e00323dd5"));
var setJobSkillsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("476d6a3298d4567a867d1c20c6127d47c737dd9cef9e9bf9d55c319222cc7ee7"));
var listNotificationTemplatesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("fc1937fca377208b9a10bb2d19da5a195ae4af8b91b15bba51ceb616bf52bcb4"));
var saveNotificationTemplateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a5dda0a2e92684966fc7895e3e94cef267cef3606187522e0e2abe9dae46c9de"));
async function sendTemplatedMessage(channel, templateKey, to, vars) {
	const tpl = await q1(`select * from notification_templates where channel = $1 and template_key = $2 and enabled = true`, [channel, templateKey]);
	if (!tpl) return {
		sent: false,
		reason: "template_missing"
	};
	const subject = brandSubject(renderTemplate(String(tpl.subject || ""), vars));
	const body = brandBody(renderTemplate(String(tpl.body || ""), vars));
	if (channel === "email") {
		try {
			const host = process.env.SMTP_HOST;
			const user = process.env.SMTP_USER;
			const pass = process.env.SMTP_PASS;
			if (host && user) {
				await (await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1))).createTransport({
					host,
					port: Number(process.env.SMTP_PORT || 587),
					auth: {
						user,
						pass
					}
				}).sendMail({
					from: `"${BRAND_NAME}" <${process.env.SMTP_FROM || user}>`,
					to,
					subject,
					text: body
				});
				return { sent: true };
			}
		} catch (e) {
			console.error("template email", e);
		}
		return {
			sent: false,
			reason: "smtp"
		};
	}
	if (channel === "sms") {
		const integ = await q1(`select * from integration_settings where id = 1`);
		if (!integ?.twilio_enabled) return {
			sent: false,
			reason: "twilio_disabled"
		};
		const sid = process.env.TWILIO_ACCOUNT_SID;
		const token = process.env.TWILIO_AUTH_TOKEN;
		const from = integ.twilio_from_number || process.env.TWILIO_FROM;
		if (!sid || !token || !from) return {
			sent: false,
			reason: "twilio_env"
		};
		try {
			const auth = Buffer.from(`${sid}:${token}`).toString("base64");
			const params = new URLSearchParams({
				To: to,
				From: from,
				Body: body.slice(0, 1500)
			});
			const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
				method: "POST",
				headers: {
					Authorization: `Basic ${auth}`,
					"Content-Type": "application/x-www-form-urlencoded"
				},
				body: params.toString()
			});
			if (!res.ok) return {
				sent: false,
				reason: await res.text()
			};
			return { sent: true };
		} catch (e) {
			console.error("twilio", e);
			return {
				sent: false,
				reason: "twilio_error"
			};
		}
	}
	if (channel === "whatsapp") {
		const integ = await q1(`select * from integration_settings where id = 1`);
		if (!integ?.whatsapp_enabled) return {
			sent: false,
			reason: "whatsapp_disabled"
		};
		const sid = process.env.TWILIO_ACCOUNT_SID;
		const token = process.env.TWILIO_AUTH_TOKEN;
		const from = integ.whatsapp_from || process.env.TWILIO_WHATSAPP_FROM;
		if (sid && token && from) try {
			const auth = Buffer.from(`${sid}:${token}`).toString("base64");
			const params = new URLSearchParams({
				To: to.startsWith("whatsapp:") ? to : `whatsapp:${to}`,
				From: from.startsWith("whatsapp:") ? from : `whatsapp:${from}`,
				Body: body.slice(0, 1500)
			});
			const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
				method: "POST",
				headers: {
					Authorization: `Basic ${auth}`,
					"Content-Type": "application/x-www-form-urlencoded"
				},
				body: params.toString()
			});
			if (!res.ok) return {
				sent: false,
				reason: await res.text()
			};
			return { sent: true };
		} catch (e) {
			console.error("whatsapp", e);
		}
		return {
			sent: false,
			reason: "whatsapp_config"
		};
	}
	return { sent: false };
}
var getIntegrationSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f241cda60ca3792e3f2860df8afd8faddd9d76c71f39748a39946453ff621e54"));
var saveIntegrationSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d3e6f3247ba6a8592d85728fb69c22e24866ae19b62a75eeb9cb55001559d730"));
var getThemeSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("24e9b5b26522df2be1a81ea1baa9a36656aa29d984984f986c7f780efa822f61"));
var saveThemeSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e49ebf908a6e6d973ab6f7fc27df20a135e0bdd7cfa0cd6718760bdb3d74bb4f"));
var triggerN8nWebhookFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5aafb79263ffb9ef16b5a192ab77f5cf7e857c3931d3621c54e934443a532198"));
var openaiAssistFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5e4543c57943bab952720f5f78ec1cb8ea89b8826d04e2b8b31aad34504551fe"));
var setup2faFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("b5b76c326833f6ed8dc9ff4d7c2c2bd7f2b9170b848254e5190f1bdf695ba812"));
var enable2faFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1429acb309ab83ff158941d14e86706db4be229c634d11708f299536a51f6929"));
var employerReportFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b48926f6354589aaea2fe4143fc9584d4e593caade94427c9d670e79b39568d5"));
//#endregion
export { employerKanbanFn, employerMoveKanbanFn, employerReportFn, enable2faFn, getIntegrationSettingsFn, getThemeSettingsFn, listJobSkillsFn, listJobTypesFn, listNotificationTemplatesFn, openaiAssistFn, saveIntegrationSettingsFn, saveNotificationTemplateFn, saveThemeSettingsFn, sendTemplatedMessage, setJobSkillsFn, setup2faFn, triggerN8nWebhookFn };

//# sourceMappingURL=hr-integrations.server-B8Lvx3Hp.js.map