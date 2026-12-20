import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rankRelatedServices, topicLinkText, authorLinkText } from "./internal-links.ts";

const all = [
  { slug: "cv-review", title: "CV review", category: "careers", featured: false },
  { slug: "interview-prep", title: "Interview prep", category: "careers", featured: true },
  { slug: "web-design", title: "Web design", category: "tech", featured: true },
  { slug: "legal-help", title: "Legal help", category: "legal", featured: false },
  { slug: "tax-help", title: "Tax help", category: "legal", featured: false },
];

describe("rankRelatedServices", () => {
  it("never returns the current service", () => {
    const r = rankRelatedServices(all, "cv-review", "careers");
    assert.ok(!r.some((s) => s.slug === "cv-review"));
  });
  it("puts the same category first, then featured", () => {
    const r = rankRelatedServices(all, "cv-review", "careers");
    assert.equal(r[0].slug, "interview-prep");
    assert.equal(r[1].slug, "web-design");
  });
  it("respects the limit and handles an empty catalogue", () => {
    assert.equal(rankRelatedServices(all, "x", "careers", 2).length, 2);
    assert.deepEqual(rankRelatedServices([], "x", "careers"), []);
  });
  it("does not treat a missing category as a match", () => {
    const r = rankRelatedServices(all, "x", "", 5);
    assert.equal(r.length, 5);
  });
});

describe("link text", () => {
  it("is descriptive and never generic", () => {
    assert.equal(topicLinkText("business"), "More business stories");
    assert.equal(topicLinkText(""), "More stories");
    assert.equal(authorLinkText("Ada Otieno", "ada"), "More from Ada Otieno");
    assert.equal(authorLinkText("", ""), "More from this author");
    for (const t of [topicLinkText("x"), authorLinkText("A", "a")]) {
      assert.ok(!/click here|read more/i.test(t));
    }
  });
});

import { tagSlug, parseListingUrl } from "./internal-links.ts";

describe("tagSlug", () => {
  it("normalises tags the same way the database trigger does", () => {
    assert.equal(tagSlug("Kenya"), "kenya");
    assert.equal(tagSlug("  County  Budgets!  "), "county-budgets");
    assert.equal(tagSlug("Nairobi & Mombasa"), "nairobi-mombasa");
    assert.equal(tagSlug("---"), "");
    assert.equal(tagSlug("a".repeat(60)).length, 40);
  });
  it("does not match a longer word, which the old text search did", () => {
    assert.notEqual(tagSlug("Kenyan"), tagSlug("Kenya"));
  });
});

describe("parseListingUrl", () => {
  it("reads event, job and business links, full URL or path", () => {
    assert.deepEqual(parseListingUrl("https://www.example.com/event/nairobi-expo-2026"), { type: "event", key: "nairobi-expo-2026" });
    assert.deepEqual(parseListingUrl("/jobs/data-analyst-nairobi?ref=x"), { type: "job", key: "data-analyst-nairobi" });
    assert.deepEqual(parseListingUrl("/companies/user_123/"), { type: "business", key: "user_123" });
  });
  it("rejects anything else", () => {
    assert.equal(parseListingUrl(""), null);
    assert.equal(parseListingUrl("https://example.com/story/some-story"), null);
    assert.equal(parseListingUrl("/event/../../etc"), null);
    assert.equal(parseListingUrl("javascript:alert(1)"), null);
  });
});
