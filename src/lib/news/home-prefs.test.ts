import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_HOME_PREFS, prefsFromRows, rowsFromPrefs, sanitizePrefs, type HomePrefs } from "./home-prefs.ts";

const full: HomePrefs = {
  topics: ["business", "sport"],
  franchises: ["the-life-nobody-sees"],
  pins: ["/jobs", "/recipes"],
  hidden: ["recipes"],
  feedBalance: "latest",
  hiddenStories: [],
  locations: ["nakuru", "kisumu"],
  interests: ["team:gor-mahia", "sector:finance"],
  mutedTopics: ["politics"],
  sectionOrder: ["live-jobs", "recipes", "for-you"],
  jobPrefs: [],
  moreLike: [],
  lessLike: [],
};

describe("prefs round trip", () => {
  it("stores and reads back every form-controlled preference", () => {
    assert.deepEqual(prefsFromRows(rowsFromPrefs(full)), full);
  });
  it("uses the default balance when no balance row exists", () => {
    assert.equal(prefsFromRows([]).feedBalance, "balanced");
  });
  it("ignores unknown follow types and unknown hidden sections", () => {
    const p = prefsFromRows([
      { follow_type: "author", follow_key: "someone" },
      { follow_type: "home_hide", follow_key: "breaking" },
      { follow_type: "home_hide", follow_key: "recipes" },
    ]);
    assert.deepEqual(p.hidden, ["recipes"]);
    assert.deepEqual(p.topics, []);
  });
  it("ignores an unknown feed balance value", () => {
    assert.equal(prefsFromRows([{ follow_type: "home_pref", follow_key: "feed_balance:everything" }]).feedBalance, "balanced");
  });
});

describe("section order", () => {
  it("reads order rows in position order, whatever order they arrive in", () => {
    const p = prefsFromRows([
      { follow_type: "home_order", follow_key: "02:recipes" },
      { follow_type: "home_order", follow_key: "00:live-jobs" },
      { follow_type: "home_order", follow_key: "01:for-you" },
    ]);
    assert.deepEqual(p.sectionOrder, ["live-jobs", "for-you", "recipes"]);
  });
  it("drops sections that cannot be reordered (the editorial lead is fixed)", () => {
    const p = prefsFromRows([{ follow_type: "home_order", follow_key: "00:breaking" }]);
    assert.deepEqual(p.sectionOrder, []);
  });
  it("writes positions contiguously", () => {
    const rows = rowsFromPrefs({ ...EMPTY_HOME_PREFS, sectionOrder: ["icymi", "recipes"] });
    assert.deepEqual(rows.filter((r) => r.follow_type === "home_order").map((r) => r.follow_key), ["00:icymi", "01:recipes"]);
  });
});

describe("interests and mutes", () => {
  it("keeps only catalogue interests", () => {
    const p = sanitizePrefs({ interests: ["team:gor-mahia", "team:made-up", "sector:finance"] });
    assert.deepEqual(p.interests, ["team:gor-mahia", "sector:finance"]);
  });
  it("a muted topic is never also a followed topic", () => {
    const p = sanitizePrefs({ topics: ["business", "politics"], mutedTopics: ["politics"] });
    assert.deepEqual(p.topics, ["business"]);
    assert.deepEqual(p.mutedTopics, ["politics"]);
  });
});

describe("feedback is never written by the form", () => {
  it("more/less like this and hidden stories are not in form rows", () => {
    const rows = rowsFromPrefs({ ...EMPTY_HOME_PREFS, hiddenStories: ["s1"], moreLike: ["sport"], lessLike: ["politics"] });
    assert.ok(!rows.some((r) => ["rec_hide", "rec_more", "rec_less"].includes(r.follow_type)));
  });
  it("sanitize ignores feedback sent by the browser", () => {
    const p = sanitizePrefs({ hiddenStories: ["x"], moreLike: ["sport"], lessLike: ["business"] });
    assert.deepEqual([p.hiddenStories, p.moreLike, p.lessLike], [[], [], []]);
  });
  it("reads more/less rows back and makes a topic that is both 'more' and 'less' count as more", () => {
    const p = prefsFromRows([
      { follow_type: "rec_more", follow_key: "sport" },
      { follow_type: "rec_less", follow_key: "sport" },
      { follow_type: "rec_less", follow_key: "politics" },
    ]);
    assert.deepEqual(p.moreLike, ["sport"]);
    assert.deepEqual(p.lessLike, ["politics"]);
  });
  it("reads hidden stories from rec_hide rows and rejects bad ids", () => {
    assert.deepEqual(prefsFromRows([{ follow_type: "rec_hide", follow_key: "story-123" }]).hiddenStories, ["story-123"]);
    assert.deepEqual(prefsFromRows([{ follow_type: "rec_hide", follow_key: "<bad>" }]).hiddenStories, []);
  });
});

describe("sanitizePrefs", () => {
  it("rejects non-object input and returns the defaults", () => {
    assert.deepEqual(sanitizePrefs(null), sanitizePrefs({}));
    assert.deepEqual(sanitizePrefs("hello"), sanitizePrefs({}));
  });
  it("drops keys that do not match the allowed pattern", () => {
    assert.deepEqual(sanitizePrefs({ topics: ["ok-topic", "<script>", "a b", 42] }).topics, ["ok-topic"]);
  });
  it("never lets a client hide a locked section", () => {
    assert.deepEqual(sanitizePrefs({ hidden: ["breaking", "sponsored", "recipes"] }).hidden, ["recipes"]);
  });
  it("only accepts pins that start with a slash", () => {
    assert.deepEqual(sanitizePrefs({ pins: ["/jobs", "jobs", "http://evil"] }).pins, ["/jobs"]);
  });
  it("caps the number of stored items", () => {
    const many = Array.from({ length: 200 }, (_, i) => `t${i}`);
    assert.equal(sanitizePrefs({ topics: many }).topics.length, 60);
  });
  it("replaces an invalid balance with the default", () => {
    assert.equal(sanitizePrefs({ feedBalance: "nonsense" }).feedBalance, "balanced");
  });
});

describe("admin section hiding", () => {
  it("accepts a reader hiding an admin section by its slug", () => {
    assert.deepEqual(sanitizePrefs({ hidden: ["ed:top-stories-today", "ed:<bad>"] }).hidden, ["ed:top-stories-today"]);
    assert.deepEqual(prefsFromRows([{ follow_type: "home_hide", follow_key: "ed:most-read-today" }]).hidden, ["ed:most-read-today"]);
  });
  it("still refuses to hide locked built-in sections", () => {
    assert.deepEqual(sanitizePrefs({ hidden: ["breaking", "sponsored"] }).hidden, []);
  });
});

describe("job preferences", () => {
  it("round-trips employment and experience choices", () => {
    const p = { ...EMPTY_HOME_PREFS, jobPrefs: ["employment:full_time", "experience:entry"] };
    assert.deepEqual(prefsFromRows(rowsFromPrefs(p)).jobPrefs, ["employment:full_time", "experience:entry"]);
  });
  it("drops unknown job preferences from the browser and from stored rows", () => {
    assert.deepEqual(sanitizePrefs({ jobPrefs: ["employment:forever", "experience:entry", "salary:high"] }).jobPrefs, ["experience:entry"]);
    assert.deepEqual(prefsFromRows([{ follow_type: "job_pref", follow_key: "experience:god" }]).jobPrefs, []);
  });
});
