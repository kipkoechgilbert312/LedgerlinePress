import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as myContentMonitorFn, r as myDashboardAnalyticsFn } from "./content-monitor-function-DKF0k8IA.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-ChG5f9KT.js";
//#region src/components/dashboard-charts.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function LineChart({ points, height = 140, color = "#7f1733", label }) {
	if (!points.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-mute py-6 text-center",
		children: "No data yet for this period."
	});
	const w = 320;
	const h = height;
	const pad = 16;
	const max = Math.max(1, ...points.map((p) => p.y));
	const coords = points.map((p, i) => {
		return `${pad + i * 288 / Math.max(1, points.length - 1)},${h - pad - p.y / max * (h - 32)}`;
	});
	const area = `${pad},${h - pad} ${coords.join(" ")} 304,${h - pad}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-1 text-[11px] font-semibold text-mute",
			children: label
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: `0 0 ${w} ${h}`,
			className: "w-full max-w-full",
			role: "img",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "chartFill",
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: color,
						stopOpacity: "0.35"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: color,
						stopOpacity: "0.02"
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
					fill: "url(#chartFill)",
					stroke: "none",
					points: area
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
					fill: "none",
					stroke: color,
					strokeWidth: "2.5",
					strokeLinejoin: "round",
					strokeLinecap: "round",
					points: coords.join(" ")
				}),
				points.map((p, i) => {
					const x = pad + i * 288 / Math.max(1, points.length - 1);
					const y = h - pad - p.y / max * (h - 32);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: x,
						cy: y,
						r: "2.5",
						fill: color
					}, i);
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between text-[10px] text-mute px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: points[0]?.x }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: points[points.length - 1]?.x })]
		})
	] });
}
function BarChart({ bars, height = 120, color = "#7f1733" }) {
	if (!bars.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-mute py-6 text-center",
		children: "No data yet."
	});
	const max = Math.max(1, ...bars.map((b) => b.value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-end gap-1",
		style: { height },
		children: bars.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col items-center gap-1 min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[9px] tabular-nums text-mute",
					children: b.value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full max-w-[28px] rounded-t-md",
					style: {
						height: `${Math.max(4, b.value / max * (height - 28))}px`,
						background: color,
						opacity: .75 + i % 3 * .08
					},
					title: `${b.label}: ${b.value}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-full truncate text-center text-[9px] text-mute",
					children: b.label
				})
			]
		}, i))
	});
}
function DonutChart({ slices, size = 120 }) {
	const total = slices.reduce((s, x) => s + x.value, 0) || 1;
	let angle = -90;
	const r = 40;
	const c = 50;
	const paths = [];
	for (const sl of slices) {
		const portion = sl.value / total * 360;
		const a1 = angle * Math.PI / 180;
		const a2 = (angle + portion) * Math.PI / 180;
		const x1 = c + r * Math.cos(a1);
		const y1 = c + r * Math.sin(a1);
		const x2 = c + r * Math.cos(a2);
		const y2 = c + r * Math.sin(a2);
		const large = portion > 180 ? 1 : 0;
		paths.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: `M ${c} ${c} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
			fill: sl.color
		}, sl.label));
		angle += portion;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 100",
			width: size,
			height: size,
			children: [paths, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "22",
				fill: "var(--color-card, #fffdf9)"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "text-xs space-y-1",
			children: slices.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "h-2.5 w-2.5 rounded-full",
						style: { background: s.color }
					}),
					s.label,
					": ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: s.value })
				]
			}, s.label))
		})]
	});
}
//#endregion
//#region src/components/dashboard-calendar.tsx
/**
* Month calendar for dashboard — content activity & payout markers.
*/
var KIND_COLOR = {
	engagement: "bg-claret/20 text-claret",
	earning: "bg-emerald-100 text-emerald-900",
	payout: "bg-amber-100 text-amber-950",
	content: "bg-sky-100 text-sky-900",
	other: "bg-line text-mute"
};
function DashboardCalendar({ events = [], title = "Calendar" }) {
	const [cursor, setCursor] = (0, import_react.useState)(() => {
		const n = /* @__PURE__ */ new Date();
		return new Date(n.getFullYear(), n.getMonth(), 1);
	});
	const year = cursor.getFullYear();
	const month = cursor.getMonth();
	const { cells, label } = (0, import_react.useMemo)(() => {
		const firstDow = new Date(year, month, 1).getDay();
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const list = [];
		for (let i = 0; i < firstDow; i++) list.push({
			day: null,
			key: `e${i}`
		});
		for (let d = 1; d <= daysInMonth; d++) {
			const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
			list.push({
				day: d,
				key: dateStr,
				dateStr
			});
		}
		return {
			cells: list,
			label: cursor.toLocaleString(void 0, {
				month: "long",
				year: "numeric"
			})
		};
	}, [
		year,
		month,
		cursor
	]);
	const byDate = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const ev of events) {
			const k = String(ev.date).slice(0, 10);
			if (!m.has(k)) m.set(k, []);
			m.get(k).push(ev);
		}
		return m;
	}, [events]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const selectedEvents = selected ? byDate.get(selected) || [] : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-card p-4 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-serif text-lg text-ink",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-full border border-line px-2 py-1 text-xs",
							onClick: () => setCursor(new Date(year, month - 1, 1)),
							children: "←"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-[8rem] text-center text-xs font-semibold",
							children: label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-full border border-line px-2 py-1 text-xs",
							onClick: () => setCursor(new Date(year, month + 1, 1)),
							children: "→"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-mute",
				children: [
					"Sun",
					"Mon",
					"Tue",
					"Wed",
					"Thu",
					"Fri",
					"Sat"
				].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: d }, d))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 grid grid-cols-7 gap-1",
				children: cells.map((c) => {
					if (c.day == null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-square" }, c.key);
					const evs = byDate.get(c.dateStr) || [];
					const isSel = selected === c.dateStr;
					const isToday = c.dateStr === (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSelected(c.dateStr),
						className: "relative aspect-square rounded-lg border text-xs transition " + (isSel ? "border-claret bg-claret/10" : "border-transparent hover:border-line") + (isToday ? " ring-1 ring-claret/40" : ""),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: c.day
						}), evs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5",
							children: evs.slice(0, 3).map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1 w-1 rounded-full " + (e.kind === "earning" ? "bg-emerald-600" : e.kind === "payout" ? "bg-amber-600" : "bg-claret") }, i))
						}) : null]
					}, c.key);
				})
			}),
			selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 border-t border-line pt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-semibold text-mute",
					children: selected
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 space-y-1",
					children: selectedEvents.length ? selectedEvents.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: `rounded-md px-2 py-1 text-xs ${KIND_COLOR[e.kind || "other"]}`,
						children: e.label
					}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-xs text-mute",
						children: "No events this day."
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[11px] text-mute",
				children: "Select a day to see engagement, earnings, or payouts."
			})
		]
	});
}
//#endregion
//#region src/components/dashboard-analytics-suite.tsx
/**
* Full analytics suite for every dashboard: engagement charts, earnings charts, calendar.
*/
function money(cents, currency = "KES") {
	return `${(cents / 100).toLocaleString(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})} ${currency}`;
}
function DashboardAnalyticsSuite({ showEarnings = true, title = "Analytics", currency = "KES" }) {
	const [days, setDays] = (0, import_react.useState)(30);
	const [data, setData] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		setLoading(true);
		myDashboardAnalyticsFn({ data: { days } }).then((d) => {
			if (!d || typeof d !== "object") throw new Error("Dashboard analytics returned no data");
			setData(d);
			setErr("");
		}).catch(async () => {
			try {
				const m = await myContentMonitorFn({ data: { days } });
				setData({
					monitor: m,
					earningsSeries: [],
					totalEarnedCents: 0,
					balanceCents: 0,
					calendarEvents: [],
					isEarner: false
				});
				setErr("");
			} catch (e) {
				setErr(e instanceof Error ? e.message : "Analytics unavailable");
			}
		}).finally(() => setLoading(false));
	}, [days]);
	if (loading && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-mute",
			children: "Loading charts…"
		})
	});
	if (err && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-amber-900",
			children: err
		})
	});
	const mon = data?.monitor || {};
	const totals = mon.totals || {};
	const engPoints = (mon.series || []).map((s) => ({
		x: String(s.day).slice(5, 10),
		y: num(s.views) + num(s.engagement)
	}));
	const earnPoints = (data.earningsSeries || []).map((s) => ({
		x: String(s.day).slice(5, 10),
		y: num(s.cents) / 100
	}));
	const typeBars = (() => {
		const map = /* @__PURE__ */ new Map();
		for (const it of mon.items || []) map.set(it.contentType, (map.get(it.contentType) || 0) + num(it.total));
		return [...map.entries()].map(([label, value]) => ({
			label,
			value
		}));
	})();
	const donut = [
		{
			label: "Views",
			value: num(totals.views),
			color: "#7f1733"
		},
		{
			label: "Likes",
			value: num(totals.likes),
			color: "#c45c6a"
		},
		{
			label: "Comments",
			value: num(totals.comments),
			color: "#8a5a12"
		},
		{
			label: "Shares",
			value: num(totals.shares),
			color: "#5e564e"
		},
		{
			label: "Clicks",
			value: num(totals.clicks),
			color: "#2d6a4f"
		}
	].filter((s) => s.value > 0);
	const calEvents = (data.calendarEvents || []).map((e) => ({
		date: e.date,
		label: e.label,
		kind: e.kind
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl text-ink",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1",
					children: [
						7,
						30,
						90
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setDays(d),
						className: "rounded-full px-3 py-1 text-[11px] font-semibold " + (days === d ? "bg-claret text-paper" : "border border-line text-mute"),
						children: [d, "d"]
					}, d))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Views",
						value: totals.views ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Likes",
						value: totals.likes ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Comments",
						value: totals.comments ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Shares",
						value: totals.shares ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Clicks",
						value: totals.clicks ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Reactions",
						value: totals.reactions ?? 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Engagement over time",
					description: `Last ${days} days`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineChart, {
						points: engPoints,
						label: "Views + interactions",
						color: "#7f1733"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Engagement mix",
					children: donut.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DonutChart, { slices: donut }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "No breakdown yet."
					})
				})]
			}),
			typeBars.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "By content type",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarChart, {
					bars: typeBars,
					color: "#7f1733"
				})
			}) : null,
			showEarnings && (data.isEarner || earnPoints.length > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
					title: "Earnings",
					description: "Credits in this period",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Period total",
							value: money(data.totalEarnedCents || 0, currency)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Balance",
							value: money(data.balanceCents || 0, currency)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineChart, {
						points: earnPoints,
						label: "Earnings amount",
						color: "#2d6a4f"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Top content",
					description: "By engagement",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "max-h-48 divide-y divide-line overflow-auto text-sm",
						children: (mon.items || []).slice(0, 8).map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: it.title || it.contentId
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums text-claret",
								children: it.total
							})]
						}, it.contentId))
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Top content",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "max-h-40 divide-y divide-line overflow-auto text-sm",
					children: [(mon.items || []).slice(0, 6).map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: it.title || it.contentId
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums text-claret",
							children: it.total
						})]
					}, it.contentId)), !(mon.items || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-3 text-mute text-sm",
						children: "No content stats yet."
					}) : null]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardCalendar, {
				events: calEvents,
				title: "Activity calendar"
			})
		]
	});
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
//#endregion
//#region src/components/content-monitor-panel.tsx
/**
* Engagement + earnings charts + calendar — used on every user dashboard.
*/
function ContentMonitorPanel({ title = "Analytics & engagement", defaultDays = 30, contentType, showEarnings = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardAnalyticsSuite, {
		title,
		showEarnings
	});
}
//#endregion
export { ContentMonitorPanel as t };

//# sourceMappingURL=content-monitor-panel-BWSp7RqW.js.map