import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { a as seoManagerListFn, c as seoPlanSaveFn, i as seoExternalLinksFn, l as seoRuleSaveFn, o as seoManagerSaveFn, r as seoBrokenLinksFn, s as seoPlanFn } from "./seo-manager-C7myHASn.js";
import { n as seoChecks, t as plainText } from "./seo-checks-BXV7dh1Y.js";
//#region src/lib/news/seo-intelligence-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("716ab3c791b41f23e69fa25992533103eb13b878a715fce7c3587beec9418bac"));
var saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("961d9dfddac690c210b82e94b9691d219612857b3eb1104ef55fcdc6e381d8ed"));
var syncGscFn = createServerFn({ method: "POST" }).handler(createSsrRpc("03f1feda15dd0b1e285406566d803bcfa3284125bb0a5741609c9a61c887ed35"));
var runPageSpeedFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("eea834811ed94765a3e2f743c308f301638d065a822acd8f0cf2603147dc71d2"));
var runInternalSeoAuditFn = createServerFn({ method: "POST" }).handler(createSsrRpc("cc7c566662ab92ba5f918b7a76f1b00163926d472ccf6e65bf00bc76d77d5012"));
var listSeoDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c30d4d005adc837d05b77ae1b6df9c9e8b85693d6aad3cda8a9c5f67f7dc6685"));
var generateSeoRecommendationsFn = createServerFn({ method: "POST" }).handler(createSsrRpc("8484a0d54317a5a6bf47bfb4e960ecd2510ac0ab74a0bcf68bbab3659c58c4a0"));
//#endregion
//#region src/lib/news/seo-partners.ts
var partnersListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4807dd2f642e9fc07ae90023a16059c37e867c94efe1d3693dd5fdb73671122e"));
var partnerSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("78bc7385769e658f014b22a1067297558589d82cdd51fb09cb1161f52828a8a9"));
var researchSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("57664d69fb696b37a600db0e97d37d2ea9614704bf330103becb0df7811ccadb"));
/** Totals only: no employer names or contact details leave the database. */
var jobFiguresFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((months) => Math.min(24, Math.max(1, Math.floor(Number(months) || 3)))).handler(createSsrRpc("1214d8cfd5ffe349658561602bb4e0ee498175f2eda8e94ff9350c12465958f4"));
var partnerDeleteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("843998eff784dcddb3df42e6f166c8426e948f5d9fdf19bcbdd1aef8c7b68306"));
//#endregion
//#region src/components/seo-partners-panel.tsx
var STATUSES = [
	"to contact",
	"contacted",
	"replied",
	"agreed",
	"declined"
];
var newPartner = {
	name: "",
	email: "",
	status: STATUSES[0],
	notes: ""
};
var outline = {
	title: "What Kenyan employers are asking for",
	body: "Questions: Which roles and skills appear most? How much experience is required? How many adverts state pay or allow remote work?\nData: job adverts from a fixed period, without personal details.\nMethod: tag adverts, then have a second person check a sample.\nLimits: online adverts miss informal hiring.\nOutputs: short report, news story, explainer for job seekers.\n"
};
var EMAILS = [[
	"Research email",
	"Joint research on Kenya’s job market",
	"I’m [Your name] from LedgerlinePress. We’re planning a short report on what employers ask for in job adverts. Would you be open to contributing expert comment or reviewing our method? We would credit you and share the findings before publication."
], [
	"Column email",
	"Invitation to write for LedgerlinePress",
	"I’m [Your name] from LedgerlinePress. Would you be interested in writing a guest article of about 800 words for our readers, with a byline? Our editors would agree any changes with you."
]];
var mailto = (p, subject, text) => `mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hello ${p.name},\n\n${text}\n\nKind regards,\n[Your name]`)}`;
function SeoPartnersPanel() {
	const [data, setData] = (0, import_react.useState)(null);
	const [partner, setPartner] = (0, import_react.useState)(newPartner);
	const [doc, setDoc] = (0, import_react.useState)(outline);
	const [msg, setMsg] = (0, import_react.useState)("");
	const fail = (e) => setMsg(e?.message || "Request failed");
	const load = () => partnersListFn().then(setData);
	(0, import_react.useEffect)(() => {
		load().catch(fail);
	}, []);
	const remove = (kind, id) => void partnerDeleteFn({ data: {
		kind,
		id
	} }).then(() => {
		setPartner(newPartner);
		setDoc(outline);
		setMsg("Deleted.");
		return load();
	}).catch(fail);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2 border-t pt-4 text-xs",
		children: [
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-claret",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Partnerships"
			}),
			[
				"name",
				"email",
				"notes"
			].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				"aria-label": k,
				placeholder: k[0].toUpperCase() + k.slice(1),
				value: partner[k],
				onChange: (e) => setPartner({
					...partner,
					[k]: e.target.value
				})
			}, k)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: inputClass,
				"aria-label": "Status",
				value: partner.status,
				onChange: (e) => setPartner({
					...partner,
					status: e.target.value
				}),
				children: STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void partnerSaveFn({ data: partner }).then(() => {
					setPartner(newPartner);
					setMsg("Saved.");
					return load();
				}).catch(fail),
				children: "Save partner"
			}),
			" ",
			partner.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "underline",
					onClick: () => setPartner(newPartner),
					children: "New"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-claret",
					onClick: () => remove("partner", partner.id),
					children: "Delete"
				})
			] }),
			data?.partners.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "font-semibold underline",
					onClick: () => setPartner(p),
					children: p.name
				}),
				" (",
				p.status,
				")",
				" ",
				p.email && EMAILS.map(([label, subject, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "mr-2 underline",
					href: mailto(p, subject, text),
					children: label
				}, label))
			] }, p.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Research"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				"aria-label": "Research title",
				value: doc.title,
				onChange: (e) => setDoc({
					...doc,
					title: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: areaClass,
				"aria-label": "Research notes",
				rows: 10,
				value: doc.body,
				onChange: (e) => setDoc({
					...doc,
					body: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void jobFiguresFn({ data: 3 }).then((t) => setDoc((d) => ({
					...d,
					body: `${d.body}\n${t}`
				}))).catch(fail),
				children: "Add job figures (3 months)"
			}),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void researchSaveFn({ data: doc }).then(() => {
					setMsg("Saved.");
					if (!doc.id) setDoc(outline);
					return load();
				}).catch(fail),
				children: "Save research"
			}),
			" ",
			doc.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "underline",
					onClick: () => setDoc(outline),
					children: "New"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-claret",
					onClick: () => remove("research", doc.id),
					children: "Delete"
				})
			] }),
			data?.research.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "block underline",
				onClick: () => setDoc(r),
				children: r.title
			}, r.id))
		]
	});
}
//#endregion
//#region src/components/seo-control-panel.tsx
var KEY_PAGES = [
	"/",
	"/jobs",
	"/events",
	"/recipes",
	"/services",
	"/hope",
	"/explore-services",
	"/about"
];
var blank = {
	path: "",
	title: "",
	description: "",
	noindex: false
};
/** Reads the server HTML, so it shows what a crawler gets. */
async function inspect(path) {
	const res = await fetch(path, { credentials: "omit" });
	const doc = new DOMParser().parseFromString(await res.text(), "text/html");
	const has = (s) => doc.querySelector(s) ? "yes" : "NO";
	const blocked = /noindex/.test(`${res.headers.get("x-robots-tag")} ${doc.querySelector("meta[name=\"robots\"]")?.getAttribute("content")}`);
	return `${path}: ${res.status}, ${blocked ? "noindex" : "indexable"}, title ${has("title")}, description ${has("meta[name=\"description\"]")}, canonical ${has("link[rel=\"canonical\"]")}, structured data ${has("script[type=\"application/ld+json\"]")}, heading ${has("h1")}`;
}
function SeoControlPanel() {
	const [data, setData] = (0, import_react.useState)(null);
	const [rule, setRule] = (0, import_react.useState)(blank);
	const [item, setItem] = (0, import_react.useState)({
		topic: "",
		title: "",
		due: ""
	});
	const [path, setPath] = (0, import_react.useState)("");
	const [report, setReport] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const load = () => seoPlanFn().then(setData);
	const run = (p) => p.then(load).then(() => setMsg("Saved.")).catch((e) => setMsg(e?.message || "Failed"));
	(0, import_react.useEffect)(() => {
		load().catch((e) => setMsg(e?.message || "Failed"));
	}, []);
	const check = async (paths) => {
		setReport(["Checking…"]);
		const out = [];
		for (const p of paths) out.push(await inspect(p).catch(() => `${p}: could not load`));
		setReport(out);
	};
	const input = (value, placeholder, set, type = "text") => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type,
		className: inputClass,
		"aria-label": placeholder,
		placeholder,
		value,
		onChange: (e) => set(e.target.value)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2 border-t pt-4 text-xs",
		children: [
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-claret",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Page check"
			}),
			input(path, "Path, e.g. /jobs", setPath),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => path.startsWith("/") && !path.startsWith("//") && void check([path]),
				children: "Check page"
			}),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void check(KEY_PAGES),
				children: "Check key pages"
			}),
			report.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "break-all",
				children: r
			}, r)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Page rules"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Use \"*\" to set the site name and default description." }),
			input(rule.path, "Path", (v) => setRule({
				...rule,
				path: v
			})),
			input(rule.title, "Title", (v) => setRule({
				...rule,
				title: v
			})),
			input(rule.description, "Description", (v) => setRule({
				...rule,
				description: v
			})),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: rule.noindex,
					onChange: (e) => setRule({
						...rule,
						noindex: e.target.checked
					})
				}), " Hide from search engines"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void run(seoRuleSaveFn({ data: rule })),
				children: "Save rule"
			}),
			data?.rules.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "underline",
					onClick: () => setRule(r),
					children: [r.path, r.noindex ? " (noindex)" : ""]
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-claret",
					onClick: () => void run(seoRuleSaveFn({ data: {
						...r,
						remove: true
					} })),
					children: "Remove"
				})
			] }, r.path)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Editorial calendar by topic"
			}),
			input(item.topic, "Topic cluster", (v) => setItem({
				...item,
				topic: v
			})),
			input(item.title, "Story idea", (v) => setItem({
				...item,
				title: v
			})),
			input(item.due, "Due date", (v) => setItem({
				...item,
				due: v
			}), "date"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void run(seoPlanSaveFn({ data: item })),
				children: "Add"
			}),
			data?.plan.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: p.done,
						onChange: () => void run(seoPlanSaveFn({ data: { id: p.id } }))
					}),
					" ",
					p.topic,
					": ",
					p.title,
					" ",
					p.due
				]
			}, p.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Article visits by device and country (30 days)"
			}),
			data?.audience.map((rows, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: rows.map((r) => `${r.name}: ${r.visits}`).join(", ") || "No data yet" }, i)),
			[["Topics", data?.topics], ["Authors", data?.authors]].map(([label, rows]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-sm font-semibold",
				children: [label, ": external visits / stayed 30s (30 days)"]
			}), rows?.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				r.name,
				": ",
				r.visits,
				" / ",
				r.engaged
			] }, r.name))] }, label))
		]
	});
}
//#endregion
//#region src/components/seo-manager-panel.tsx
function SeoManagerPanel() {
	const [search, setSearch] = (0, import_react.useState)("");
	const [data, setData] = (0, import_react.useState)(null);
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [scan, setScan] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [ext, setExt] = (0, import_react.useState)(null);
	const [checking, setChecking] = (0, import_react.useState)(false);
	async function checkExternal() {
		setChecking(true);
		try {
			const more = ext && ext.next < ext.total;
			const r = await seoExternalLinksFn({ data: more ? ext.next : 0 });
			setExt({
				...r,
				problems: [...more ? ext.problems : [], ...r.problems]
			});
		} catch (e) {
			fail(e);
		}
		setChecking(false);
	}
	const fail = (e) => setMsg(e?.message || "Request failed");
	const load = () => seoManagerListFn({ data: search }).then(setData).catch(fail);
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function save() {
		try {
			await seoManagerSaveFn({ data: edit });
			setEdit(null);
			setMsg("Saved.");
			await load();
		} catch (e) {
			fail(e);
		}
	}
	const field = (key, label, Tag = "input") => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-xs",
		children: [
			label,
			key !== "slug" && ` (${edit[key].length} characters)`,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				className: Tag === "input" ? inputClass : areaClass,
				value: edit[key],
				onChange: (e) => setEdit({
					...edit,
					[key]: e.target.value
				})
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3 border-t pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Article SEO, redirects and referrals"
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-claret",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass,
					placeholder: "Search title or slug",
					value: search,
					onChange: (e) => setSearch(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: btnClass,
					onClick: () => void load(),
					children: "Search"
				})]
			}),
			edit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					field("seoTitle", "SEO title"),
					field("seoDescription", "Meta description", "textarea"),
					field("slug", "URL slug (the old address will redirect)"),
					seoChecks({
						...edit,
						description: edit.seoDescription
					}).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs",
						children: ["• ", c]
					}, c)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "text-xs underline",
						onClick: () => setEdit({
							...edit,
							seoDescription: plainText(edit.body).slice(0, 155)
						}),
						children: "Suggest description from the story"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "text-xs underline",
						onClick: () => void navigator.clipboard?.writeText(`${edit.seoTitle || edit.title}\n\n${edit.seoDescription}\n${window.location.origin}/story/${edit.slug}`),
						children: "Copy social caption"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: btnClass,
						onClick: () => void save(),
						children: "Save"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "text-xs underline",
						onClick: () => setEdit(null),
						children: "Cancel"
					})
				]
			}) : data?.articles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "block text-left text-sm underline",
				onClick: () => setEdit(a),
				children: [
					a.title,
					" (",
					seoChecks({
						...a,
						description: a.seoDescription
					}).length,
					" suggestions)"
				]
			}, a.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void seoBrokenLinksFn().then(setScan).catch(fail),
				children: "Scan internal links"
			}),
			scan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs",
				children: [
					scan.checked,
					" articles checked, ",
					scan.broken.length,
					" broken story links."
				]
			}),
			scan?.broken.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs",
				children: [
					b.page,
					" → ",
					b.link
				]
			}, i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				disabled: checking,
				onClick: () => void checkExternal(),
				children: checking ? "Checking…" : ext && ext.next < ext.total ? "Check next 10 links" : "Check external links"
			}),
			ext && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs",
				children: [
					ext.next,
					" of ",
					ext.total,
					" external links checked, ",
					ext.problems.length,
					" to review."
				]
			}),
			ext?.problems.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "break-all text-xs",
				children: [
					p.page,
					" → ",
					p.link,
					" (",
					p.problem,
					")"
				]
			}, p.link)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-xs font-semibold",
				children: "Referral sources, last 30 days (visits / stayed 30s)"
			}),
			data?.sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs",
				children: [
					s.source,
					": ",
					s.visits,
					" / ",
					s.engaged
				]
			}, s.source)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-xs font-semibold",
				children: "Redirects"
			}),
			data?.redirects.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "break-all text-xs",
				children: [
					r.from,
					" → ",
					r.to
				]
			}, r.from))
		]
	});
}
//#endregion
//#region src/routes/desk/seo.tsx?tsr-split=component
function DeskSeoPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [dash, setDash] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [showSettings, setShowSettings] = (0, import_react.useState)(false);
	const [saJson, setSaJson] = (0, import_react.useState)("");
	const [siteUrl, setSiteUrl] = (0, import_react.useState)("");
	const [origin, setOrigin] = (0, import_react.useState)("");
	const [psiKey, setPsiKey] = (0, import_react.useState)("");
	const [psiUrl, setPsiUrl] = (0, import_react.useState)("");
	const [clearGsc, setClearGsc] = (0, import_react.useState)(false);
	const [clearPsi, setClearPsi] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			const [s, d] = await Promise.all([getSeoIntelligenceSettingsFn(), listSeoDashboardFn()]);
			setSettings(s);
			setDash(d);
			setSiteUrl(s.gscSiteUrl || "");
			setOrigin(s.siteOrigin || "");
			if (!s.gscConfigured && !s.psiConfigured) setShowSettings(true);
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed to load SEO Intelligence");
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	async function run(label, fn) {
		setBusy(true);
		setMsg("");
		try {
			const r = await fn();
			setMsg(typeof r === "object" && r && "message" in r ? String(r.message) : `${label} done.`);
			await refresh();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : `${label} failed`);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "SEO Intelligence"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Search Console (optional), PageSpeed, internal audits, and content opportunities. Admin only — secrets never leave the server."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => setShowSettings((v) => !v),
					children: showSettings ? "Hide settings" : "Settings"
				})]
			}),
			showSettings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-3 rounded-xl border border-line bg-card p-4",
				onSubmit: (e) => {
					e.preventDefault();
					run("Save settings", () => saveSeoIntelligenceSettingsFn({ data: {
						gscServiceAccountJson: clearGsc ? "CLEAR" : saJson || void 0,
						gscSiteUrl: siteUrl,
						siteOrigin: origin,
						psiApiKey: clearPsi ? "CLEAR" : psiKey || void 0,
						clearGsc,
						clearPsi
					} }));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "GSC: paste service account JSON (Search Console access). PSI: optional API key. Site origin limits audit fetches (same-origin only)."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["GSC property URL", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: siteUrl,
							onChange: (e) => setSiteUrl(e.target.value),
							placeholder: "https://www.example.com/ or sc-domain:example.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["Site origin (audit allow-list)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: origin,
							onChange: (e) => setOrigin(e.target.value),
							placeholder: "https://www.example.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["Service account JSON", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass + " mt-1 w-full font-mono text-xs",
							rows: 4,
							value: saJson,
							onChange: (e) => setSaJson(e.target.value),
							placeholder: settings?.gscConfigured ? "(leave blank to keep existing)" : "{ ... }"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: clearGsc,
							onChange: (e) => setClearGsc(e.target.checked)
						}), "Remove saved service account"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-xs font-semibold",
						children: ["PageSpeed API key (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " mt-1 w-full",
							value: psiKey,
							onChange: (e) => setPsiKey(e.target.value),
							placeholder: settings?.psiConfigured ? "••••••••" : ""
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: clearPsi,
							onChange: (e) => setClearPsi(e.target.checked)
						}), "Remove PSI key"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " bg-claret text-white",
						disabled: busy,
						children: "Save settings"
					}),
					settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: [
							"Status: GSC ",
							settings.gscConfigured ? `configured (${settings.gscServiceAccountEmail})` : "not set",
							" · PSI",
							" ",
							settings.psiConfigured ? "configured" : "not set",
							" · Last GSC sync ",
							settings.lastGscSyncAt || "—",
							" · Last audit ",
							settings.lastAuditAt || "—"
						]
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("GSC sync", () => syncGscFn()),
						children: "Sync Search Console"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("Audit", () => runInternalSeoAuditFn()),
						children: "Run internal audit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void run("Recommendations", () => generateSeoRecommendationsFn()),
						children: "Generate recommendations"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "URL for PageSpeed",
								value: psiUrl,
								onChange: (e) => setPsiUrl(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: busy || !psiUrl,
								onClick: () => void run("PSI mobile", () => runPageSpeedFn({ data: {
									url: psiUrl,
									strategy: "mobile"
								} })),
								children: "PSI mobile"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: busy || !psiUrl,
								onClick: () => void run("PSI desktop", () => runPageSpeedFn({ data: {
									url: psiUrl,
									strategy: "desktop"
								} })),
								children: "PSI desktop"
							})
						]
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null,
			dash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Top queries"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 max-h-64 overflow-auto text-xs",
							children: [(dash.topQueries || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									r.query,
									" · ",
									r.clicks,
									" clicks · pos ",
									Number(r.position).toFixed(1)
								]
							}, i)), !(dash.topQueries || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-mute",
								children: "Sync GSC to populate."
							}) : null]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Top pages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-64 overflow-auto text-xs",
							children: (dash.topPages || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1 truncate",
								children: [
									r.page,
									" · ",
									r.clicks,
									" clicks"
								]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3 md:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Audit issues"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-48 overflow-auto text-xs",
							children: (dash.issues || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: r.severity
									}),
									" · ",
									r.issue_type,
									" · ",
									r.url,
									" — ",
									r.detail
								]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line p-3 md:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Recommendations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-48 overflow-auto text-xs",
							children: (dash.recommendations || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-b border-line py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.query }),
									" — ",
									r.reason
								]
							}, r.id))
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoManagerPanel, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoControlPanel, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoPartnersPanel, {})
		]
	});
}
//#endregion
export { DeskSeoPage as component };

//# sourceMappingURL=seo-D7KWSZKI.js.map