import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./certificate._code-DYi6V8TA.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
//#region src/routes/courses/certificate.$code.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CertificatePage() {
	const { chrome, certificate: cert, branding } = Route.useLoaderData();
	if (!cert) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Certificate not found."
		})
	});
	const issuer = cert.issuer_name || branding?.certificate_issuer_name || "Ledgerline";
	const stamp = cert.stamp_text || branding?.certificate_stamp_text || "Ledgerline Press";
	const footer = branding?.certificate_footer || "This certificate confirms successful completion of the course requirements.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2 print:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => window.print(),
					children: "Download / Print PDF"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses",
					className: "rounded-lg border border-line px-3 py-2 text-sm",
					children: "Courses"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				id: "certificate",
				className: "mt-4 border-4 border-claret bg-paper p-8 text-center shadow-lg sm:p-12",
				style: { fontFamily: "Georgia, serif" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs uppercase tracking-[0.3em] text-mute",
						children: "Certificate of completion"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 font-serif text-3xl text-claret sm:text-4xl",
						children: issuer
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-sm text-mute",
						children: "This is to certify that"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl",
						children: cert.recipient_name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-mute",
						children: "has successfully completed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-serif text-xl text-ink",
						children: cert.course_title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-sm",
						children: ["with a score of ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [Number(cert.score_percent).toFixed(0), "%"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-mute",
						children: [
							"Issued ",
							new Date(cert.issued_at).toLocaleDateString(),
							" · Code ",
							cert.certificate_code
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 flex flex-col items-center justify-center gap-2",
						children: [branding?.certificate_stamp_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							loading: "lazy",
							decoding: "async",
							src: branding.certificate_stamp_url,
							alt: "",
							className: "h-20 object-contain opacity-90"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-20 w-20 items-center justify-center rounded-full border-2 border-claret/60 text-center text-[10px] font-bold uppercase leading-tight text-claret",
							children: stamp
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-claret",
							children: stamp
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-xs text-mute",
						children: footer
					})
				]
			})]
		})
	});
}
//#endregion
export { CertificatePage as component };

//# sourceMappingURL=certificate._code-CaNQ0HVQ.js.map