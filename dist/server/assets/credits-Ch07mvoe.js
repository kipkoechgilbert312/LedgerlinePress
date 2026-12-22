import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { a as buyLeadCreditsFn } from "./daily-revenue-function-Dy5lkrn_.js";
import { t as Route } from "./credits-CVu2ARpL.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
import { t as PaymentOptionsPanel } from "./payment-verify-form-Bcatd7B9.js";
//#region src/lib/news/lead-credits-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var myLeadCreditsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9a5b4c33317b7b6efb6a97759920a0f5a3a54b5a5321a814c794549c9577d845"));
//#endregion
//#region src/routes/leads/credits.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function LeadCreditsPage() {
	const { chrome, cfg } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [balance, setBalance] = (0, import_react.useState)(0);
	const [orderId, setOrderId] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (user) myLeadCreditsFn().then((r) => setBalance(r.balance)).catch(() => void 0);
	}, [user]);
	async function buy(packIndex) {
		try {
			const res = await buyLeadCreditsFn({ data: { packIndex } });
			setOrderId(res.orderId);
			setAmount(res.amountCents);
			setMsg(`Pay for ${res.credits} credits.`);
		} catch (e) {
			setMsg(e?.message || "Failed");
		}
	}
	let packs = [{
		n: 10,
		price_cents: 15e3
	}, {
		n: 50,
		price_cents: 6e4
	}];
	try {
		const extra = typeof cfg?.extra === "string" ? JSON.parse(cfg.extra) : cfg?.extra;
		if (extra?.pack_sizes?.length) packs = extra.pack_sizes;
	} catch {}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Lead credits"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Each form lead from your articles costs 1 credit."
				}),
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm",
					children: [
						"Balance: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: balance }),
						" credits"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline text-teal-800",
						children: "Sign in"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 space-y-2",
					children: packs.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: btnClass + " w-full",
						disabled: !user || cfg?.enabled === false,
						onClick: () => void buy(i),
						children: [
							p.n,
							" credits — KSh ",
							(p.price_cents / 100).toLocaleString()
						]
					}, i))
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: msg
				}) : null,
				orderId && amount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentOptionsPanel, {
						featureKey: "lead_credits",
						amountCents: amount,
						refId: orderId,
						description: "Lead credits"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { LeadCreditsPage as component };

//# sourceMappingURL=credits-Ch07mvoe.js.map