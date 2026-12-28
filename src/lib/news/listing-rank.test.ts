import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bandOf, rankEvents, rankJobs, type EventListing, type JobListing } from "./listing-rank.ts";

const NOW = Date.parse("2026-12-28T09:00:00Z");
const day = (n: number) => new Date(NOW + n * 86_400_000).toISOString();
const job = (id: string, o: Partial<JobListing> = {}): JobListing => ({ id, title: "Role", slug: id, publishedAt: day(-1), ...o });
const ev = (id: string, o: Partial<EventListing> = {}): EventListing => ({ id, title: "Event", slug: id, startsAt: day(3), ...o });

describe("job ranking", () => {
  it("ranks a career-field match above a general job", () => {
    const r = rankJobs([job("gen", { title: "Driver" }), job("ict", { title: "Software developer" })], { careerInterests: ["ict"], skills: [], counties: [], now: NOW });
    assert.equal(r[0].item.id, "ict");
    assert.equal(r[0].matched, true);
    assert.match(r[0].reason || "", /career interest/);
  });
  it("ranks a job matching the reader's skills and location", () => {
    const r = rankJobs([job("a", { skills: ["excel"] }), job("b", { citySlug: "nakuru" })], { careerInterests: [], skills: ["Excel"], counties: ["nakuru"], now: NOW });
    assert.ok(r.every((x) => x.matched));
  });
  it("keeps general jobs as a fallback so the band is never empty", () => {
    const r = rankJobs([job("a", { title: "Driver" }), job("b", { title: "Cook" })], { careerInterests: ["ict"], skills: [], counties: [], now: NOW });
    const band = bandOf(r, 6);
    assert.equal(band.items.length, 2);
    assert.equal(band.matchedCount, 0);
    assert.equal(band.fallbackUsed, true, "no matches: general listings fill the band and are labelled as general");
    assert.ok(band.items.every((x) => !x.matched));
  });
  it("uses freshness and popularity as tie-breakers", () => {
    const r = rankJobs([job("old", { publishedAt: day(-25) }), job("new", { publishedAt: day(-1) })], { careerInterests: [], skills: [], counties: [], now: NOW });
    assert.equal(r[0].item.id, "new");
  });
});

describe("job signals in ranking", () => {
  it("ranks a job matching the reader's employment type", () => {
    const r = rankJobs([job("a", { title: "Cook", employmentType: "part_time" }), job("b", { title: "Cook", employmentType: "full_time" })], { careerInterests: [], skills: [], counties: [], employment: ["full_time"], now: NOW });
    assert.equal(r[0].item.id, "b");
    assert.match(r[0].reason || "", /employment type/);
  });
  it("reads the experience level from the job's requirements", () => {
    const r = rankJobs([job("a", { title: "Analyst", requirements: "Requires 5 years of experience" }), job("b", { title: "Analyst", requirements: "Graduates welcome" })], { careerInterests: [], skills: [], counties: [], experience: ["entry"], now: NOW });
    assert.equal(r[0].item.id, "b");
  });
  it("uses the CV skills in the ranking", () => {
    const r = rankJobs([job("a", { skills: ["excel"] }), job("b", { skills: ["welding"] })], { careerInterests: [], skills: ["excel"], counties: [], now: NOW });
    assert.equal(r[0].item.id, "a");
  });
});

describe("event ranking", () => {
  it("puts events in the reader's chosen county first", () => {
    const r = rankEvents([ev("far"), ev("here", { countySlug: "kisumu" })], { interestWords: [], counties: ["kisumu"], now: NOW });
    assert.equal(r[0].item.id, "here");
    assert.match(r[0].reason || "", /county/);
  });
  it("matches followed interests", () => {
    const r = rankEvents([ev("gen", { title: "Open day" }), ev("ict", { title: "Technology summit" })], { interestWords: ["technology"], counties: [], now: NOW });
    assert.equal(r[0].item.id, "ict");
    assert.equal(r[0].matched, true);
  });
  it("prefers events happening soon", () => {
    const r = rankEvents([ev("later", { startsAt: day(40) }), ev("soon", { startsAt: day(2) })], { interestWords: [], counties: [], now: NOW });
    assert.equal(r[0].item.id, "soon");
  });
  it("offers online events regardless of location", () => {
    const r = rankEvents([ev("far"), ev("online", { isOnline: true })], { interestWords: [], counties: ["mombasa"], now: NOW });
    assert.equal(r[0].item.id, "online");
  });
  it("never offers events that have already finished", () => {
    const r = rankEvents([ev("past", { startsAt: day(-10), endsAt: day(-9) }), ev("now")], { interestWords: [], counties: [], now: NOW });
    assert.deepEqual(r.map((x) => x.item.id), ["now"]);
  });
  it("keeps popular general events as a fallback", () => {
    const r = rankEvents([ev("a", { popularity: 0.1 }), ev("b", { popularity: 0.9, startsAt: day(20) })], { interestWords: [], counties: [], now: NOW });
    assert.equal(r.length, 2);
  });
});
