import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { C as submitAuthorAppFn } from "./varient-parity-BycGItx6.js";
import { t as Route } from "./become-author-D29ZXvxd.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
//#region src/routes/become-author.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BecomeAuthorPage() {
	const { chrome } = Route.useLoaderData();
	const [displayName, setDisplayName] = (0, import_react.useState)("");
	const [bio, setBio] = (0, import_react.useState)("");
	const [samplesUrl, setSamplesUrl] = (0, import_react.useState)("");
	const [topics, setTopics] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		setErr("");
		try {
			const res = await submitAuthorAppFn({ data: {
				displayName,
				bio,
				samplesUrl,
				topics
			} });
			if (res.ok) setMsg("Application submitted. We will review and email you.");
			else setErr(res.error || "Could not submit. Sign in first.");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-4 py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl font-semibold",
					children: "Become an author"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mute",
					children: [
						"Apply to write for ",
						chrome?.siteName || "Ledgerline",
						". Approved writers get a desk, earnings, and a public profile."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 rounded border border-line bg-card/60 p-3 text-sm text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-ink",
							children: "Verification is free."
						}),
						" We review applications on quality and profile completeness. Optionally, after you apply, you may pay a",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "review prioritization" }),
						" fee only to move your application earlier in the queue. Paying does ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
						" guarantee approval and is never required to publish. Standard free review remains available.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "text-claret underline",
							href: "/how-it-works/author_verify",
							children: "How verification works"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit,
					className: "mt-8 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Display name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								required: true,
								value: displayName,
								onChange: (e) => setDisplayName(e.target.value),
								className: "mt-1 w-full rounded border border-line bg-bg px-3 py-2"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Bio / pitch", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								required: true,
								rows: 5,
								value: bio,
								onChange: (e) => setBio(e.target.value),
								className: "mt-1 w-full rounded border border-line bg-bg px-3 py-2",
								placeholder: "Tell us about your experience and the beats you cover…"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Sample work URL", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: samplesUrl,
								onChange: (e) => setSamplesUrl(e.target.value),
								className: "mt-1 w-full rounded border border-line bg-bg px-3 py-2",
								placeholder: "https://"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Topics", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: topics,
								onChange: (e) => setTopics(e.target.value),
								className: "mt-1 w-full rounded border border-line bg-bg px-3 py-2",
								placeholder: "Politics, business, culture…"
							})]
						}),
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-600",
							children: err
						}) : null,
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-green-700",
							children: msg
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "rounded-lg bg-claret px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50",
							children: busy ? "Submitting…" : "Submit application"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { BecomeAuthorPage as component };

//# sourceMappingURL=become-author-DxIORWTT.js.map