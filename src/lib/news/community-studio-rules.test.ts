import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  submissionAllowed, scheduleErrors, approvalStatus, copyrightOk, rejectionReasonOk, reasonLengthOk,
  canPin, canAppeal, canDecideAppeal, appealOutcomeStatus, statusAfterEdit, isEditable, periodChange, STUDIO_LIMITS,
} from "./community-studio-rules.ts";

const NOW = Date.parse("2026-12-14T10:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();

describe("submission limits", () => {
  it("allows a contributor under both limits", () => {
    assert.equal(submissionAllowed({ submittedLastHour: 1, submittedLastDay: 3, isStaff: false }).ok, true);
  });
  it("blocks at the hourly limit", () => {
    assert.equal(submissionAllowed({ submittedLastHour: STUDIO_LIMITS.perHour, submittedLastDay: 5, isStaff: false }).ok, false);
  });
  it("blocks at the daily limit", () => {
    assert.equal(submissionAllowed({ submittedLastHour: 0, submittedLastDay: STUDIO_LIMITS.perDay, isStaff: false }).ok, false);
  });
  it("never caps staff", () => {
    assert.equal(submissionAllowed({ submittedLastHour: 99, submittedLastDay: 99, isStaff: true }).ok, true);
  });
});

describe("scheduling", () => {
  it("requires a time", () => {
    assert.ok(scheduleErrors(null, NOW).length > 0);
  });
  it("rejects a time too soon", () => {
    assert.ok(scheduleErrors(iso(NOW + 60_000), NOW).length > 0);
  });
  it("rejects a time too far ahead", () => {
    assert.ok(scheduleErrors(iso(NOW + 91 * 86_400_000), NOW).length > 0);
  });
  it("accepts a time within the window", () => {
    assert.deepEqual(scheduleErrors(iso(NOW + 2 * 3_600_000), NOW), []);
  });
  it("an approved future post waits; a past or missing time goes live", () => {
    assert.equal(approvalStatus(iso(NOW + 3_600_000), NOW), "scheduled");
    assert.equal(approvalStatus(iso(NOW - 1000), NOW), "published");
    assert.equal(approvalStatus(null, NOW), "published");
  });
});

describe("copyright and reasons", () => {
  it("needs a declaration only when a photo is attached", () => {
    assert.equal(copyrightOk("", false), true);
    assert.equal(copyrightOk("https://x.test/a.jpg", false), false);
    assert.equal(copyrightOk("https://x.test/a.jpg", true), true);
  });
  it("checks rejection reason length", () => {
    assert.equal(rejectionReasonOk("too short"), false);
    assert.equal(rejectionReasonOk("The photo does not match the report."), true);
    assert.equal(reasonLengthOk("x".repeat(1001), 20, 1000), false);
  });
});

describe("pinning and appeals", () => {
  it("pins only the author's published update", () => {
    assert.equal(canPin({ status: "published", ownerId: "a", userId: "a" }), true);
    assert.equal(canPin({ status: "pending", ownerId: "a", userId: "a" }), false);
    assert.equal(canPin({ status: "published", ownerId: "a", userId: "b" }), false);
  });
  it("appeals only a rejection, once, by the author", () => {
    assert.equal(canAppeal({ status: "rejected", isAuthor: true, hasOpenAppeal: false }).ok, true);
    assert.equal(canAppeal({ status: "rejected", isAuthor: true, hasOpenAppeal: true }).ok, false);
    assert.equal(canAppeal({ status: "published", isAuthor: true, hasOpenAppeal: false }).ok, false);
    assert.equal(canAppeal({ status: "rejected", isAuthor: false, hasOpenAppeal: false }).ok, false);
  });
  it("the rejecting moderator cannot decide the appeal", () => {
    assert.equal(canDecideAppeal({ appealStatus: "open", reviewerId: "m1", deciderId: "m1" }).ok, false);
    assert.equal(canDecideAppeal({ appealStatus: "open", reviewerId: "m1", deciderId: "m2" }).ok, true);
    assert.equal(canDecideAppeal({ appealStatus: "upheld", reviewerId: "m1", deciderId: "m2" }).ok, false);
  });
  it("an overturned appeal returns to the queue, never straight to published", () => {
    assert.equal(appealOutcomeStatus("overturned"), "pending");
    assert.equal(appealOutcomeStatus("upheld"), "rejected");
  });
});

describe("editing and status", () => {
  it("any edit to a public or pending update returns it to review", () => {
    assert.equal(statusAfterEdit("published"), "pending");
    assert.equal(statusAfterEdit("rejected"), "pending");
    assert.equal(statusAfterEdit("draft"), "draft");
  });
  it("deleted updates cannot be edited", () => {
    assert.equal(isEditable("deleted"), false);
    assert.equal(isEditable("draft"), true);
  });
});

describe("period comparison", () => {
  it("reports percentage change", () => {
    assert.equal(periodChange(150, 100), 50);
    assert.equal(periodChange(50, 100), -50);
  });
  it("returns null when there is no earlier period", () => {
    assert.equal(periodChange(10, 0), null);
  });
});

import { normaliseBody, splitParagraphs, photosErrors, orderPhotos, isSafePhotoLink, MAX_PHOTOS } from "./community-studio-rules.ts";

describe("paragraphs", () => {
  it("keeps paragraph breaks and collapses spaces", () => {
    assert.equal(normaliseBody("One  line\n\n\n\nTwo\tpara"), "One line\n\nTwo para");
  });
  it("splits on blank lines", () => {
    assert.deepEqual(splitParagraphs("A\n\nB line\nstill B\n\n\nC"), ["A", "B line\nstill B", "C"]);
    assert.deepEqual(splitParagraphs(""), []);
  });
});

describe("photos", () => {
  const ok = { url: "/api/media/abc", placement: 1, copyrightDeclared: true };
  it("allows up to three photos", () => {
    assert.equal(photosErrors([ok, ok, ok], 3).length, 0);
    assert.ok(photosErrors([ok, ok, ok, ok], 3).length > 0);
    assert.equal(MAX_PHOTOS, 3);
  });
  it("needs a declaration for every photo", () => {
    assert.ok(photosErrors([{ ...ok, copyrightDeclared: false }], 3).length > 0);
  });
  it("places a photo only between real paragraphs", () => {
    assert.equal(photosErrors([{ ...ok, placement: 0 }], 2).length, 0);
    assert.equal(photosErrors([{ ...ok, placement: 2 }], 2).length, 0);
    assert.ok(photosErrors([{ ...ok, placement: 3 }], 2).length > 0);
  });
  it("accepts uploads and https, refuses protocol-relative links", () => {
    assert.equal(isSafePhotoLink("/api/media/x"), true);
    assert.equal(isSafePhotoLink("https://cdn.example/x.jpg"), true);
    assert.equal(isSafePhotoLink("//evil.example/x.jpg"), false);
    assert.equal(isSafePhotoLink("http://plain.example/x.jpg"), false);
  });
  it("orders by placement, keeping the order added within a placement", () => {
    const out = orderPhotos([
      { url: "c", placement: 2, copyrightDeclared: true },
      { url: "a", placement: 0, copyrightDeclared: true },
      { url: "b", placement: 0, copyrightDeclared: true },
    ]).map((p) => p.url);
    assert.deepEqual(out, ["a", "b", "c"]);
  });
});
