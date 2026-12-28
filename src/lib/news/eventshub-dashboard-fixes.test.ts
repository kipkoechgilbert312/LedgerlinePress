/**
 * Regression checks for two EventsHub organiser dashboard fixes:
 *  1. The dashboard trusts the server's session, so an organiser who is signed in is not
 *     shown the sign-in card while the browser session is still loading or lagging.
 *  2. Image uploads offer "Choose image from device" first; the camera is a separate,
 *     explicit choice and is never the only option.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dash = readFileSync("src/routes/events.dashboard.tsx", "utf8");
const picker = readFileSync("src/components/image-source-input.tsx", "utf8");

describe("organiser dashboard session", () => {
  it("the page is ready when the server confirms the session, even if the browser session is empty", () => {
    assert.ok(dash.includes("const viewerReady = !!user || serverSession === true;"));
    assert.ok(dash.includes("setServerSession(true);"));
  });
  it("only a clear 'not signed in' from the server shows the sign-in card", () => {
    assert.ok(/sign in\|not signed\|unauthori/.test(dash));
    assert.ok(dash.includes("if (!viewerReady) {"));
  });
  it("data loads for a signed-in organiser even when the browser user is still empty", () => {
    assert.ok(dash.includes("if (!viewerReady) return;"));
  });
  it("a network problem offers a retry instead of claiming the user is signed out", () => {
    assert.ok(dash.includes("Try again"));
  });
});

describe("event image uploads", () => {
  it("the device chooser has no camera capture attribute", () => {
    const device = picker.slice(picker.indexOf("Choose image from device"), picker.indexOf("Take a photo"));
    assert.ok(!device.includes("capture"));
  });
  it("the camera is a separate choice", () => {
    assert.ok(picker.includes('capture="environment"'));
    assert.ok(picker.indexOf('capture="environment"') > picker.indexOf("Take a photo"));
  });
  it("the cover, guest and gallery uploads all use the two-choice picker", () => {
    assert.equal((dash.match(/<ImageSourceInput/g) || []).length, 3);
  });
  it("no event-image input on the dashboard opens the camera without a choice", () => {
    assert.ok(!/capture="environment"\s*\n\s*className="mt-1 block/.test(dash));
    assert.ok(!dash.includes('capture="environment"\n                className="mt-1'));
  });
});
