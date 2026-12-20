import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanText, pageMeta, profilePageSchema, serviceSchema, courseSchema, compactSchema, siteOrigin } from "./seo-engine.ts";

describe("cleanText", () => {
  it("strips markdown symbols and URLs", () => {
    assert.equal(cleanText("## Hello **world** see https://x.test/a now"), "Hello world see now");
  });
  it("keeps short text unchanged and cuts long text at a word boundary", () => {
    assert.equal(cleanText("short text"), "short text");
    const out = cleanText("word ".repeat(60), 40);
    assert.ok(out.length <= 40 && !out.endsWith(" "));
    assert.ok(!out.endsWith("wor"), "must not cut mid-word");
  });
});

describe("pageMeta", () => {
  it("builds an absolute canonical and matching social tags", () => {
    const r = pageMeta({ title: "CV review", description: "Get your CV reviewed.", path: "/services/cv-review/" });
    assert.deepEqual(r.links, [{ rel: "canonical", href: `${siteOrigin()}/services/cv-review` }]);
    assert.ok(r.meta.some((m) => m.property === "og:title" && m.content === "CV review"));
    assert.ok(r.meta.some((m) => m.name === "description" && m.content === "Get your CV reviewed."));
    assert.ok(r.meta.some((m) => m.name === "robots" && m.content.startsWith("index")));
  });
  it("marks noindex pages without a canonical link", () => {
    const r = pageMeta({ title: "Search", description: "", path: "/search", noindex: true });
    assert.deepEqual(r.links, []);
    assert.ok(r.meta.some((m) => m.name === "robots" && m.content === "noindex,follow"));
  });
  it("omits description tags when no real description exists", () => {
    const r = pageMeta({ title: "T", description: "", path: "/x" });
    assert.ok(!r.meta.some((m) => m.name === "description"));
  });
  it("only uses https images and switches to the large card when one exists", () => {
    const http = pageMeta({ title: "T", description: "d", path: "/x", image: "http://insecure/a.jpg" });
    assert.ok(!http.meta.some((m) => m.property === "og:image"));
    const ok = pageMeta({ title: "T", description: "d", path: "/x", image: "https://cdn.test/a.jpg" });
    assert.ok(ok.meta.some((m) => m.name === "twitter:card" && m.content === "summary_large_image"));
  });
  it("emits JSON-LD scripts with the schema context", () => {
    const r = pageMeta({ title: "T", description: "d", path: "/x", jsonLd: [{ "@type": "Service", name: "CV" }] });
    assert.equal(r.scripts.length, 1);
    const body = JSON.parse(r.scripts[0].children);
    assert.equal(body["@context"], "https://schema.org");
    assert.equal(body["@type"], "Service");
  });
});

describe("structured data builders", () => {
  it("creates nothing without the required fields", () => {
    assert.equal(profilePageSchema({ url: "u", name: "" }), null);
    assert.equal(serviceSchema({ url: "u", name: "" }), null);
    assert.equal(courseSchema({ url: "u", name: "C", providerName: "" }), null);
    assert.deepEqual(compactSchema(null, undefined), []);
  });
  it("uses real provider and person fields only", () => {
    const s: any = serviceSchema({ url: "u", name: "CV review", providerName: "Acme", description: "**Fast** review" });
    assert.equal(s.provider.name, "Acme");
    assert.equal(s.description, "Fast review");
    assert.equal(s.aggregateRating, undefined, "no invented ratings");
    const p: any = profilePageSchema({ url: "u", name: "Ada", image: "http://no" });
    assert.equal(p.mainEntity.image, undefined, "non-https images are dropped");
  });
});
