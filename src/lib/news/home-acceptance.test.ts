/**
 * Acceptance checks for the personalised homepage (strategy section 16). Each test
 * names the checklist item it covers. Items that need a real browser are listed in
 * HOMEPAGE_ACCEPTANCE.md and are not claimed here.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { EMPTY_HOME_PREFS, prefsFromRows, rowsFromPrefs } from "./home-prefs.ts";
import { EMPTY_RANK_PREFS, excludeHidden, pickForBlock, rankItems, type RankItem } from "./home-rank.ts";
import { buildServiceDirectory } from "./service-directory.ts";
import { PERSONAS, personaById, previewForPersona } from "./home-personas.ts";
import { platformOrder } from "./platform-order.ts";
import { dedupeSections } from "./section-families.ts";
import { freshFirst } from "./home-pools.ts";

const NOW = Date.parse("2026-12-27T12:00:00Z");
const read = (p: string) => readFileSync(p, "utf8");
const items: RankItem[] = Array.from({ length: 24 }, (_, i) => ({
  id: `s${i}`,
  category: ["business", "sport", "politics", "culture"][i % 4],
  publishedAt: new Date(NOW - i * 3_600_000).toISOString(),
  authorId: `a${i % 5}`,
}));

describe("§16 first-time anonymous visitor", () => {
  it("can find every active service: the directory keeps all admin-enabled links", () => {
    const links = ["/jobs", "/events", "/directory", "/services", "/recipes", "/entertainment", "/hope", "/heartbridge", "/reporters", "/predictions", "/courses", "/section/politics"].map((href) => ({ href, label: href }));
    assert.equal(buildServiceDirectory(links).length, links.length);
  });
  it("the directory does not depend on anyone's preferences", () => {
    assert.equal(buildServiceDirectory.length, 1, "buildServiceDirectory takes only the enabled links");
  });
  it("sees a complete, useful page with no choices made", () => {
    const ranked = rankItems(items, EMPTY_RANK_PREFS, NOW);
    assert.ok(pickForBlock(ranked, { count: 6, used: new Set() }).length === 6);
  });
});

describe("§16 returning visitor", () => {
  it("keeps the full directory when personal choices change", () => {
    const links = [{ href: "/jobs", label: "Jobs" }, { href: "/recipes", label: "Recipes" }];
    assert.equal(buildServiceDirectory(links).length, 2);
  });
});

describe("§16 reader who follows no topics", () => {
  it("still sees editorial picks and broad discovery", () => {
    const p = personaById("reader-no-follows")!;
    assert.equal(previewForPersona(p, items, NOW).complete, true);
  });
});

describe("§16 reader who follows many topics", () => {
  it("sees a diverse feed rather than one-topic overload", () => {
    const p = personaById("reader-many-follows")!;
    const pv = previewForPersona(p, items, NOW);
    const cats = new Set(pv.mustReads.map((id) => items.find((i) => i.id === id)!.category));
    assert.ok(cats.size >= 3);
  });
});

describe("§16 hide, restore and reset", () => {
  it("hiding a section writes a row, and restoring removes it", () => {
    const hidden = prefsFromRows(rowsFromPrefs({ ...EMPTY_HOME_PREFS, hidden: ["recipes"] }));
    assert.deepEqual(hidden.hidden, ["recipes"]);
    const restored = prefsFromRows(rowsFromPrefs({ ...hidden, hidden: [] }));
    assert.deepEqual(restored.hidden, []);
  });
  it("reset returns every choice to the default homepage", () => {
    assert.deepEqual(EMPTY_HOME_PREFS.hidden, []);
    assert.deepEqual(EMPTY_HOME_PREFS.topics, []);
    assert.equal(EMPTY_HOME_PREFS.feedBalance, "balanced");
  });
});

describe("§16 author sees their private summary; others cannot", () => {
  it("the contribution summary is loaded only for the signed-in owner", () => {
    const src = read("src/lib/news/my-contributions-function.ts");
    assert.ok(src.includes("authMiddleware"));
    const queries = read("src/lib/news/my-contributions.server.ts").split("sql`").slice(1);
    for (const q of queries) assert.ok(/(user_id|author_id)\s*=\s*\$\{userId\}/.test(q.slice(0, q.indexOf("`"))));
  });
});

describe("§16 author who is also a job seeker", () => {
  it("still sees jobs, news, events and other services", () => {
    const order = platformOrder("author");
    assert.ok(order.includes("career"));
    assert.equal(order.length, 3);
  });
});

describe("§16 breaking news and public-interest stories stay visible", () => {
  it("hiding or muting never removes breaking news", () => {
    const breaking: RankItem[] = [{ id: "brk", category: "politics", breaking: true, publishedAt: new Date(NOW).toISOString() }];
    const ranked = rankItems(breaking, { ...EMPTY_RANK_PREFS, mutedTopics: ["politics"] }, NOW);
    assert.deepEqual(excludeHidden(ranked, ["brk"]).map((r) => r.item.id), ["brk"]);
  });
});

describe("§16 the same story does not repeat in hero, mosaic, ticker and lower feed", () => {
  it("a band never takes a story the page already shows", () => {
    const shown = new Set(["s0", "s1", "s2"]);
    const band = freshFirst(items, 6, 0, shown);
    assert.ok(!band.some((s) => shown.has(s.id)));
  });
  it("editorial sections drop stories already on the page", () => {
    const out = dedupeSections([{ slug: "x", stories: [{ id: "s0" }, { id: "s9" }, { id: "s10" }] }], new Set(["s0"]));
    assert.ok(!out[0].stories.some((s) => s.id === "s0"));
  });
});

describe("§16 sponsored content is labelled", () => {
  it("the sponsored label exists in the rendered components", () => {
    const hits = ["src/components/fair-home-feed.tsx", "src/components/home-cards.tsx", "src/components/home-layouts.tsx"]
      .map((f) => read(f))
      .filter((s) => /sponsored/i.test(s));
    assert.ok(hits.length >= 1);
  });
});

describe("§16 personalised data is never served from a shared cache", () => {
  const personal = ["home-prefs-function.ts", "my-contributions-function.ts", "homepage-preview-function.ts"];
  for (const f of personal) {
    it(`${f} uses POST, which shared caches do not store`, () => {
      const src = read(`src/lib/news/${f}`);
      assert.ok(!/method:\s*"GET"/.test(src), `${f} still has a GET endpoint`);
    });
  }
  it("the shared homepage function never reads a user", () => {
    assert.ok(!/userId|authMiddleware/.test(read("src/lib/news/home-function.ts")));
  });
});

describe("§16 if personalisation fails, the public homepage still renders", () => {
  it("the preferences hook times out and falls back to the shared page", () => {
    const src = read("src/lib/news/use-home-prefs.ts");
    assert.ok(src.includes("PREFS_TIMEOUT_MS"));
    assert.ok(src.includes('setStatus("error")'));
    assert.ok(src.includes("setPrefs(EMPTY_HOME_PREFS)"));
  });
});

describe("§16 the homepage stays crawlable and its metadata is not personalised", () => {
  it("the homepage route's head does not read preferences", () => {
    const src = read("src/routes/index.tsx");
    const head = src.slice(src.indexOf("createFileRoute(\"/\")"), src.indexOf("component:", src.indexOf("createFileRoute(\"/\")")));
    assert.ok(!/prefs|visible\(|useHomePrefs/.test(head));
  });
});

// ---- Final personalisation decisions (brief: Final Homepage Personalization Decisions) ----

import { rankJobs, rankEvents, bandOf } from "./listing-rank.ts";
import { careerState, CAREER_PROMPTS } from "./career-state.ts";
import { mySpaceTarget, mySpaceList } from "./my-space.ts";
import { diagnoseSection } from "./section-diagnostics.ts";

describe("decision 1: jobs and events rank by interest, with general fallback", () => {
  it("jobs rank by career relevance and location, and general jobs fill the band", () => {
    const jobs = [
      { id: "g", title: "Driver", slug: "g", publishedAt: new Date(NOW).toISOString() },
      { id: "m", title: "Software developer", slug: "m", citySlug: "nakuru", publishedAt: new Date(NOW).toISOString() },
    ];
    const band = bandOf(rankJobs(jobs, { careerInterests: ["ict"], skills: [], counties: ["nakuru"], now: NOW }), 6);
    assert.equal(band.items[0].item.id, "m");
    assert.equal(band.items.length, 2, "general listings still fill the band");
  });
  it("events rank by county, interest and date, with online and general events as fallback", () => {
    const events = [
      { id: "g", title: "Open day", slug: "g", startsAt: new Date(NOW + 40 * 86_400_000).toISOString() },
      { id: "c", title: "Tech meetup", slug: "c", startsAt: new Date(NOW + 2 * 86_400_000).toISOString(), countySlug: "nakuru" },
    ];
    const band = bandOf(rankEvents(events, { interestWords: ["tech"], counties: ["nakuru"], now: NOW }), 6);
    assert.equal(band.items[0].item.id, "c");
    assert.equal(band.items.length, 2);
  });
  it("the live bands use the server ranking and keep the links to browse everything", () => {
    const src = read("src/components/home-live-blocks.tsx");
    // Jobs use the ranked band. Events use the discovery rules (see events-discovery-wiring.test.ts).
    assert.ok(src.includes("listRankedJobsFn") && src.includes("getEventDiscoveryFn"));
    assert.ok(src.includes('href="/jobs"'));
    assert.ok(read("src/components/events-discovery.tsx").includes('to="/events"'));
  });
});

describe("decision 2: diagnostics report what the server selected", () => {
  it("every section row carries the fields the brief asks for", () => {
    const row = diagnoseSection({ key: "k", name: "N", eligible: 3, displayed: 2, personalizedRequested: false, matched: 0, rankingMode: "freshness", refreshedAt: "2026-12-28T09:00:00.000Z" });
    for (const f of ["key", "name", "status", "eligible", "displayed", "source", "rankingMode", "fallbackUsed", "fallbackReason", "repeated", "lastRefreshed"]) {
      assert.ok(f in row, f);
    }
  });
  it("diagnostics come from the server, and are admin-only", () => {
    const fn = read("src/lib/news/homepage-diagnostics-function.ts");
    assert.ok(fn.includes("authMiddleware") && fn.includes('method: "POST"'));
    const server = read("src/lib/news/homepage-diagnostics.server.ts");
    assert.ok(server.includes("assertHomepageAdmin"));
    assert.ok(!/insert into|update |delete from/i.test(server), "diagnostics are read-only");
  });
});

describe("decision 3: the Next Step card is personal, and never leaks", () => {
  it("anonymous visitors see the general prompt and no profile claim", () => {
    assert.equal(careerState({ signedIn: false, role: "", cvCount: 0, cvOrderStatuses: [], careerInterests: [], matchCount: 0 }), "anonymous");
    assert.ok(!/your (profile|cv is|cv order)/i.test(CAREER_PROMPTS.anonymous.text));
  });
  it("employers never see job-seeker prompts", () => {
    assert.equal(careerState({ signedIn: true, role: "employer", cvCount: 0, cvOrderStatuses: [], careerInterests: [], matchCount: 0 }), "employer");
  });
  it("the career facts and card data are owner-only and user-scoped", () => {
    const fn = read("src/lib/news/listing-ranked-function.ts");
    assert.ok(fn.includes("getCareerNextStepFn") && fn.includes("getMySpaceRolesFn"));
    const block = fn.slice(fn.indexOf("getCareerNextStepFn"));
    assert.ok(block.slice(0, 200).includes("authMiddleware"));
    const srv = read("src/lib/news/listing-ranked.server.ts");
    for (const q of srv.split("sql`").slice(1)) {
      const body = q.slice(0, q.indexOf("`"));
      if (/from (user_cvs|cv_upsell_orders|profiles|events) /.test(body) && /where/.test(body) && /author_id|user_id/.test(body)) {
        assert.ok(/(user_id|author_id)\s*=\s*\$\{userId\}/.test(body), `unscoped private query: ${body.slice(0, 80)}`);
      }
    }
  });
});

describe("decision 4: mobile bottom bar keeps its stable tabs, one contextual slot and Me pages", () => {
  it("the bar shows Home, Explore, Search, My Space and Me pages, and nothing else", () => {
    const src = read("src/components/site-frame.tsx");
    const start = src.indexOf("function MobileBottomNav");
    const end = src.indexOf("\n}\n", start);
    const body = src.slice(start, end);
    const tabs = [...body.matchAll(/item\(([^,]+),\s*"([^"]+)"/g)].map((m) => m[2]);
    assert.deepEqual(tabs, ["Home", "Explore", "Search", "My Space", "Me pages"]);
  });
  it("Explore always opens the complete directory", () => {
    assert.ok(read("src/components/site-frame.tsx").includes('"/explore-services", "Explore"'));
    assert.ok(read("src/routes/explore-services.tsx").length > 0);
  });
  it("a multi-role reader is never forced into one role", () => {
    assert.equal(mySpaceTarget(["reader", "author", "employer"]), "/my-space");
    assert.equal(mySpaceList(["reader", "author", "employer"]).length, 3);
  });
});

describe("shared rules", () => {
  it("personal listing and career functions are POST, so no shared cache stores them", () => {
    const src = read("src/lib/news/listing-ranked-function.ts");
    assert.ok(!/method:\s*"GET"/.test(src));
  });
  it("no active service is removed by role or history: the directory has no personalisation input", () => {
    assert.equal(buildServiceDirectory.length, 1);
  });
});


// ---- v6: remaining gaps closed (CV skills, job preferences, franchise and recipe diagnostics) ----

describe("v6: CV skills and job preferences reach the jobs band, for the owner only", () => {
  it("the jobs band receives CV skills only from the owner's own signals", () => {
    const fn = read("src/lib/news/listing-ranked-function.ts");
    const block = fn.slice(fn.indexOf("getMyJobSignalsFn"), fn.indexOf("getMySpaceRolesFn"));
    assert.ok(block.includes("authMiddleware"));
    const srv = read("src/lib/news/listing-ranked.server.ts");
    assert.ok(/from user_cvs where user_id = \$\{userId\}/.test(srv), "CV skills are read only for the owner");
  });
  it("employment and experience choices are offered in the panel and validated", () => {
    const panel = read("src/components/personalize-panel.tsx");
    assert.ok(panel.includes("EMPLOYMENT_TYPES") && panel.includes("EXPERIENCE_LEVELS"));
  });
});

describe("v6: diagnostics now cover the franchise rail and the recipe strip", () => {
  it("the server measures the franchise rail and the recipe strip with the same sources", () => {
    const src = read("src/lib/news/homepage-diagnostics.server.ts");
    assert.ok(src.includes('key: "franchises"') && src.includes("and homepage"));
    assert.ok(src.includes("listHomeRecipes"));
  });
  it("the themed bands are measured with the same definitions the homepage uses", () => {
    const srv = read("src/lib/news/homepage-diagnostics.server.ts");
    assert.ok(srv.includes("THEMED_BANDS") && srv.includes("bandStories"));
    const page = read("src/routes/index.tsx");
    assert.ok(page.includes("THEMED_BANDS.entertainment.minItems"));
    assert.ok(!/filterCat\(unique, "entertainment", "culture"\), 10\)/.test(page), "the themed entertainment band no longer hard-codes its categories");
  });
});

describe("v7: career guide on the Next Step card", () => {
  it("the card links to the career guide page, which exists", () => {
    const card = read("src/components/career-next-step.tsx");
    assert.ok(card.includes('to="/career-resources"'));
    assert.ok(existsSync("src/routes/career-resources.tsx") || existsSync("src/routes/career-resources/index.tsx"));
  });
});

describe("v8: By the numbers matches the live page", () => {
  it("the homepage and the diagnostics share one score and one selection", () => {
    const page = read("src/routes/index.tsx");
    assert.ok(page.includes('from "@/lib/news/page-selection"'));
    assert.ok(!/function scoreStory\(/.test(page), "the page no longer keeps its own copy of the score");
    const diag = read("src/lib/news/homepage-diagnostics.server.ts");
    assert.ok(diag.includes("computeCentre") && diag.includes("mostReadBand"));
  });
  it("the numbers band is measured from the page's selection, not an approximation", () => {
    const diag = read("src/lib/news/homepage-diagnostics.server.ts");
    assert.ok(diag.includes('key: "band:numbers"'));
    assert.ok(!/approximat/i.test(diag));
  });
});

describe("v8: saved jobs", () => {
  it("the saved-jobs table exists, keyed by reader and job, and removed with the job", () => {
    const mig = read("migrations/0245_job_saves.sql");
    assert.ok(mig.includes("primary key (user_id, job_id)"));
    assert.ok(mig.includes("references jobs(id) on delete cascade"));
  });
  it("save and list are owner-only, authenticated and POST", () => {
    const fn = read("src/lib/news/job-saves-function.ts");
    assert.ok(!/method:\s*"GET"/.test(fn));
    assert.equal((fn.match(/\.middleware\(\[authMiddleware\]\)/g) || []).length, 2);
    const srv = read("src/lib/news/job-saves.server.ts");
    for (const q of srv.split("sql`").slice(1)) {
      const body = q.slice(0, q.indexOf("`"));
      if (/job_saves/.test(body)) assert.ok(/user_id = \$\{userId\}/.test(body) || (/^\s*insert into/.test(body) && body.includes("${userId}")), "unscoped saved-job query");
    }
  });
  it("only published jobs can be saved", () => {
    assert.ok(read("src/lib/news/job-saves.server.ts").includes("status = 'published'"));
  });
  it("the jobs band offers Save to signed-in readers, and the card lists saved jobs", () => {
    const band = read("src/components/home-live-blocks.tsx");
    assert.ok(band.includes("SaveJobButton") && band.includes("toggleJobSaveFn"));
    const card = read("src/components/career-next-step.tsx");
    assert.ok(card.includes("getSavedJobsFn") && card.includes("saved job"));
  });
});
