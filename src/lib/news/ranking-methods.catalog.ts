/* auto-generated ranking catalogue — 130 methods */
export default {
  "version": 1,
  "name": "LedgerlinePress Content Discovery & Ranking Engine",
  "description": "70+ ranking classifications across articles, jobs, events, recipes, Hope Stories and community content. Weights are admin-configurable. Separate leaderboards per content type; cross-platform discovery is a separate score.",
  "defaultWeights": {
    "engagement": 0.25,
    "readingQuality": 0.2,
    "freshness": 0.15,
    "sharing": 0.1,
    "editorialQuality": 0.1,
    "personalRelevance": 0.1,
    "communityImpact": 0.05,
    "usefulness": 0.05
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
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by views among eligible published content.",
      "scoringNotes": "Method `most-read` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-viewed",
      "title": "Most Viewed",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by views among eligible published content.",
      "scoringNotes": "Method `most-viewed` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-shared",
      "title": "Most Shared",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by shares among eligible published content.",
      "scoringNotes": "Method `most-shared` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-liked",
      "title": "Most Liked",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by likes among eligible published content.",
      "scoringNotes": "Method `most-liked` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-commented",
      "title": "Most Commented",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by comments among eligible published content.",
      "scoringNotes": "Method `most-commented` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-reacted-to",
      "title": "Most Reacted To",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by reactions among eligible published content.",
      "scoringNotes": "Method `most-reacted-to` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-bookmarked",
      "title": "Most Bookmarked",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by bookmarks among eligible published content.",
      "scoringNotes": "Method `most-bookmarked` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-saved",
      "title": "Most Saved",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by saves among eligible published content.",
      "scoringNotes": "Method `most-saved` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-followed",
      "title": "Most Followed",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by follows among eligible published content.",
      "scoringNotes": "Method `most-followed` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-discussed",
      "title": "Most Discussed",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by comments among eligible published content.",
      "scoringNotes": "Method `most-discussed` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-reposted",
      "title": "Most Reposted",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by shares among eligible published content.",
      "scoringNotes": "Method `most-reposted` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-recommended",
      "title": "Most Recommended",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by recommendations among eligible published content.",
      "scoringNotes": "Method `most-recommended` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-visited",
      "title": "Most Visited",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by views among eligible published content.",
      "scoringNotes": "Method `most-visited` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-engaging",
      "title": "Most Engaging",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "popularity",
      "description": "Ranks by engagement among eligible published content.",
      "scoringNotes": "Method `most-engaging` uses signal `popularity` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-this-week",
      "title": "Most Popular This Week",
      "group": "popularity",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "popularity",
      "description": "Ranks by views among eligible published content.",
      "scoringNotes": "Method `most-popular-this-week` uses signal `popularity` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "trending-right-now",
      "title": "Trending Right Now",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "hour",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `trending-right-now` uses signal `trending` over window `hour` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "trending-today",
      "title": "Trending Today",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `trending-today` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "trending-this-week",
      "title": "Trending This Week",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `trending-this-week` uses signal `trending` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "fastest-growing-stories",
      "title": "Fastest-Growing Stories",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `fastest-growing-stories` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "fastest-rising-articles",
      "title": "Fastest-Rising Articles",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `fastest-rising-articles` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-shared-last-hour",
      "title": "Most Shared in the Last Hour",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "hour",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `most-shared-last-hour` uses signal `trending` over window `hour` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-viewed-last-hour",
      "title": "Most Viewed in the Last Hour",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "hour",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `most-viewed-last-hour` uses signal `trending` over window `hour` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-commented-24h",
      "title": "Most Commented in the Last 24 Hours",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `most-commented-24h` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "viral-stories",
      "title": "Viral Stories",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `viral-stories` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "breaking-developing",
      "title": "Breaking and Developing Stories",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `breaking-developing` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "emerging-conversations",
      "title": "Emerging Conversations",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `emerging-conversations` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "rapidly-gaining-attention",
      "title": "Rapidly Gaining Attention",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `rapidly-gaining-attention` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-this-month",
      "title": "Most Popular This Month",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `most-popular-this-month` uses signal `trending` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "sudden-popularity-surge",
      "title": "Sudden Popularity Surge",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `sudden-popularity-surge` uses signal `trending` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "trending-in-category",
      "title": "Trending in Your Category",
      "group": "trending",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "trending",
      "description": "Momentum-based ranking with recency decay so older viral items do not dominate forever.",
      "scoringNotes": "Method `trending-in-category` uses signal `trending` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "editors-picks",
      "title": "Editor's Picks",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `editors-picks` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "best-investigative",
      "title": "Best Investigative Reports",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `best-investigative` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "highest-editorial-quality",
      "title": "Highest Editorial Quality",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `highest-editorial-quality` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-informative",
      "title": "Most Informative",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-informative` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-insightful",
      "title": "Most Insightful",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-insightful` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-original",
      "title": "Most Original",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-original` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "best-explained",
      "title": "Best Explained Stories",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `best-explained` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-comprehensive",
      "title": "Most Comprehensive",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-comprehensive` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-impactful",
      "title": "Most Impactful",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-impactful` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-important-stories",
      "title": "Most Important Stories",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-important-stories` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "exclusive-content",
      "title": "Exclusive Content",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `exclusive-content` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "fact-checked-features",
      "title": "Fact-Checked Features",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `fact-checked-features` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-useful-information",
      "title": "Most Useful Information",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-useful-information` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "best-human-interest",
      "title": "Best Human-Interest Stories",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `best-human-interest` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-thought-provoking",
      "title": "Most Thought-Provoking",
      "group": "quality",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "all",
      "signal": "quality",
      "description": "Editorial quality signals, flags, priority and reader completion proxies.",
      "scoringNotes": "Method `most-thought-provoking` uses signal `quality` over window `all` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "recommended-for-you",
      "title": "Recommended for You",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `recommended-for-you` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "based-on-your-interests",
      "title": "Based on Your Interests",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `based-on-your-interests` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "because-you-read-this",
      "title": "Because You Read This",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `because-you-read-this` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "from-favourite-categories",
      "title": "From Your Favourite Categories",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `from-favourite-categories` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "from-authors-you-follow",
      "title": "From Authors You Follow",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `from-authors-you-follow` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "similar-reading-history",
      "title": "Similar to Your Reading History",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `similar-reading-history` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "popular-among-like-you",
      "title": "Popular Among Readers Like You",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `popular-among-like-you` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "your-next-recommended-read",
      "title": "Your Next Recommended Read",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `your-next-recommended-read` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "continue-exploring",
      "title": "Continue Exploring",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `continue-exploring` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "new-from-followed-authors",
      "title": "New From Your Followed Authors",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `new-from-followed-authors` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "your-local-reading-picks",
      "title": "Your Local Reading Picks",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `your-local-reading-picks` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "relevant-to-your-location",
      "title": "Relevant to Your Location",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `relevant-to-your-location` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "your-favourite-topics",
      "title": "Your Favourite Topics",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `your-favourite-topics` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "recommended-for-community",
      "title": "Recommended for Your Community",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `recommended-for-community` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "discover-something-new",
      "title": "Discover Something New",
      "group": "personal",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "personal",
      "description": "Personalized when signed in; falls back to editorial + engagement mix for anonymous readers.",
      "scoringNotes": "Method `discover-something-new` uses signal `personal` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "just-published",
      "title": "Just Published",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `just-published` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "latest-updates",
      "title": "Latest Updates",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `latest-updates` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "recently-updated",
      "title": "Recently Updated",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `recently-updated` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "new-this-morning",
      "title": "New This Morning",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `new-this-morning` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "todays-highlights",
      "title": "Today's Highlights",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `todays-highlights` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "this-evenings-reads",
      "title": "This Evening's Reads",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "day",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `this-evenings-reads` uses signal `freshness` over window `day` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "this-weeks-highlights",
      "title": "This Week's Highlights",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `this-weeks-highlights` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "recently-trending",
      "title": "Recently Trending",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `recently-trending` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "new-and-noteworthy",
      "title": "New and Noteworthy",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `new-and-noteworthy` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "fresh-from-contributors",
      "title": "Fresh From Our Contributors",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `fresh-from-contributors` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "latest-community-updates",
      "title": "Latest Community Updates",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `latest-community-updates` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "recently-added-opportunities",
      "title": "Recently Added Opportunities",
      "group": "freshness",
      "contentTypes": [
        "job"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `recently-added-opportunities` uses signal `freshness` over window `week` for content types job. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "upcoming-events",
      "title": "Upcoming Events",
      "group": "freshness",
      "contentTypes": [
        "event"
      ],
      "window": "month",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `upcoming-events` uses signal `freshness` over window `month` for content types event. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "new-recipes",
      "title": "New Recipes",
      "group": "freshness",
      "contentTypes": [
        "recipe"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `new-recipes` uses signal `freshness` over window `week` for content types recipe. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "newly-featured-stories",
      "title": "Newly Featured Stories",
      "group": "freshness",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "freshness",
      "description": "Time-based ranking with optional module filters.",
      "scoringNotes": "Method `newly-featured-stories` uses signal `freshness` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-loved-community` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-discussed-area` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `community-favourites` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-shared-locally` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-helpful-community` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `stories-making-difference` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-inspiring-stories` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `peoples-choice` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-supported-causes` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `community-champions` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-followed-contributors` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-engaged-authors` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `local-stories-gaining` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `most-appreciated` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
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
      "scoringNotes": "Method `stories-changing-lives` uses signal `community` over window `week` for content types article, story, hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "top-entertainment",
      "title": "Top Entertainment Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for entertainment.",
      "scoringNotes": "Method `top-entertainment` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-read-business",
      "title": "Most Read Business Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for business.",
      "scoringNotes": "Method `most-read-business` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-sports",
      "title": "Most Popular Sports Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for sport.",
      "scoringNotes": "Method `most-popular-sports` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-read-politics",
      "title": "Most Read Political Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for politics.",
      "scoringNotes": "Method `most-read-politics` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-world",
      "title": "Most Popular World News",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for world.",
      "scoringNotes": "Method `most-popular-world` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-technology",
      "title": "Most Popular Technology Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for technology.",
      "scoringNotes": "Method `most-popular-technology` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-viewed-recipes",
      "title": "Most Viewed Recipes",
      "group": "module",
      "contentTypes": [
        "recipe"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for food.",
      "scoringNotes": "Method `most-viewed-recipes` uses signal `module` over window `week` for content types recipe. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-jobs",
      "title": "Most Popular Jobs",
      "group": "module",
      "contentTypes": [
        "job"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for jobs.",
      "scoringNotes": "Method `most-popular-jobs` uses signal `module` over window `week` for content types job. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-events",
      "title": "Most Popular Events",
      "group": "module",
      "contentTypes": [
        "event"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for events.",
      "scoringNotes": "Method `most-popular-events` uses signal `module` over window `week` for content types event. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-read-hope",
      "title": "Most Read Hope Stories",
      "group": "module",
      "contentTypes": [
        "hope"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for hope.",
      "scoringNotes": "Method `most-read-hope` uses signal `module` over window `week` for content types hope. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-community-updates",
      "title": "Most Popular Community Updates",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for local.",
      "scoringNotes": "Method `most-popular-community-updates` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-career",
      "title": "Most Popular Career Advice",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for careers.",
      "scoringNotes": "Method `most-popular-career` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-viewed-opportunities",
      "title": "Most Viewed Opportunities",
      "group": "module",
      "contentTypes": [
        "job"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for jobs.",
      "scoringNotes": "Method `most-viewed-opportunities` uses signal `module` over window `week` for content types job. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-lifestyle",
      "title": "Most Popular Lifestyle Stories",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for lifestyle.",
      "scoringNotes": "Method `most-popular-lifestyle` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-popular-educational",
      "title": "Most Popular Educational Content",
      "group": "module",
      "contentTypes": [
        "article"
      ],
      "window": "week",
      "signal": "module",
      "description": "Module-specific ranking for education.",
      "scoringNotes": "Method `most-popular-educational` uses signal `module` over window `week` for content types article. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "top-performing-authors",
      "title": "Top Performing Authors",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `top-performing-authors` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "rising-contributors",
      "title": "Rising Contributors",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `rising-contributors` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-read-by-author",
      "title": "Most Read by Author",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `most-read-by-author` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-engaging-contributors",
      "title": "Most Engaging Contributors",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `most-engaging-contributors` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "authors-to-watch",
      "title": "Authors to Watch",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `authors-to-watch` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-consistent-contributors",
      "title": "Most Consistent Contributors",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `most-consistent-contributors` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-followed-writers",
      "title": "Most Followed Writers",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `most-followed-writers` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "best-new-contributors",
      "title": "Best New Contributors",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `best-new-contributors` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-shared-author-stories",
      "title": "Most Shared Author Stories",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `most-shared-author-stories` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "outstanding-community-reporters",
      "title": "Outstanding Community Reporters",
      "group": "author",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "month",
      "signal": "author",
      "description": "Contributor performance rankings.",
      "scoringNotes": "Method `outstanding-community-reporters` uses signal `author` over window `month` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "hidden-gems",
      "title": "Hidden Gems",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `hidden-gems` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "underrated-stories",
      "title": "Underrated Stories",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `underrated-stories` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "stories-worth-discovering",
      "title": "Stories Worth Discovering",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `stories-worth-discovering` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "most-overlooked",
      "title": "Most Overlooked Stories",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `most-overlooked` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "readers-are-recommending",
      "title": "Readers Are Recommending",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `readers-are-recommending` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "dont-miss-these",
      "title": "Don't Miss These Stories",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `dont-miss-these` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "worth-your-time",
      "title": "Worth Your Time",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `worth-your-time` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "must-read-collections",
      "title": "Must-Read Collections",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `must-read-collections` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "popular-you-havent-seen",
      "title": "Popular Reads You Haven't Seen",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `popular-you-havent-seen` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "stories-you-might-have-missed",
      "title": "Stories You Might Have Missed",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `stories-you-might-have-missed` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "unexpected-discoveries",
      "title": "Unexpected Discoveries",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `unexpected-discoveries` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "beyond-the-headlines",
      "title": "Beyond the Headlines",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `beyond-the-headlines` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "stories-behind-the-numbers",
      "title": "The Stories Behind the Numbers",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `stories-behind-the-numbers` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "editor-recommended-discoveries",
      "title": "Editor-Recommended Discoveries",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `editor-recommended-discoveries` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    },
    {
      "key": "todays-essential-reading",
      "title": "Today's Essential Reading",
      "group": "discovery",
      "contentTypes": [
        "article",
        "story"
      ],
      "window": "week",
      "signal": "discovery",
      "description": "Discovery ranking balancing quality with under-exposure so new work can surface.",
      "scoringNotes": "Method `todays-essential-reading` uses signal `discovery` over window `week` for content types article, story. Organic only \u2014 sponsored items are excluded from this leaderboard and labeled separately on the homepage. Scores recalculate on a short cache TTL. Viral decay reduces long-term dominance of older spikes. Dedupe across homepage sections is applied when allow_duplicates is false.",
      "adminControls": {
        "homepageVisible": "Editorial section with matching slug",
        "selectionMode": "automatic | hybrid | manual | signal-specific",
        "weights": "Desk \u2192 Ranking overall discovery weights"
      }
    }
  ]
} as const;
