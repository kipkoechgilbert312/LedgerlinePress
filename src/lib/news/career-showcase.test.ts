import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSections, availableSections, competitionRatio, companyRows, isGraduate, SECTIONS, MIN_ITEMS, topCompanies, companiesHiringNow } from "./career-showcase.ts";

const NOW = Date.parse("2026-06-15T12:00:00Z");
const base = (o: any) => ({
  id: "x", title: "Role", slug: "role", companyId: "c1", companyName: "Acme", companyLogo: "", verified: false,
  employmentType: "full_time", salaryMin: 0, salaryMax: 0, currency: "KES", isPremium: false, isUrgent: false, isBoosted: false,
  brandingFeatured: false, applicationCount: 0, views: 0, publishedAt: null, deadline: null, requirements: "", country: "KE", location: "",
  ...o,
});

describe("sections", () => {
  it("hides a section with fewer than the minimum items", () => {
    const jobs = [base({ id: "a", isUrgent: true })];
    const s = buildSections(jobs, NOW);
    assert.equal(availableSections(s, companyRows(jobs)).includes("urgent"), false);
  });
  it("Just Posted only includes jobs published in the last 48 hours", () => {
    const jobs = [
      base({ id: "a", publishedAt: "2026-06-15T06:00:00Z" }),
      base({ id: "b", publishedAt: "2026-06-10T06:00:00Z" }),
      base({ id: "c", publishedAt: "2026-06-14T20:00:00Z" }),
    ];
    assert.deepEqual(buildSections(jobs, NOW).just_posted.map((j) => j.id), ["a", "c"]);
  });
  it("Closing Soon only includes deadlines within seven days", () => {
    const jobs = [
      base({ id: "a", deadline: "2026-06-18" }),
      base({ id: "b", deadline: "2026-07-30" }),
      base({ id: "c", deadline: "2026-06-01" }),
    ];
    assert.deepEqual(buildSections(jobs, NOW).closing_soon.map((j) => j.id), ["a"]);
  });
  it("Global includes only jobs outside Kenya", () => {
    const jobs = [base({ id: "a", country: "UG" }), base({ id: "b", country: "KE" }), base({ id: "c", country: "" })];
    assert.deepEqual(buildSections(jobs, NOW).global.map((j) => j.id), ["a"]);
  });
  it("Editor's Picks follows the staff branding flag only", () => {
    const jobs = [base({ id: "a", brandingFeatured: true }), base({ id: "b", isPremium: true })];
    assert.deepEqual(buildSections(jobs, NOW).editors_picks.map((j) => j.id), ["a"]);
  });
  it("every label is defined", () => {
    assert.equal(Object.keys(SECTIONS).length, 14);
    assert.ok(Object.values(SECTIONS).every((v) => v.length > 0));
  });
});

describe("competition", () => {
  it("returns no ratio when views are too few to trust", () => {
    assert.equal(competitionRatio(base({ applicationCount: 9, views: 20 })), null);
  });
  it("returns applications per view when views are enough", () => {
    assert.equal(competitionRatio(base({ applicationCount: 30, views: 200 })), 0.15);
  });
});

describe("companies", () => {
  const jobs = [
    base({ id: "a", companyId: "c1", companyName: "Acme", applicationCount: 10 }),
    base({ id: "b", companyId: "c1", companyName: "Acme", applicationCount: 5 }),
    base({ id: "c", companyId: "c2", companyName: "Beta", applicationCount: 40 }),
    base({ id: "d", companyId: "", companyName: "Ghost", applicationCount: 99 }),
  ];
  it("counts active roles and applications per company, ignoring jobs without a company", () => {
    const rows = companyRows(jobs);
    assert.equal(rows.length, 2);
    assert.deepEqual(rows.find((r) => r.companyId === "c1"), { companyId: "c1", name: "Acme", logo: "", verified: false, openRoles: 2, applications: 15 });
  });
  it("Companies Hiring Now ranks by open roles, Top Hiring Companies by applications", () => {
    const rows = companyRows(jobs);
    assert.equal(companiesHiringNow(rows)[0].companyId, "c1");
    assert.equal(topCompanies(rows)[0].companyId, "c2");
  });
});

describe("graduate", () => {
  it("matches internships and graduate or entry-level wording", () => {
    assert.equal(isGraduate(base({ employmentType: "internship" })), true);
    assert.equal(isGraduate(base({ title: "Graduate Trainee" })), true);
    assert.equal(isGraduate(base({ title: "Senior Engineer" })), false);
  });
});
