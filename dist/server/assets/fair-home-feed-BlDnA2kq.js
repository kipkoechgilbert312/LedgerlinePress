import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as relativeTime, t as categoryLabel } from "./format-B7QLlk1J.js";
import { n as fairInterleave, r as rotationSeed, t as DEFAULT_LANE_WEIGHTS } from "./fair-home-rotation-BzOpHN1z.js";
import { n as stripMarkdownPlain } from "./markdown-safe-Bmdp2yE1.js";
import { t as PageAd } from "./page-ad-DjksPM65.js";
//#region src/components/story-feed-card.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Photo URLs for a story, up to three. Accepts web addresses (http, https,
* protocol-relative) and uploaded files (/uploads/..., /api/media/...), from
* phone or computer uploads or from S3.
*/
function storyPhotos(story, max = 3) {
	const s = story || {};
	const raw = [
		...Array.isArray(s.photos) ? s.photos : [],
		...Array.isArray(s.images) ? s.images : [],
		...Array.isArray(s.imageUrls) ? s.imageUrls : [],
		s.imageUrl,
		s.image_url,
		s.coverImage,
		s.cover_url,
		s.heroUrl,
		s.thumbnail
	];
	const out = [];
	for (const item of raw) {
		const v = typeof item === "string" ? item : item?.url || item?.src || "";
		const url = cleanUrl(String(v || ""));
		if (url && !out.includes(url)) out.push(url);
		if (out.length >= max) break;
	}
	return out;
}
function cleanUrl(input) {
	let u = input.trim();
	if (!u || u.length > 4e3) return "";
	if (u.startsWith("//")) u = `https:${u}`;
	else if (/^(uploads|api)\//i.test(u)) u = `/${u}`;
	if (/^https?:\/\//i.test(u)) return u;
	if (u.startsWith("/") && !u.startsWith("//")) return u;
	return "";
}
/**
* Article row for the homepage feed. The photo count decides the layout:
*  - no photo: headline and summary only
*  - one photo: text on the left, the photo on the right
*  - two photos: headline, then two photos side by side
*  - three or more: headline, then three photos across
*/
function StoryFeedCard({ story }) {
	const photos = storyPhotos(story, 3);
	const title = stripMarkdownPlain(story.title) || "Untitled";
	const dek = story.dek ? stripMarkdownPlain(story.dek) : "";
	const meta = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-1.5 text-[11px] text-mute",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold text-claret",
				children: categoryLabel(story.category)
			}),
			story.authorName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", story.authorName] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", relativeTime(story.publishedOn)] })
		]
	});
	const body = photos.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-[16px] font-semibold leading-snug text-ink group-hover:text-claret",
					children: title
				}),
				dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 line-clamp-2 text-sm text-mute",
					children: dek
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2",
					children: meta
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: photos[0],
			alt: "",
			width: 112,
			height: 84,
			loading: "lazy",
			decoding: "async",
			className: "h-[84px] w-[112px] shrink-0 rounded-lg object-cover"
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-[16px] font-semibold leading-snug text-ink group-hover:text-claret",
			children: title
		}),
		dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 line-clamp-2 text-sm text-mute",
			children: dek
		}) : null,
		photos.length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2.5 grid gap-1.5 " + (photos.length === 2 ? "grid-cols-2" : "grid-cols-3"),
			children: photos.slice(0, photos.length >= 3 ? 3 : 2).map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src,
				alt: "",
				width: 240,
				height: 160,
				loading: "lazy",
				decoding: "async",
				className: "aspect-[3/2] w-full rounded-md object-cover"
			}, src))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2",
			children: meta
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group block px-3 py-3.5 transition hover:bg-paper",
		children: body
	});
}
//#endregion
//#region src/components/fair-home-feed.tsx
/**
* Fair home feed — full front-page round-robin:
* editorial posts, premium, sponsored, ads, service hubs, jobs, hope, events,
* classifieds, courses, polls, open feed, savings… so every lane gets visibility
* over time. Weights/settings managed by LedgerlinePress admin.
*/
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Product hubs are no longer injected as cards on the front-page feed.
* They live in the site footer + top navbar (admin-managed).
* Keeping a minimal optional set allows admin lane weights to surface
* 1–2 premium CTAs if desired without cluttering the news experience.
*/
var SERVICE_SPOTLIGHTS = [];
function storyLane(s) {
	const t = String(s.tier || s.kind || "").toLowerCase();
	if (t.includes("premium") || s.premium) return "premium";
	if (t.includes("sponsor") || s.sponsored) return "sponsored";
	if (t.includes("promot")) return "promoted";
	return "editorial";
}
function FairHomeFeed({ stories, sponsored = [], jobs = [], jobsEnabled = false, limit = 36, laneWeights, adsEnabled = true }) {
	const [seed, setSeed] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setSeed(rotationSeed());
		const t = window.setInterval(() => setSeed(rotationSeed()), 6e4);
		return () => window.clearInterval(t);
	}, []);
	const weights = laneWeights?.length ? laneWeights : DEFAULT_LANE_WEIGHTS;
	const [liveJobs, setLiveJobs] = (0, import_react.useState)(Array.isArray(jobs) ? jobs : []);
	const [jobsOn, setJobsOn] = (0, import_react.useState)(Boolean(jobsEnabled));
	const [funPosts, setFunPosts] = (0, import_react.useState)([]);
	const [discoverCards, setDiscoverCards] = (0, import_react.useState)([]);
	const [revivalItems, setRevivalItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		(async () => {
			try {
				const mod = await import("./api-functions-CqnkKTzF.js").then((n) => n.r);
				const { jobsSearchFn, jobMetaFn } = mod;
				const [meta, list, fun, disc, revival] = await Promise.all([
					jobMetaFn().catch(() => ({})),
					jobsSearchFn({ data: { limit: 12 } }).catch(() => []),
					mod.listEntertainmentPostsFn ? mod.listEntertainmentPostsFn({ data: {
						limit: 16,
						sort: "trending"
					} }).catch(() => ({ posts: [] })) : Promise.resolve({ posts: [] }),
					mod.getDiscoverFeedFn ? mod.getDiscoverFeedFn({ data: {
						sort: "for_you",
						limit: 20
					} }).catch(() => ({ items: [] })) : Promise.resolve({ items: [] }),
					mod.getActiveRediscoveryItemsFn ? mod.getActiveRediscoveryItemsFn({ data: {
						placement: "home_mixed",
						limit: 6
					} }).catch(() => []) : Promise.resolve([])
				]);
				if (cancel) return;
				const mon = meta?.monetization || {};
				const enabled = jobsEnabled || Boolean(mon.adsEnabled) || Boolean(mon.jobsInFeed) || Boolean(mon.nativeJobs) || true;
				setJobsOn(enabled);
				setLiveJobs(Array.isArray(list) ? list.slice(0, 12) : []);
				const posts = Array.isArray(fun?.posts) ? fun.posts : Array.isArray(fun) ? fun : [];
				setFunPosts(posts.slice(0, 16));
				const items = Array.isArray(disc?.items) ? disc.items : [];
				setDiscoverCards(items.slice(0, 20));
				setRevivalItems(Array.isArray(revival) ? revival : []);
			} catch {
				if (!cancel) setLiveJobs(Array.isArray(jobs) ? jobs : []);
			}
		})();
		return () => {
			cancel = true;
		};
	}, [jobs, jobsEnabled]);
	const items = (0, import_react.useMemo)(() => {
		const pool = [];
		const jobsList = liveJobs.length ? liveJobs : jobs;
		const showJobs = jobsOn || jobsEnabled;
		for (const s of stories || []) {
			if (!s?.slug && !s.id) continue;
			pool.push({
				lane: storyLane(s),
				id: `story-${s.id || s.slug}`,
				payload: {
					kind: "story",
					story: s
				},
				score: Number(s.score || 0)
			});
		}
		for (const rv of revivalItems || []) {
			if (!rv?.slug) continue;
			if ((stories || []).some((s) => s.slug === rv.slug)) continue;
			pool.push({
				lane: "editorial",
				id: `revival-${rv.actionId || rv.slug}`,
				payload: {
					kind: "story",
					story: {
						id: rv.contentId || rv.slug,
						slug: rv.slug,
						title: rv.title,
						category: "news",
						revivalLabel: rv.label,
						revivalActionId: rv.actionId
					}
				},
				score: 8 - Number(rv.priority || 5)
			});
		}
		for (const sp of sponsored || []) pool.push({
			lane: "sponsored",
			id: `sp-${sp.id}`,
			payload: {
				kind: "sponsored",
				sponsored: sp
			}
		});
		if (showJobs) for (const j of jobsList || []) {
			if (!j?.slug && !j?.id) continue;
			pool.push({
				lane: "job",
				id: `job-${j.id || j.slug}`,
				payload: {
					kind: "job",
					job: j
				},
				score: j.isPremium || j.is_premium ? 10 : 1
			});
		}
		for (const svc of SERVICE_SPOTLIGHTS) {
			const lane = svc.id.includes("job") ? "job" : svc.id.includes("soko") ? "classified" : svc.id.includes("hope") ? "hope" : svc.id.includes("hb") ? "heartbridge" : svc.id.includes("learn") ? "course" : svc.id.includes("event") ? "event" : svc.id.includes("dir") ? "directory" : svc.id.includes("poll") ? "poll" : svc.id.includes("open") ? "open_feed" : svc.id.includes("save") ? "savings" : svc.id.includes("premium") ? "premium" : "service";
			if (lane === "open_feed" || String(svc.id).includes("open-feed") || String(svc.id).includes("open_feed")) continue;
			pool.push({
				lane,
				id: svc.id,
				payload: {
					kind: "service",
					service: svc
				}
			});
		}
		for (const ep of funPosts || []) {
			if (!ep?.id) continue;
			const cat = String(ep.category || "").toLowerCase();
			const lane = cat.includes("meme") || cat === "funny-pictures" ? "meme" : "entertainment";
			pool.push({
				lane,
				id: `fun-${ep.id}`,
				payload: {
					kind: "entertainment",
					post: ep
				},
				score: Number(ep.likes || ep.likes_count || 0) + Number(ep.views || 0) / 10
			});
		}
		for (const dc of discoverCards || []) {
			if (!dc?.id) continue;
			const href = String(dc.href || "");
			if (href.startsWith("/story/") && stories?.some((s) => href.includes(s.slug))) continue;
			if (dc.kind === "job" && (jobsList || []).some((j) => String(j.id) === String(dc.sourceId))) continue;
			if (dc.kind === "entertainment" || dc.kind === "meme" || dc.kind === "joke") {
				if ((funPosts || []).some((f) => String(f.id) === String(dc.sourceId))) continue;
			}
			const lane = dc.kind === "job" ? "job" : dc.kind === "meme" || dc.kind === "joke" ? "meme" : dc.kind === "entertainment" ? "entertainment" : dc.kind === "community" ? "community" : dc.kind === "ad" ? "sponsored" : "discover";
			pool.push({
				lane,
				id: `disc-${dc.id}`,
				payload: {
					kind: "discover",
					card: dc
				},
				score: Number(dc.engagement || 0)
			});
		}
		if (adsEnabled) for (let i = 0; i < 6; i++) pool.push({
			lane: "ad",
			id: `ad-slot-${i}`,
			payload: {
				kind: "ad",
				slotIndex: i
			}
		});
		return fairInterleave(pool, {
			limit,
			seed,
			weights,
			minNonAdBetweenAds: 3
		});
	}, [
		stories,
		sponsored,
		jobs,
		jobsEnabled,
		liveJobs,
		jobsOn,
		funPosts,
		discoverCards,
		revivalItems,
		limit,
		seed,
		weights,
		adsEnabled
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "divide-y divide-line rounded-xl border border-line bg-card overflow-hidden",
		children: items.map((it) => {
			const p = it.payload;
			if (p.kind === "ad") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-paper/50 px-3 py-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "home",
					placement: "home",
					slotIndex: p.slotIndex || 0
				})
			}, it.id);
			if (p.kind === "sponsored") {
				const sp = p.sponsored;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: sp.targetUrl || "#",
					className: "block px-3 py-3 hover:bg-paper",
					rel: "sponsored",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-bold uppercase tracking-wider text-amber-700",
							children: "Sponsored"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-0.5 text-[15px] font-semibold text-ink",
							children: sp.title || sp.organization
						}),
						sp.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-2 text-sm text-mute",
							children: sp.body
						}) : null
					]
				}, it.id);
			}
			if (p.kind === "service") {
				const svc = p.service;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: svc.href,
					className: "flex gap-3 px-3 py-3 hover:bg-paper",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-bold uppercase tracking-wider text-claret",
								children: svc.badge
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-0.5 text-[15px] font-semibold text-ink",
								children: svc.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-sm text-mute line-clamp-2",
								children: svc.blurb
							})
						]
					})
				}, it.id);
			}
			if (p.kind === "job") {
				const j = p.job || {};
				const title = j.title || "Open role";
				const company = j.companyName || j.company_name || "Employer";
				const place = j.city || j.location || "Kenya";
				const type = String(j.employmentType || j.employment_type || "").replace(/_/g, " ");
				const urgent = Boolean(j.isUrgent || j.urgent || j.priority === "urgent");
				const premium = Boolean(j.isPremium || j.is_premium || j.premium);
				const salaryMin = j.salaryMin ?? j.salary_min;
				const salaryMax = j.salaryMax ?? j.salary_max;
				const cur = j.currency || "KES";
				let salary = "";
				if (salaryMin || salaryMax) {
					const fmt = (n) => Number(n).toLocaleString("en-KE", { maximumFractionDigits: 0 });
					if (salaryMin && salaryMax && salaryMin !== salaryMax) salary = `${cur} ${fmt(Number(salaryMin))} – ${fmt(Number(salaryMax))}`;
					else salary = `${cur} ${fmt(Number(salaryMin || salaryMax))}`;
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/jobs/$slug",
					params: { slug: String(j.slug || "") },
					className: "group block overflow-hidden bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/40 px-3 py-4 transition hover:from-teal-50 hover:to-emerald-50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-[10px] font-black uppercase tracking-wide text-white shadow-md",
							children: String(company).slice(0, 2).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [
										urgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white",
											children: "Urgent"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-teal-700/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-900",
											children: "Now hiring"
										}),
										premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900",
											children: "Featured"
										}) : null,
										type ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] capitalize text-mute",
											children: type
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1.5 text-[16px] font-bold leading-snug text-ink group-hover:text-teal-900",
									children: title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-0.5 text-[13px] text-mute",
									children: [
										company,
										" · ",
										place
									]
								}),
								salary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-sm font-semibold text-teal-900",
									children: salary
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-sm text-mute",
									children: "Competitive package"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-[12px] font-semibold text-teal-800 group-hover:underline",
									children: "View role & apply →"
								})
							]
						})]
					})
				}, it.id);
			}
			if (p.kind === "story") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryFeedCard, { story: p.story }, it.id);
			if (p.kind === "entertainment") {
				const ep = p.post || {};
				const media = ep.mediaUrl || ep.media_url || "";
				const cat = String(ep.category || "entertainment");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/entertainment/$id",
					params: { id: String(ep.id) },
					className: "group flex gap-3 bg-fuchsia-50/50 px-3 py-3.5 transition hover:bg-fuchsia-50",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-fuchsia-600/15 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-fuchsia-900",
									children: cat.includes("joke") ? "Joke" : cat.includes("meme") ? "Meme" : "Fun"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-mute",
									children: ep.authorName || "Creator"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-fuchsia-900 line-clamp-2",
								children: ep.title || ep.caption || "Entertainment"
							}),
							ep.caption && ep.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute line-clamp-2",
								children: ep.caption
							}) : null
						]
					}), media ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: media,
						alt: "",
						className: "h-[80px] w-[110px] shrink-0 rounded-lg object-cover",
						width: 110,
						height: 80,
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-[80px] w-[110px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-600 to-violet-700 text-xs font-bold text-white",
						children: "Fun"
					})]
				}, it.id);
			}
			if (p.kind === "discover") {
				const c = p.card || {};
				const isExt = String(c.href || "").startsWith("http");
				const badge = c.kind === "job" ? "Job" : c.kind === "meme" ? "Meme" : c.kind === "joke" ? "Joke" : c.kind === "entertainment" ? "Fun" : c.kind === "community" ? "Community" : c.sponsored ? "Sponsored" : "Discover";
				const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "group flex gap-3 px-3 py-3.5 transition hover:bg-paper",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded bg-slate-900/10 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-slate-800",
									children: badge
								}), c.authorName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-mute",
									children: c.authorName
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-claret line-clamp-2",
								children: c.title
							}),
							c.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-mute line-clamp-2",
								children: c.excerpt
							}) : null
						]
					}), c.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: c.imageUrl,
						alt: "",
						className: "h-[80px] w-[110px] shrink-0 rounded-lg object-cover",
						width: 110,
						height: 80,
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[80px] w-[110px] shrink-0 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300" })]
				});
				if (isExt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: c.href || "#",
					rel: "sponsored noopener noreferrer",
					className: "block",
					children: body
				}, it.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: c.href || "/discover",
					className: "block",
					children: body
				}, it.id);
			}
			return null;
		})
	});
}
//#endregion
export { StoryFeedCard as n, FairHomeFeed as t };

//# sourceMappingURL=fair-home-feed-BlDnA2kq.js.map