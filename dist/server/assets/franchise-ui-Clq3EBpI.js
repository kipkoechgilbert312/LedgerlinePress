import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as franchiseHomeFn, r as debateVoteFn, t as debateFn } from "./franchise-CP7KwHjL.js";
//#region src/components/franchise-ui.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function StoryCards({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-4",
		children: stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: `/story/${s.slug}`,
			className: "flex gap-3 rounded-2xl bg-white p-3 text-neutral-900 no-underline shadow",
			children: [s.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: s.image,
				alt: "",
				loading: "lazy",
				className: "h-24 w-24 shrink-0 rounded-xl object-cover"
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-serif text-lg font-bold leading-snug",
						children: s.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold",
						style: { color: s.accent },
						children: s.franchise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2 text-sm text-neutral-600",
						children: s.dek
					})
				]
			})]
		}) }, s.slug))
	});
}
function HomeFranchises() {
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		franchiseHomeFn().then(setData).catch(() => null);
	}, []);
	if (!data?.franchises?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "my-8 px-3",
		"aria-label": "Editorial franchises",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-3xl font-bold",
				children: "Explore Our Franchises"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm opacity-70",
				children: "Original stories. Different perspectives."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex snap-x gap-3 overflow-x-auto pb-3",
				children: data.franchises.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `/franchises/${f.slug}`,
					className: "w-40 shrink-0 snap-start overflow-hidden rounded-3xl p-4 text-neutral-900 no-underline sm:w-52",
					style: { background: f.accent + "22" },
					children: [
						f.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: f.cover,
							alt: "",
							loading: "lazy",
							className: "mb-2 h-20 w-full rounded-2xl object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-2xl",
							children: f.icon
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-2 block font-bold leading-snug",
							children: f.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs font-semibold",
							style: { color: f.accent },
							children: f.description
						})
					]
				}, f.slug))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Debate, {}),
			data.stories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-3 mt-4 font-serif text-2xl font-bold",
				children: "Latest from our series"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCards, { stories: data.stories })] }) : null
		]
	});
}
function Debate() {
	const [p, setP] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		debateFn().then(setP).catch(() => null);
	}, []);
	if (!p) return null;
	const total = p.yes + p.no;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-4 rounded-3xl bg-violet-50 p-4 text-neutral-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-serif text-2xl font-bold",
				children: "The Great Kenyan Debate"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-2 font-bold",
				children: p.question
			}),
			[[
				1,
				p.yes_label,
				p.yes
			], [
				2,
				p.no_label,
				p.no
			]].map(([choice, label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "mb-2 flex w-full justify-between rounded-full bg-white px-4 py-3 text-left text-sm shadow",
				onClick: () => debateVoteFn({ data: {
					id: p.id,
					choice
				} }).then((r) => {
					setP(r);
					setNote("Your vote is in. One vote per reader.");
				}).catch(() => setNote("Sign in to vote.")),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: total ? Math.round(n / total * 100) + "%" : "" })]
			}, choice)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-xs",
				children: note || total + " votes"
			})
		]
	});
}
//#endregion
export { StoryCards as n, HomeFranchises as t };

//# sourceMappingURL=franchise-ui-Clq3EBpI.js.map