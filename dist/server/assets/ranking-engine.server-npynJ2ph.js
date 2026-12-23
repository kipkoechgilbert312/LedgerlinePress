import { a as getSql } from "./db-CBaIh_i5.js";
//#region src/lib/news/ranking-methods.catalog.ts
var ranking_methods_catalog_default = {
	"version": 1,
	"name": "LedgerlinePress Content Discovery & Ranking Engine",
	"description": "70+ ranking classifications across articles, jobs, events, recipes, Hope Stories and community content. Weights are admin-configurable. Separate leaderboards per content type; cross-platform discovery is a separate score.",
	"defaultWeights": {
		"engagement": .25,
		"readingQuality": .2,
		"freshness": .15,
		"sharing": .1,
		"editorialQuality": .1,
		"personalRelevance": .1,
		"communityImpact": .05,
		"usefulness": .05
	},
	"rules": [
		"Count genuine readers; exclude bot-like traffic patterns where detectable.",
		"Do not let repeated refreshes inflate views (session/dedupe at event layer).",
		"Weight meaningful reading over accidental clicks (completion proxies).",
		"Apply time windows so rankings reflect current interest.",
		"Decay old viral stories so they do not dominate forever.",
		"Give new quality content a discovery boost opportunity.",
		"Discourage self-inflation by authors.",
		"Flag suspicious engagement clusters.",
		"Paid/boosted content must not alter organic ranking scores; label sponsored clearly.",
		"Admin-adjustable weights.",
		"Separate ranking rules per content type (article vs job vs event vs recipe).",
		"Avoid repeating the same item across too many homepage sections (dedupe).",
		"Maintain category and contributor diversity where possible.",
		"Recalculate rankings on a short cache TTL automatically."
	],
	"methods": [
		{
			"key": "most-read",
			"title": "Most Read",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by views among eligible published content.",
			"scoringNotes": "Method `most-read` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-viewed",
			"title": "Most Viewed",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by views among eligible published content.",
			"scoringNotes": "Method `most-viewed` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-shared",
			"title": "Most Shared",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by shares among eligible published content.",
			"scoringNotes": "Method `most-shared` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-liked",
			"title": "Most Liked",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by likes among eligible published content.",
			"scoringNotes": "Method `most-liked` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-commented",
			"title": "Most Commented",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by comments among eligible published content.",
			"scoringNotes": "Method `most-commented` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-reacted-to",
			"title": "Most Reacted To",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by reactions among eligible published content.",
			"scoringNotes": "Method `most-reacted-to` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-bookmarked",
			"title": "Most Bookmarked",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by bookmarks among eligible published content.",
			"scoringNotes": "Method `most-bookmarked` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-saved",
			"title": "Most Saved",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by saves among eligible published content.",
			"scoringNotes": "Method `most-saved` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-followed",
			"title": "Most Followed",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by follows among eligible published content.",
			"scoringNotes": "Method `most-followed` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-discussed",
			"title": "Most Discussed",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by comments among eligible published content.",
			"scoringNotes": "Method `most-discussed` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-reposted",
			"title": "Most Reposted",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by shares among eligible published content.",
			"scoringNotes": "Method `most-reposted` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-recommended",
			"title": "Most Recommended",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by recommendations among eligible published content.",
			"scoringNotes": "Method `most-recommended` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-visited",
			"title": "Most Visited",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by views among eligible published content.",
			"scoringNotes": "Method `most-visited` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-engaging",
			"title": "Most Engaging",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "popularity",
			"description": "Ranks by engagement among eligible published content.",
			"scoringNotes": "Method `most-engaging` uses signal `popularity` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-this-week",
			"title": "Most Popular This Week",
			"group": "popularity",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "popularity",
			"description": "Ranks by views among eligible published content.",
			"scoringNotes": "Method `most-popular-this-week` uses signal `popularity` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "trending-right-now",
			"title": "Trending Right Now",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "hour",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `trending-right-now` uses signal `trending` over window `hour` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "trending-today",
			"title": "Trending Today",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `trending-today` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "trending-this-week",
			"title": "Trending This Week",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `trending-this-week` uses signal `trending` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "fastest-growing-stories",
			"title": "Fastest-Growing Stories",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `fastest-growing-stories` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "fastest-rising-articles",
			"title": "Fastest-Rising Articles",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `fastest-rising-articles` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-shared-last-hour",
			"title": "Most Shared in the Last Hour",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "hour",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `most-shared-last-hour` uses signal `trending` over window `hour` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-viewed-last-hour",
			"title": "Most Viewed in the Last Hour",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "hour",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `most-viewed-last-hour` uses signal `trending` over window `hour` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-commented-24h",
			"title": "Most Commented in the Last 24 Hours",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `most-commented-24h` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "viral-stories",
			"title": "Viral Stories",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `viral-stories` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "breaking-developing",
			"title": "Breaking and Developing Stories",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `breaking-developing` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "emerging-conversations",
			"title": "Emerging Conversations",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `emerging-conversations` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "rapidly-gaining-attention",
			"title": "Rapidly Gaining Attention",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `rapidly-gaining-attention` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-this-month",
			"title": "Most Popular This Month",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `most-popular-this-month` uses signal `trending` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "sudden-popularity-surge",
			"title": "Sudden Popularity Surge",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `sudden-popularity-surge` uses signal `trending` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "trending-in-category",
			"title": "Trending in Your Category",
			"group": "trending",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "trending",
			"description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
			"scoringNotes": "Method `trending-in-category` uses signal `trending` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "editors-picks",
			"title": "Editor's Picks",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `editors-picks` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "best-investigative",
			"title": "Best Investigative Reports",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `best-investigative` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "highest-editorial-quality",
			"title": "Highest Editorial Quality",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `highest-editorial-quality` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-informative",
			"title": "Most Informative",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-informative` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-insightful",
			"title": "Most Insightful",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-insightful` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-original",
			"title": "Most Original",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-original` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "best-explained",
			"title": "Best Explained Stories",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `best-explained` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-comprehensive",
			"title": "Most Comprehensive",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-comprehensive` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-impactful",
			"title": "Most Impactful",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-impactful` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-important-stories",
			"title": "Most Important Stories",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-important-stories` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "exclusive-content",
			"title": "Exclusive Content",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `exclusive-content` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "fact-checked-features",
			"title": "Fact-Checked Features",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `fact-checked-features` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-useful-information",
			"title": "Most Useful Information",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-useful-information` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "best-human-interest",
			"title": "Best Human-Interest Stories",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `best-human-interest` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-thought-provoking",
			"title": "Most Thought-Provoking",
			"group": "quality",
			"contentTypes": ["article", "story"],
			"window": "all",
			"signal": "quality",
			"description": "Editorial quality signals, flags, priority and reader completion proxies.",
			"scoringNotes": "Method `most-thought-provoking` uses signal `quality` over window `all` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "recommended-for-you",
			"title": "Recommended for You",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `recommended-for-you` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "based-on-your-interests",
			"title": "Based on Your Interests",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `based-on-your-interests` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "because-you-read-this",
			"title": "Because You Read This",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `because-you-read-this` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "from-favourite-categories",
			"title": "From Your Favourite Categories",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `from-favourite-categories` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "from-authors-you-follow",
			"title": "From Authors You Follow",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `from-authors-you-follow` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "similar-reading-history",
			"title": "Similar to Your Reading History",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `similar-reading-history` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "popular-among-like-you",
			"title": "Popular Among Readers Like You",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `popular-among-like-you` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "your-next-recommended-read",
			"title": "Your Next Recommended Read",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `your-next-recommended-read` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "continue-exploring",
			"title": "Continue Exploring",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `continue-exploring` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "new-from-followed-authors",
			"title": "New From Your Followed Authors",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `new-from-followed-authors` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "your-local-reading-picks",
			"title": "Your Local Reading Picks",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `your-local-reading-picks` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "relevant-to-your-location",
			"title": "Relevant to Your Location",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `relevant-to-your-location` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "your-favourite-topics",
			"title": "Your Favourite Topics",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `your-favourite-topics` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "recommended-for-community",
			"title": "Recommended for Your Community",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `recommended-for-community` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "discover-something-new",
			"title": "Discover Something New",
			"group": "personal",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "personal",
			"description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
			"scoringNotes": "Method `discover-something-new` uses signal `personal` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "just-published",
			"title": "Just Published",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `just-published` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "latest-updates",
			"title": "Latest Updates",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `latest-updates` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "recently-updated",
			"title": "Recently Updated",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `recently-updated` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "new-this-morning",
			"title": "New This Morning",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `new-this-morning` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "todays-highlights",
			"title": "Today's Highlights",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `todays-highlights` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "this-evenings-reads",
			"title": "This Evening's Reads",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "day",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `this-evenings-reads` uses signal `freshness` over window `day` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "this-weeks-highlights",
			"title": "This Week's Highlights",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `this-weeks-highlights` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "recently-trending",
			"title": "Recently Trending",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `recently-trending` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "new-and-noteworthy",
			"title": "New and Noteworthy",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `new-and-noteworthy` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "fresh-from-contributors",
			"title": "Fresh From Our Contributors",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `fresh-from-contributors` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "latest-community-updates",
			"title": "Latest Community Updates",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `latest-community-updates` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "recently-added-opportunities",
			"title": "Recently Added Opportunities",
			"group": "freshness",
			"contentTypes": ["job"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `recently-added-opportunities` uses signal `freshness` over window `week` for content types job. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "upcoming-events",
			"title": "Upcoming Events",
			"group": "freshness",
			"contentTypes": ["event"],
			"window": "month",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `upcoming-events` uses signal `freshness` over window `month` for content types event. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "new-recipes",
			"title": "New Recipes",
			"group": "freshness",
			"contentTypes": ["recipe"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `new-recipes` uses signal `freshness` over window `week` for content types recipe. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "newly-featured-stories",
			"title": "Newly Featured Stories",
			"group": "freshness",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "freshness",
			"description": "Time-based ranking with optional module filters.",
			"scoringNotes": "Method `newly-featured-stories` uses signal `freshness` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-loved-community",
			"title": "Most Loved in Your Community",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-loved-community` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-discussed-area",
			"title": "Most Discussed in Your Area",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-discussed-area` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "community-favourites",
			"title": "Community Favourites",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `community-favourites` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-shared-locally",
			"title": "Most Shared Locally",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-shared-locally` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-helpful-community",
			"title": "Most Helpful Community Updates",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-helpful-community` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "stories-making-difference",
			"title": "Stories Making a Difference",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `stories-making-difference` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-inspiring-stories",
			"title": "Most Inspiring Stories",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-inspiring-stories` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "peoples-choice",
			"title": "People's Choice",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `peoples-choice` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-supported-causes",
			"title": "Most Supported Causes",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-supported-causes` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "community-champions",
			"title": "Community Champions",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `community-champions` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-followed-contributors",
			"title": "Most Followed Contributors",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-followed-contributors` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-engaged-authors",
			"title": "Most Engaged Authors",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-engaged-authors` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "local-stories-gaining",
			"title": "Local Stories Gaining Attention",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `local-stories-gaining` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-appreciated",
			"title": "Most Appreciated Contributions",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `most-appreciated` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "stories-changing-lives",
			"title": "Stories Changing Lives",
			"group": "community",
			"contentTypes": [
				"article",
				"story",
				"hope"
			],
			"window": "week",
			"signal": "community",
			"description": "Community impact and local engagement signals.",
			"scoringNotes": "Method `stories-changing-lives` uses signal `community` over window `week` for content types article, story, hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "top-entertainment",
			"title": "Top Entertainment Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for entertainment.",
			"scoringNotes": "Method `top-entertainment` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-read-business",
			"title": "Most Read Business Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for business.",
			"scoringNotes": "Method `most-read-business` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-sports",
			"title": "Most Popular Sports Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for sport.",
			"scoringNotes": "Method `most-popular-sports` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-read-politics",
			"title": "Most Read Political Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for politics.",
			"scoringNotes": "Method `most-read-politics` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-world",
			"title": "Most Popular World News",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for world.",
			"scoringNotes": "Method `most-popular-world` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-technology",
			"title": "Most Popular Technology Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for technology.",
			"scoringNotes": "Method `most-popular-technology` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-viewed-recipes",
			"title": "Most Viewed Recipes",
			"group": "module",
			"contentTypes": ["recipe"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for food.",
			"scoringNotes": "Method `most-viewed-recipes` uses signal `module` over window `week` for content types recipe. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-jobs",
			"title": "Most Popular Jobs",
			"group": "module",
			"contentTypes": ["job"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for jobs.",
			"scoringNotes": "Method `most-popular-jobs` uses signal `module` over window `week` for content types job. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-events",
			"title": "Most Popular Events",
			"group": "module",
			"contentTypes": ["event"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for events.",
			"scoringNotes": "Method `most-popular-events` uses signal `module` over window `week` for content types event. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-read-hope",
			"title": "Most Read Hope Stories",
			"group": "module",
			"contentTypes": ["hope"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for hope.",
			"scoringNotes": "Method `most-read-hope` uses signal `module` over window `week` for content types hope. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-community-updates",
			"title": "Most Popular Community Updates",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for local.",
			"scoringNotes": "Method `most-popular-community-updates` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-career",
			"title": "Most Popular Career Advice",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for careers.",
			"scoringNotes": "Method `most-popular-career` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-viewed-opportunities",
			"title": "Most Viewed Opportunities",
			"group": "module",
			"contentTypes": ["job"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for jobs.",
			"scoringNotes": "Method `most-viewed-opportunities` uses signal `module` over window `week` for content types job. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-lifestyle",
			"title": "Most Popular Lifestyle Stories",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for lifestyle.",
			"scoringNotes": "Method `most-popular-lifestyle` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-popular-educational",
			"title": "Most Popular Educational Content",
			"group": "module",
			"contentTypes": ["article"],
			"window": "week",
			"signal": "module",
			"description": "Module-specific ranking for education.",
			"scoringNotes": "Method `most-popular-educational` uses signal `module` over window `week` for content types article. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "top-performing-authors",
			"title": "Top Performing Authors",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `top-performing-authors` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "rising-contributors",
			"title": "Rising Contributors",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `rising-contributors` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-read-by-author",
			"title": "Most Read by Author",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `most-read-by-author` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-engaging-contributors",
			"title": "Most Engaging Contributors",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `most-engaging-contributors` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "authors-to-watch",
			"title": "Authors to Watch",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `authors-to-watch` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-consistent-contributors",
			"title": "Most Consistent Contributors",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `most-consistent-contributors` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-followed-writers",
			"title": "Most Followed Writers",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `most-followed-writers` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "best-new-contributors",
			"title": "Best New Contributors",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `best-new-contributors` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-shared-author-stories",
			"title": "Most Shared Author Stories",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `most-shared-author-stories` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "outstanding-community-reporters",
			"title": "Outstanding Community Reporters",
			"group": "author",
			"contentTypes": ["article", "story"],
			"window": "month",
			"signal": "author",
			"description": "Contributor performance rankings.",
			"scoringNotes": "Method `outstanding-community-reporters` uses signal `author` over window `month` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "hidden-gems",
			"title": "Hidden Gems",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `hidden-gems` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "underrated-stories",
			"title": "Underrated Stories",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `underrated-stories` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "stories-worth-discovering",
			"title": "Stories Worth Discovering",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `stories-worth-discovering` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "most-overlooked",
			"title": "Most Overlooked Stories",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `most-overlooked` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "readers-are-recommending",
			"title": "Readers Are Recommending",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `readers-are-recommending` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "dont-miss-these",
			"title": "Don't Miss These Stories",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `dont-miss-these` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "worth-your-time",
			"title": "Worth Your Time",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `worth-your-time` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "must-read-collections",
			"title": "Must-Read Collections",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `must-read-collections` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "popular-you-havent-seen",
			"title": "Popular Reads You Haven't Seen",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `popular-you-havent-seen` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "stories-you-might-have-missed",
			"title": "Stories You Might Have Missed",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `stories-you-might-have-missed` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "unexpected-discoveries",
			"title": "Unexpected Discoveries",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `unexpected-discoveries` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "beyond-the-headlines",
			"title": "Beyond the Headlines",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `beyond-the-headlines` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "stories-behind-the-numbers",
			"title": "The Stories Behind the Numbers",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `stories-behind-the-numbers` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "editor-recommended-discoveries",
			"title": "Editor-Recommended Discoveries",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `editor-recommended-discoveries` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		},
		{
			"key": "todays-essential-reading",
			"title": "Today's Essential Reading",
			"group": "discovery",
			"contentTypes": ["article", "story"],
			"window": "week",
			"signal": "discovery",
			"description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
			"scoringNotes": "Method `todays-essential-reading` uses signal `discovery` over window `week` for content types article, story. Organic only — sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
			"adminControls": {
				"homepageVisible": "Editorial section with matching slug",
				"selectionMode": "automatic | hybrid | manual | signal-specific",
				"weights": "Desk → Ranking overall discovery weights"
			}
		}
	]
};
//#endregion
//#region src/lib/news/ranking-engine.server.ts
/**
* LedgerlinePress Content Discovery & Ranking Engine
* -------------------------------------------------
* Central scoring for homepage and discovery surfaces.
* - 70+ ranking method keys (see ranking-methods.catalog.json)
* - Admin-configurable overall weights
* - Separate signals for articles, jobs, events, recipes, hope
* - Time windows + viral decay + diversity / dedupe helpers
* - Automatic section population via editorial selection modes
*/
var LIVE = "a.status in ('published','live') and coalesce(a.published_at, a.created_at) is not null";
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
var DEFAULT_RANKING_WEIGHTS = {
	engagement: .25,
	readingQuality: .2,
	freshness: .15,
	sharing: .1,
	editorialQuality: .1,
	personalRelevance: .1,
	communityImpact: .05,
	usefulness: .05
};
function listRankingMethods() {
	return ranking_methods_catalog_default.methods;
}
function getRankingMethod(key) {
	return listRankingMethods().find((m) => m.key === key);
}
async function ensureRankingSchema() {
	await q(`
    create table if not exists ranking_engine_settings (
      id text primary key default 'default',
      weights jsonb not null default '{}'::jsonb,
      method_overrides jsonb not null default '{}'::jsonb,
      enabled boolean not null default true,
      updated_by text,
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
	await q(`
    insert into ranking_engine_settings (id, weights)
    values ('default', $1::jsonb)
    on conflict (id) do nothing
  `, [JSON.stringify(DEFAULT_RANKING_WEIGHTS)]).catch(() => null);
}
function normalizeWeights(raw) {
	const w = {
		...DEFAULT_RANKING_WEIGHTS,
		...raw || {}
	};
	const keys = Object.keys(DEFAULT_RANKING_WEIGHTS);
	let sum = 0;
	for (const k of keys) {
		const n = Number(w[k]);
		w[k] = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : DEFAULT_RANKING_WEIGHTS[k];
		sum += w[k];
	}
	if (sum > 0 && Math.abs(sum - 1) > .01) for (const k of keys) w[k] = w[k] / sum;
	return w;
}
async function getRankingWeights() {
	await ensureRankingSchema();
	return normalizeWeights((await q(`select weights from ranking_engine_settings where id = 'default' limit 1`))[0]?.weights);
}
async function saveRankingWeights(weights, actorId) {
	await ensureRankingSchema();
	const next = normalizeWeights({
		...await getRankingWeights(),
		...weights
	});
	await q(`insert into ranking_engine_settings (id, weights, updated_by, updated_at)
     values ('default', $1::jsonb, $2, now())
     on conflict (id) do update set weights = excluded.weights, updated_by = excluded.updated_by, updated_at = now()`, [JSON.stringify(next), actorId || null]);
	return next;
}
function windowInterval(win) {
	switch (win) {
		case "hour": return "1 hour";
		case "day": return "24 hours";
		case "week": return "7 days";
		case "month": return "30 days";
		default: return "365 days";
	}
}
function storyCard(r) {
	const photos = Array.isArray(r.photos) ? r.photos : (() => {
		try {
			return JSON.parse(String(r.photos || "[]"));
		} catch {
			return [];
		}
	})();
	const img = r.share_image || r.shareImage || r.image_url || r.imageUrl || (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) || "";
	return {
		id: String(r.id),
		slug: String(r.slug || ""),
		title: String(r.title || ""),
		dek: String(r.dek || r.summary || ""),
		category: String(r.category || ""),
		imageUrl: img || void 0,
		photos,
		views: Number(r.views || 0),
		likes: Number(r.likes || r.like_count || 0),
		shares: Number(r.shares || r.share_count || 0),
		comments: Number(r.comments || r.comments_count || r.comment_count || 0),
		publishedOn: r.published_at || r.publishedOn || null,
		authorName: r.author_name || r.authorName || void 0,
		rankingScore: r.ranking_score != null ? Number(r.ranking_score) : void 0,
		rankingMethod: r.ranking_method || void 0
	};
}
/**
* Rank articles for a method key. Uses time windows, viral decay, and weighted discovery score.
*/
async function rankByMethod(methodKey, opts) {
	const method = getRankingMethod(methodKey);
	const limit = Math.min(Math.max(opts?.limit || 8, 1), 40);
	const exclude = (opts?.excludeIds || []).filter(Boolean).slice(0, 50);
	const exclSql = exclude.length ? `and a.id not in (${exclude.map((_, i) => `$${i + 2}`).join(",")})` : "";
	const params = [limit, ...exclude];
	const win = method?.window || "week";
	const interval = windowInterval(win);
	const cat = opts?.category || "";
	let catSql = "";
	if (cat) {
		catSql = ` and lower(coalesce(a.category,'')) = lower($${params.length + 1}) `;
		params.push(cat);
	} else if (method?.key.includes("entertainment")) catSql = ` and lower(coalesce(a.category,'')) similar to '%(entertain|celebrity|culture)%' `;
	else if (method?.key.includes("business")) catSql = ` and lower(coalesce(a.category,'')) similar to '%(business|economy|market)%' `;
	else if (method?.key.includes("sport")) catSql = ` and lower(coalesce(a.category,'')) similar to '%(sport|football)%' `;
	else if (method?.key.includes("politic")) catSql = ` and lower(coalesce(a.category,'')) like '%politic%' `;
	else if (method?.key.includes("world")) catSql = ` and lower(coalesce(a.category,'')) like '%world%' `;
	else if (method?.key.includes("technolog")) catSql = ` and lower(coalesce(a.category,'')) similar to '%(tech|science)%' `;
	else if (method?.key.includes("local") || method?.key.includes("community")) catSql = ` and lower(coalesce(a.category,'')) similar to '%(local|community)%' `;
	const signal = method?.signal || "discovery";
	const w = await getRankingWeights();
	const scoreExpr = `
    (
      (${w.engagement} * ln(2 + coalesce(a.likes, a.like_count, 0) * 2 + coalesce(a.comments_count, a.comment_count, 0) * 2))
      + (${w.readingQuality} * ln(2 + coalesce(a.views, a.view_count, 0)))
      + (${w.sharing} * ln(2 + coalesce(a.shares, a.share_count, 0) * 3))
      + (${w.editorialQuality} * (
          coalesce(a.editorial_priority, 0) * 2.0
          + case when a.featured then 3.0 else 0 end
          + case when a.is_breaking then 2.5 else 0 end
          + case when a.is_investigation then 2.0 else 0 end
          + case when a.is_exclusive then 2.0 else 0 end
          + case when a.is_long_read then 1.5 else 0 end
        ))
      + (${w.freshness} * greatest(0, 72 - extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0) * 0.12)
      + (${w.communityImpact} * ln(2 + coalesce(a.comments_count, a.comment_count, 0)))
      + (${w.usefulness} * least(4.0, length(coalesce(a.dek, a.title, '')) / 40.0))
      + (${w.personalRelevance} * 0.5)
      /* viral decay: older high-view items lose dominance outside their window */
      * (1.0 / (1.0 + greatest(0, extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/86400.0 - 3.0) * 0.08))
    )
  `;
	let orderSql = `${scoreExpr} desc`;
	if (signal === "freshness") orderSql = `coalesce(a.published_at, a.created_at) desc`;
	else if (signal === "popularity" || methodKey.includes("most-read") || methodKey.includes("most-viewed") || methodKey.includes("most-visited")) orderSql = `coalesce(a.views, a.view_count, 0) desc, coalesce(a.published_at, a.created_at) desc`;
	else if (methodKey.includes("most-shared") || methodKey.includes("reposted")) orderSql = `coalesce(a.shares, a.share_count, 0) desc`;
	else if (methodKey.includes("most-liked")) orderSql = `coalesce(a.likes, a.like_count, 0) desc`;
	else if (methodKey.includes("comment") || methodKey.includes("discussed")) orderSql = `coalesce(a.comments_count, a.comment_count, 0) desc`;
	else if (signal === "trending" || methodKey.includes("trending") || methodKey.includes("viral") || methodKey.includes("fastest") || methodKey.includes("surge")) orderSql = `(coalesce(a.views, a.view_count, 0)::float / greatest(extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0, 1)) desc`;
	else if (signal === "quality" || methodKey.includes("editor") || methodKey.includes("exclusive") || methodKey.includes("investigat")) orderSql = `coalesce(a.editorial_priority, 0) desc, a.featured desc, ${scoreExpr} desc`;
	else if (signal === "discovery" || methodKey.includes("hidden") || methodKey.includes("underrated") || methodKey.includes("overlooked")) orderSql = `(${scoreExpr} / ln(3 + coalesce(a.views, a.view_count, 0))) desc`;
	return (await q(`select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
            coalesce(a.views, a.view_count, 0)::int as views,
            coalesce(a.likes, a.like_count, 0)::int as likes,
            coalesce(a.shares, a.share_count, 0)::int as shares,
            coalesce(a.comments_count, a.comment_count, 0)::int as comments,
            coalesce(a.published_at, a.created_at) as published_at,
            ${scoreExpr} as ranking_score
     from articles a
     where ${LIVE}
       ${win === "all" ? "" : ` and coalesce(a.published_at, a.created_at) > now() - interval '${interval}' `}
       ${exclSql}
       ${catSql}
     order by ${orderSql}
     limit $1`, params).catch(() => []) || []).map((r) => storyCard({
		...r,
		ranking_method: methodKey
	}));
}
/**
* Map editorial selection modes + section slugs onto ranking methods.
*/
function selectionModeToMethod(mode, sectionSlug) {
	const slug = String(sectionSlug || "");
	if (slug && getRankingMethod(slug)) return slug;
	const m = String(mode || "automatic");
	if (m === "popularity") return "most-read";
	if (m === "trending") return "trending-today";
	if (m === "engagement") return "most-engaging";
	if (m === "freshness") return "just-published";
	if (m === "editorial") return "editors-picks";
	if (m === "hybrid" || m === "automatic" || m === "ai" || m === "ai-assisted") return "todays-essential-reading";
	return "todays-essential-reading";
}
function rankingEngineMeta() {
	return {
		version: ranking_methods_catalog_default.version,
		methodCount: listRankingMethods().length,
		defaultWeights: DEFAULT_RANKING_WEIGHTS,
		rules: ranking_methods_catalog_default.rules,
		groups: [...new Set(listRankingMethods().map((m) => m.group))]
	};
}
//#endregion
export { getRankingWeights, listRankingMethods, rankByMethod, rankingEngineMeta, saveRankingWeights, selectionModeToMethod };

//# sourceMappingURL=ranking-engine.server-npynJ2ph.js.map