import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { a as adminSetElectionPollExpiryFn, i as adminSaveElectionPollFn, n as adminDeleteElectionPollFn, r as adminListElectionPollsFn, t as adminCloseElectionPollFn } from "./election-polls-function-DI1L5rw9.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
import { r as RequireAuth } from "./gates-C4f8XkqO.js";
import { t as ImageUploadField } from "./image-upload-field-BlZeHmDB.js";
//#region src/routes/desk/polls.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DeskPollsPage() {
	const [polls, setPolls] = (0, import_react.useState)([]);
	const [title, setTitle] = (0, import_react.useState)("");
	const [question, setQuestion] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [endsAt, setEndsAt] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("50");
	const [celebrationDays, setCelebrationDays] = (0, import_react.useState)("3");
	const [publicDelayHours, setPublicDelayHours] = (0, import_react.useState)("24");
	const [commentsEnabled, setCommentsEnabled] = (0, import_react.useState)(true);
	const [adsEnabled, setAdsEnabled] = (0, import_react.useState)(true);
	const [sitewideCelebration, setSitewideCelebration] = (0, import_react.useState)(true);
	const [status, setStatus] = (0, import_react.useState)("active");
	const [options, setOptions] = (0, import_react.useState)([{
		label: "",
		party: "",
		partyColor: "#1B4F72",
		imageUrl: "",
		bio: ""
	}, {
		label: "",
		party: "",
		partyColor: "#1B4F72",
		imageUrl: "",
		bio: ""
	}]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [editingId, setEditingId] = (0, import_react.useState)("");
	const [expiryDraft, setExpiryDraft] = (0, import_react.useState)({});
	async function reload() {
		const r = await adminListElectionPollsFn();
		setPolls(r.polls || []);
	}
	(0, import_react.useEffect)(() => {
		reload().catch(() => setPolls([]));
	}, []);
	async function save(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const clean = options.filter((o) => o.label.trim());
			if (clean.length < 2) throw new Error("Add at least two candidates.");
			if (clean.some((o) => !String(o.imageUrl || "").trim())) throw new Error("Each candidate must have a photo. Upload an image for every candidate before saving.");
			await adminSaveElectionPollFn({ data: {
				id: editingId || void 0,
				title: title || question,
				question,
				description,
				status,
				endsAt: endsAt ? new Date(endsAt).toISOString() : null,
				resultsPriceCents: Math.round(parseFloat(price || "0") * 100),
				celebrationDays: parseInt(celebrationDays || "3", 10),
				publicResultsDelayHours: parseInt(publicDelayHours || "24", 10),
				commentsEnabled,
				adsEnabled,
				sitewideCelebration,
				requireFingerprint: true,
				options: clean.map((o, i) => ({
					label: o.label,
					party: o.party,
					imageUrl: o.imageUrl,
					bio: o.bio,
					sortOrder: i * 10
				}))
			} });
			setMsg("Poll saved.");
			setTitle("");
			setQuestion("");
			setDescription("");
			setOptions([{
				label: "",
				party: "",
				partyColor: "#1B4F72",
				imageUrl: "",
				bio: ""
			}, {
				label: "",
				party: "",
				partyColor: "#1B4F72",
				imageUrl: "",
				bio: ""
			}]);
			await reload();
		} catch (err) {
			setMsg(err?.message || "Save failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Election polls (admin)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Add candidates with name, party, and photo. Voters see photos and party labels, then vote for their preferred candidate."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Create polls with candidate photos, voting deadline, results token price, and celebration window after the winner is announced."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: save,
				className: "mt-6 space-y-3 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Title (e.g. Presidential poll 2026)",
						value: title,
						onChange: (e) => setTitle(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Question *",
						required: true,
						value: question,
						onChange: (e) => setQuestion(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 2,
						placeholder: "Description",
						value: description,
						onChange: (e) => setDescription(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs",
								children: "Ends at"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "datetime-local",
								className: inputClass + " mt-1 w-full",
								value: endsAt,
								onChange: (e) => setEndsAt(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs",
								children: "Results price (KES)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1 w-full",
								value: price,
								onChange: (e) => setPrice(e.target.value),
								type: "number",
								min: 0,
								step: "1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs",
								children: "Celebration days"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1 w-full",
								value: celebrationDays,
								onChange: (e) => setCelebrationDays(e.target.value),
								type: "number",
								min: 1
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs",
								children: "Public results delay (hours after close)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1 w-full",
								value: publicDelayHours,
								onChange: (e) => setPublicDelayHours(e.target.value),
								type: "number",
								min: 0
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[11px] text-mute",
								children: "Default 24h — site shows winner + flowers, not tallies, until then."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs",
							children: "Status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " mt-1 w-full",
							value: status,
							onChange: (e) => setStatus(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "draft",
									children: "Draft"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "active",
									children: "Active"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "closed",
									children: "Closed"
								})
							]
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: sitewideCelebration,
									onChange: (e) => setSitewideCelebration(e.target.checked)
								}), "Site-wide celebration banner"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: commentsEnabled,
									onChange: (e) => setCommentsEnabled(e.target.checked)
								}), "Comments enabled"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: adsEnabled,
									onChange: (e) => setAdsEnabled(e.target.checked)
								}), "Ads on poll page"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pt-2 text-sm font-semibold",
						children: "Candidates"
					}),
					options.map((o, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 rounded border border-line p-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Name",
								value: o.label,
								onChange: (e) => {
									const next = [...options];
									next[idx] = {
										...o,
										label: e.target.value
									};
									setOptions(next);
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Party",
								value: o.party,
								onChange: (e) => {
									const next = [...options];
									next[idx] = {
										...o,
										party: e.target.value
									};
									setOptions(next);
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUploadField, {
									label: "Candidate photo (upload from phone)",
									value: o.imageUrl || "",
									onChange: (url) => {
										const next = [...options];
										next[idx] = {
											...o,
											imageUrl: url
										};
										setOptions(next);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " sm:col-span-2",
								placeholder: "Short bio",
								value: o.bio,
								onChange: (e) => {
									const next = [...options];
									next[idx] = {
										...o,
										bio: e.target.value
									};
									setOptions(next);
								}
							})
						]
					}, idx)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-teal-800 underline",
						onClick: () => setOptions([...options, {
							label: "",
							party: "",
							partyColor: "#1B4F72",
							imageUrl: "",
							bio: ""
						}]),
						children: "+ Add candidate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						disabled: busy,
						children: busy ? "Saving…" : editingId ? "Update poll" : "Publish poll"
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-700",
						children: msg
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 font-serif text-xl",
				children: "Existing polls"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-3",
				children: polls.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-lg border border-line p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.title }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-mute",
									children: [
										"(",
										p.status,
										")"
									]
								}),
								editingId === p.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900",
									children: "Editing"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-mute",
									children: p.question
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-mute",
									children: [
										p.totalVotes ?? 0,
										" votes · results KSh ",
										((p.resultsPriceCents || 0) / 100).toLocaleString(),
										p.endsAt ? ` · ends ${new Date(p.endsAt).toLocaleString()}` : " · no expiry"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " text-xs",
										onClick: () => {
											setEditingId(p.id);
											setTitle(p.title || "");
											setQuestion(p.question || "");
											setDescription(p.description || "");
											setStatus(p.status || "active");
											setEndsAt(p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "");
											setPrice(String((p.resultsPriceCents || 0) / 100 || 50));
											setCelebrationDays(String(p.celebrationDays ?? 3));
											setPublicDelayHours(String(p.publicResultsDelayHours ?? 24));
											setCommentsEnabled(p.commentsEnabled !== false);
											setAdsEnabled(p.adsEnabled !== false);
											setSitewideCelebration(p.sitewideCelebration !== false);
											setOptions((p.options || []).length ? (p.options || []).map((o) => ({
												id: o.id,
												label: o.label || "",
												party: o.party || "",
												partyColor: o.partyColor || "#1B4F72",
												imageUrl: o.imageUrl || "",
												bio: o.bio || ""
											})) : [{
												label: "",
												party: "",
												partyColor: "#1B4F72",
												imageUrl: "",
												bio: ""
											}, {
												label: "",
												party: "",
												partyColor: "#1B4F72",
												imageUrl: "",
												bio: ""
											}]);
											setMsg("Editing poll — update the form above and click Publish poll.");
											window.scrollTo({
												top: 0,
												behavior: "smooth"
											});
										},
										children: "Edit"
									}),
									p.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " text-xs",
										onClick: () => void adminCloseElectionPollFn({ data: { pollId: p.id } }).then(() => reload()),
										children: "Close & announce winner"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-800",
										onClick: () => {
											if (!confirm("Delete this poll and all its votes? This cannot be undone.")) return;
											adminDeleteElectionPollFn({ data: { pollId: p.id } }).then(() => {
												setMsg("Poll deleted");
												if (editingId === p.id) setEditingId("");
												return reload();
											}).catch((e) => setMsg(e?.message || "Delete failed"));
										},
										children: "Delete"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-end gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs text-mute",
									children: ["Set expiry", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "datetime-local",
										className: inputClass + " mt-0.5 h-9 text-xs",
										value: expiryDraft[p.id] ?? (p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : ""),
										onChange: (e) => setExpiryDraft((d) => ({
											...d,
											[p.id]: e.target.value
										}))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass + " text-xs h-9",
									onClick: () => {
										const val = expiryDraft[p.id] ?? (p.endsAt ? new Date(p.endsAt).toISOString().slice(0, 16) : "");
										adminSetElectionPollExpiryFn({ data: {
											pollId: p.id,
											endsAt: val || null
										} }).then(() => {
											setMsg(val ? "Expiry updated" : "Expiry cleared");
											return reload();
										}).catch((e) => setMsg(e?.message || "Could not set expiry"));
									},
									children: "Save expiry"
								}),
								p.endsAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-xs underline text-mute",
									onClick: () => {
										adminSetElectionPollExpiryFn({ data: {
											pollId: p.id,
											endsAt: null
										} }).then(() => {
											setMsg("Expiry cleared");
											return reload();
										});
									},
									children: "Clear expiry"
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-wrap gap-2",
							children: (p.options || []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs",
								style: o.partyColor ? {
									borderColor: o.partyColor,
									background: o.partyColor + "18"
								} : void 0,
								children: [
									o.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: o.imageUrl,
										alt: "",
										className: "h-5 w-5 rounded-full object-cover"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: o.label
									}),
									o.party ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-mute",
										children: ["· ", o.party]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: o.votes ?? 0
									}),
									o.pct != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-mute",
										children: [
											"(",
											o.pct,
											"%)"
										]
									}) : null
								]
							}, o.id))
						})
					]
				}, p.id))
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, {
	redirectTo: "/login/admin",
	loadingLabel: "Opening polls manager…",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskPollsPage, {}) })
});
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=polls-BfeHvUFD.js.map