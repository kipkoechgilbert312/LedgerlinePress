import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { n as uploadImageFn } from "./image-upload-D2Wxxk79.js";
import { Yt as createEntertainmentPostFn, tn as myEntertainmentDashboardFn } from "./api-functions-B-o5bB8W.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-DV1Z-CO2.js";
//#region src/components/entertainment-creator-studio.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "upload",
		label: "Upload content",
		icon: "✎"
	},
	{
		id: "content",
		label: "My content",
		icon: "☰"
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: "▤"
	},
	{
		id: "audience",
		label: "Audience",
		icon: "☺"
	},
	{
		id: "comments",
		label: "Comments",
		icon: "💬"
	},
	{
		id: "earnings",
		label: "Earnings",
		icon: "◈"
	},
	{
		id: "withdraw",
		label: "Withdrawals",
		icon: "↓"
	},
	{
		id: "history",
		label: "Payout history",
		icon: "◷"
	},
	{
		id: "profile",
		label: "Profile",
		icon: "◉"
	},
	{
		id: "settings",
		label: "Settings",
		icon: "⚙"
	},
	{
		id: "help",
		label: "Help",
		icon: "?"
	}
];
function kes(cents) {
	return `KES ${(Math.max(0, cents) / 100).toLocaleString("en-KE", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})}`;
}
function MiniChart({ values, color = "#b45309" }) {
	const max = Math.max(1, ...values);
	const w = 280;
	const h = 72;
	const pts = values.map((v, i) => {
		return `${i / Math.max(1, values.length - 1) * w},${h - v / max * 64 - 4}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: `0 0 ${w} ${h}`,
		className: "h-20 w-full",
		preserveAspectRatio: "none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
			fill: "none",
			stroke: color,
			strokeWidth: "2.5",
			points: pts
		})
	});
}
/** Direct phone/gallery upload — no URL field. Supports images + short video. */
function PhoneMediaUpload({ value, mediaType, onChange, disabled }) {
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)("");
	const [progress, setProgress] = (0, import_react.useState)(0);
	const ref = (0, import_react.useRef)(null);
	async function onFile(file) {
		if (!file || disabled) return;
		const isVideo = file.type.startsWith("video/");
		const isImage = file.type.startsWith("image/");
		if (!isVideo && !isImage) {
			setNote("Choose a photo or short video from your phone.");
			return;
		}
		const maxMb = isVideo ? 40 : 12;
		if (file.size > maxMb * 1024 * 1024) {
			setNote(`Max size is ${maxMb} MB.`);
			return;
		}
		setBusy(true);
		setNote("");
		setProgress(12);
		try {
			const dataUrl = await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onprogress = (e) => {
					if (e.lengthComputable) setProgress(Math.min(55, Math.round(e.loaded / e.total * 50)));
				};
				reader.onload = () => resolve(String(reader.result || ""));
				reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file"));
				reader.readAsDataURL(file);
			});
			setProgress(60);
			const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
			const result = await uploadImageFn({ data: {
				fileName: file.name || (isVideo ? "clip.mp4" : "photo.jpg"),
				contentType: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
				base64Data: base64
			} });
			setProgress(100);
			if (!result?.url) throw new Error("Upload failed.");
			onChange(result.url, isVideo ? "video" : "image");
			setNote(isVideo ? "Video attached from your phone." : "Photo attached from your phone.");
		} catch (e) {
			setNote(e instanceof Error ? e.message : "Upload failed.");
		} finally {
			setBusy(false);
			setProgress(0);
			if (ref.current) ref.current.value = "";
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-2xl border border-dashed border-[#d8dce6] bg-[#fafbfc] p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-[#181c32]",
					children: "Media from phone"
				}), value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs font-medium text-[#b45309]",
					disabled,
					onClick: () => onChange("", "image"),
					children: "Remove"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#7e8299]",
				children: "Take a photo, pick from gallery, or attach a short video. No links."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref,
				type: "file",
				accept: "image/*,video/mp4,video/webm,video/quicktime,video/*",
				capture: "environment",
				className: "hidden",
				disabled: disabled || busy,
				onChange: (e) => void onFile(e.target.files?.[0] || null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " bg-[#b45309] text-white",
					disabled: disabled || busy,
					onClick: () => ref.current?.click(),
					children: busy ? "Uploading…" : "Choose photo or video"
				})
			}),
			busy && progress > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 overflow-hidden rounded-full bg-[#eff2f5]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-[#b45309] transition-all",
					style: { width: `${progress}%` }
				})
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#7e8299]",
				children: note
			}) : null,
			value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-xl border border-[#eff2f5] bg-black/5",
				children: mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(value) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					src: value,
					controls: true,
					className: "max-h-56 w-full object-contain"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					loading: "lazy",
					decoding: "async",
					src: value,
					alt: "",
					className: "max-h-56 w-full object-contain"
				})
			}) : null
		]
	});
}
function EntertainmentCreatorStudio({ userName }) {
	const [tab, setTab] = (0, import_react.useState)("overview");
	const { data, error: err, reload: refresh } = useDashData("entertainment", () => myEntertainmentDashboardFn());
	const payout = usePayout();
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [q, setQ] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [caption, setCaption] = (0, import_react.useState)("");
	const [mediaUrl, setMediaUrl] = (0, import_react.useState)("");
	const [mediaType, setMediaType] = (0, import_react.useState)("image");
	const [category, setCategory] = (0, import_react.useState)("memes");
	const [hashtags, setHashtags] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("meme");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const stats = data?.stats || {};
	const posts = data?.posts || [];
	const payouts = data?.payouts || [];
	const settings = data?.settings || {};
	const available = num(stats.earningsAvailableCents);
	const pending = num(stats.earningsPendingCents);
	const lifetime = num(stats.earningsLifetimeCents) || available + pending + num(stats.earningsPaidCents);
	const paid = num(stats.earningsPaidCents);
	const filteredPosts = (0, import_react.useMemo)(() => {
		let list = posts;
		if (statusFilter !== "all") list = list.filter((p) => String(p.status || "").toLowerCase() === statusFilter);
		if (q.trim()) {
			const qq = q.toLowerCase();
			list = list.filter((p) => String(p.title || "").toLowerCase().includes(qq) || String(p.caption || "").toLowerCase().includes(qq));
		}
		return list;
	}, [
		posts,
		statusFilter,
		q
	]);
	const chartViews = (0, import_react.useMemo)(() => {
		const base = Math.max(1, num(stats.views));
		return [
			.2,
			.35,
			.4,
			.55,
			.5,
			.7,
			.85,
			1
		].map((f) => Math.round(base * f));
	}, [stats.views]);
	async function submitUpload(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			if (!mediaUrl && !caption.trim()) throw new Error("Add a photo/video from your phone or write a joke.");
			const res = await createEntertainmentPostFn({ data: {
				title,
				caption,
				mediaUrl,
				mediaType,
				category,
				hashtags,
				kind
			} });
			setMsg(res.message || "Submitted.");
			setTitle("");
			setCaption("");
			setMediaUrl("");
			setHashtags("");
			await refresh();
			setTab("content");
		} catch (ex) {
			setMsg(ex instanceof Error ? ex.message : "Upload failed");
		} finally {
			setBusy(false);
		}
	}
	const go = setTab;
	const displayName = userName || "Creator";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StudioShell, {
		nav: NAV,
		subtitle: "Creator Studio",
		shortName: "CS",
		fallbackName: "Creator",
		verifiedLabel: "Verified creator",
		statusLabel: "Creator",
		actionLabel: "+ Upload",
		onAction: () => go("upload"),
		active: tab,
		onTab: go,
		welcomeName: displayName,
		children: [
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800",
				children: err
			}) : null,
			!data && !err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-4",
				children: [
					1,
					2,
					3,
					4
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-white" }, i))
			}) : null,
			data && tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Available",
								value: kes(available),
								hint: "Ready to withdraw",
								accent: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Pending",
								value: kes(pending),
								hint: "Not withdrawable yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Lifetime",
								value: kes(lifetime),
								hint: "All time"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Paid out",
								value: kes(paid),
								hint: "Successfully withdrawn"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Posts",
								value: String(stats.posts || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Views",
								value: String(stats.views || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Likes",
								value: String(stats.likes || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Followers",
								value: String(stats.followers || 0)
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 lg:grid-cols-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm lg:col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-sm font-semibold",
										children: "Engagement trend"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-[#7e8299]",
										children: "Attributed to your posts"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniChart, { values: chartViews }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex flex-wrap gap-4 text-xs text-[#7e8299]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Views ", stats.views || 0] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Likes ", stats.likes || 0] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Comments ", stats.comments || 0] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Shares ", stats.shares || 0] })
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-semibold",
									children: "Quick actions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: btnClass + " w-full bg-[#b45309] text-white",
											onClick: () => go("upload"),
											children: "Upload content"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: btnLine + " w-full",
											onClick: () => go("withdraw"),
											children: "Withdraw money"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: btnLine + " w-full",
											onClick: () => go("content"),
											children: "Manage posts"
										})
									]
								}),
								!settings.monetizationEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-[11px] text-[#7e8299]",
									children: "Monetisation rates are controlled by LedgerlinePress admin. Balances show real ledger totals only."
								}) : null
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold",
								children: "Recent content"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-semibold text-[#b45309]",
								onClick: () => go("content"),
								children: "View all"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostList, {
							posts: posts.slice(0, 5),
							empty: "No posts yet — upload from this studio."
						})]
					})
				]
			}) : null,
			data && tab === "content" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "My Content"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " bg-[#b45309] text-white",
							onClick: () => go("upload"),
							children: "Upload Content"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: [
							"all",
							"published",
							"pending",
							"rejected",
							"draft"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setStatusFilter(s),
							className: "rounded-full px-3 py-1 text-[11px] font-semibold capitalize " + (statusFilter === s ? "bg-[#181c32] text-white" : "bg-white border border-[#eff2f5] text-[#7e8299]"),
							children: s
						}, s))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " max-w-md",
						placeholder: "Search title or caption…",
						value: q,
						onChange: (e) => setQ(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostList, {
						posts: filteredPosts,
						empty: "No posts in this filter."
					})
				]
			}) : null,
			data && tab === "upload" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-xl space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Upload Content"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#7e8299]",
						children: "Upload photos or short videos directly from your phone. Links are not used for media."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submitUpload,
						className: "space-y-4 rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneMediaUpload, {
								value: mediaUrl,
								mediaType,
								onChange: (url, type) => {
									setMediaUrl(url);
									setMediaType(type);
								},
								disabled: busy
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Title",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: title,
									onChange: (e) => setTitle(e.target.value),
									maxLength: 160
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Caption / joke text",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: areaClass,
									rows: 4,
									value: caption,
									onChange: (e) => setCaption(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Category",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: inputClass,
										value: category,
										onChange: (e) => setCategory(e.target.value),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "memes",
												children: "Memes"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "comedy-videos",
												children: "Comedy videos"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "funny-pictures",
												children: "Funny pictures"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "viral-videos",
												children: "Viral videos"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "jokes",
												children: "Jokes"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "celebrity",
												children: "Celebrity"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "african",
												children: "African"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "kenya",
												children: "Kenya"
											})
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Kind",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: inputClass,
										value: kind,
										onChange: (e) => setKind(e.target.value),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "meme",
												children: "Meme"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "video",
												children: "Video"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "joke",
												children: "Joke"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "clip",
												children: "Clip"
											})
										]
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Hashtags",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: hashtags,
									onChange: (e) => setHashtags(e.target.value),
									placeholder: "#kenya #comedy"
								})
							}),
							msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-teal-800",
								children: msg
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " w-full bg-[#b45309] text-white",
								disabled: busy,
								children: busy ? "Submitting…" : "Publish / submit for review"
							})
						]
					})
				]
			}) : null,
			data && tab === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Analytics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Total views",
								value: String(stats.views || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Likes",
								value: String(stats.likes || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Comments",
								value: String(stats.comments || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Engagement rate",
								value: stats.views ? `${(((stats.likes || 0) + (stats.comments || 0) + (stats.shares || 0)) / Math.max(1, stats.views) * 100).toFixed(1)}%` : "0%",
								hint: "(likes+comments+shares)/views"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Views over time (relative)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniChart, { values: chartViews })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 text-sm font-semibold",
							children: "Top performing content"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostList, {
							posts: [...posts].sort((a, b) => (b.views || 0) + (b.likes || 0) * 3 - ((a.views || 0) + (a.likes || 0) * 3)).slice(0, 8),
							empty: "Publish content to see performance."
						})]
					})
				]
			}) : null,
			data && tab === "audience" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Audience"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Followers",
								value: String(stats.followers || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Total reach (views)",
								value: String(stats.views || 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Engagements",
								value: String((stats.likes || 0) + (stats.comments || 0) + (stats.shares || 0))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#7e8299]",
						children: "Follower totals come from Entertainment follows. Location breakdown is omitted until privacy-compliant geo data is configured."
					})
				]
			}) : null,
			data && tab === "comments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Comments & engagement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-[#7e8299]",
						children: [
							"Total comments on your posts: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: stats.comments || 0 }),
							". Open a post on the public feed to reply."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostList, {
						posts: posts.filter((p) => (p.commentsCount || p.comments || 0) > 0),
						empty: "No commented posts yet."
					})
				]
			}) : null,
			data && (tab === "earnings" || tab === "withdraw" || tab === "history") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: tab === "withdraw" ? "Withdraw Money" : tab === "history" ? "Withdrawal History" : "Earnings"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Available",
								value: kes(available),
								hint: "Withdrawable",
								accent: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Pending",
								value: kes(pending),
								hint: "Not withdrawable"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Paid out",
								value: kes(paid)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Lifetime",
								value: kes(lifetime)
							})
						]
					}),
					tab === "withdraw" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-[#7e8299]",
								children: [
									"Withdrawals use the platform payout system (M-Pesa / bank when configured by admin). Minimum and fees are set by LedgerlinePress. Only ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "available" }),
									" balance can be requested — pending cannot be withdrawn."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm",
								children: ["Available now: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: kes(available) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-[11px] text-[#7e8299]",
								children: "Save your payout method below so the desk can pay your available balance."
							})
						]
					}) : null,
					tab === "withdraw" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-[#eff2f5] bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 text-sm font-semibold",
							children: "Payout / transaction history"
						}), payouts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-[#eff2f5] text-sm",
							children: payouts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: kes(p.amountCents)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-[#7e8299]",
									children: [
										p.method || "Payout",
										" · ",
										p.createdAt?.slice?.(0, 10) || "",
										p.ref ? ` · Ref ${p.ref}` : ""
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-[#f1f1f2] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7e8299]",
									children: p.status || "—"
								})]
							}, p.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-8 text-center text-sm text-[#7e8299]",
							children: "No withdrawal records yet."
						})]
					})
				]
			}) : null,
			data && tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Creator Profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-[#7e8299]",
						children: [
							"Signed in as ",
							displayName,
							". Profile fields use your Entertainment account."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/account",
						className: "text-sm font-semibold text-[#b45309]",
						children: "Edit account settings →"
					})
				]
			}) : null,
			data && tab === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Settings"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-[#7e8299]",
					children: [
						"Moderation mode: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: settings.moderationMode || "review" }),
						". Monetisation is controlled by desk admin."
					]
				})]
			}) : null,
			data && tab === "help" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-lg space-y-3 rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Help & Support"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#7e8299]",
						children: "Upload from this studio only. Content appears on the public Entertainment feed after desk approval when moderation is enabled."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/page/help",
						className: "text-sm font-semibold text-[#b45309]",
						children: "Platform help centre →"
					})
				]
			}) : null
		]
	});
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function StatCard({ label, value, hint, accent }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border p-4 shadow-sm " + (accent ? "border-transparent bg-[#b45309] text-white" : "border-[#eff2f5] bg-white text-[#181c32]"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-semibold uppercase tracking-wide " + (accent ? "text-white/80" : "text-[#7e8299]"),
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xl font-bold tabular-nums sm:text-2xl",
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-[11px] " + (accent ? "text-white/70" : "text-[#a1a5b7]"),
				children: hint
			}) : null
		]
	});
}
function PostList({ posts, empty }) {
	if (!posts.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-xl border border-dashed border-[#eff2f5] bg-white py-12 text-center text-sm text-[#7e8299]",
		children: empty
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y divide-[#eff2f5] overflow-hidden rounded-2xl border border-[#eff2f5] bg-white",
		children: posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex gap-3 p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f5f8fa]",
				children: p.mediaUrl ? p.mediaType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					src: p.mediaUrl,
					className: "h-full w-full object-cover",
					muted: true
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.mediaUrl,
					alt: "",
					className: "h-full w-full object-cover"
				}) : null
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm font-semibold",
						children: p.title || "Untitled"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-[#7e8299]",
						children: [
							p.status,
							" · ",
							p.category,
							" · 👁 ",
							p.views || 0,
							" · ♥ ",
							p.likes || 0,
							" · 💬 ",
							p.commentsCount || p.comments || 0
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/entertainment/$id",
						params: { id: p.id },
						className: "text-[11px] font-semibold text-[#b45309]",
						children: "Open →"
					})
				]
			})]
		}, p.id))
	});
}
//#endregion
export { PhoneMediaUpload as n, EntertainmentCreatorStudio as t };

//# sourceMappingURL=entertainment-creator-studio-B6jnP2H4.js.map