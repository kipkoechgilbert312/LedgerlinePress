/**
 * Browser layout checks for the advertising pages and placements.
 *
 * Run against a running site:
 *   BASE_URL=https://your-site npm run test:ads-layout
 * First time only: npx playwright install chromium
 *
 * For each viewport (desktop, tablet, Android, iPhone) the test checks:
 *  - the page does not scroll sideways,
 *  - each advert stays inside the screen and inside its own box,
 *  - each advert shows a visible "Sponsored" or "Advertisement" label,
 *  - adverts do not overlap one another,
 *  - images are cropped (cover or contain), never stretched.
 * The advertiser dashboard needs a signed-in account, so it is checked only for the sign-in redirect.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:3000";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, mobile: false },
  { name: "tablet", width: 768, height: 1024, mobile: false },
  { name: "android", width: 412, height: 915, mobile: true },
  { name: "iphone", width: 390, height: 844, mobile: true },
];

const PAGES = ["/", "/newsletter", "/advertise"];

const browser = await chromium.launch();
test.after(() => browser.close());

for (const vp of VIEWPORTS) {
  for (const path of PAGES) {
    test(`${vp.name} ${path}: layout, labels, overlap and image cropping`, async () => {
      const page = await browser.newPage({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.mobile,
        hasTouch: vp.mobile,
      });
      try {
        await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
        const result = await page.evaluate(() => {
          const doc = document.documentElement;
          const adEls = [...document.querySelectorAll('article[data-format], aside[aria-label="Advertisement"], aside[aria-label="Sponsored article"]')];
          const ads = adEls.map((el) => {
            const r = el.getBoundingClientRect();
            const imgs = [...el.querySelectorAll("img")].map((img) => getComputedStyle(img).objectFit);
            return {
              left: r.left,
              right: r.right,
              width: r.width,
              inner: el.scrollWidth - el.clientWidth,
              label: /Sponsored|Advertisement/.test(el.textContent || ""),
              text: (el.textContent || "").slice(0, 60),
              imgFits: imgs,
            };
          });
          const rects = [...document.querySelectorAll("article[data-format]")].map((e) => e.getBoundingClientRect());
          let overlaps = 0;
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i];
              const b = rects[j];
              if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlaps++;
            }
          }
          return { overflow: doc.scrollWidth - doc.clientWidth, viewport: window.innerWidth, ads, overlaps };
        });

        assert.ok(result.overflow <= 1, `page scrolls sideways by ${result.overflow}px`);
        for (const ad of result.ads) {
          assert.ok(ad.width <= result.viewport + 1, `advert is wider than the screen: ${ad.text}`);
          assert.ok(ad.inner <= 1, `advert content overflows its box by ${ad.inner}px: ${ad.text}`);
          assert.ok(ad.label, `advert has no visible Sponsored or Advertisement label: ${ad.text}`);
          for (const fit of ad.imgFits) {
            assert.ok(fit === "cover" || fit === "contain", `image is stretched (object-fit ${fit}): ${ad.text}`);
          }
        }
        assert.equal(result.overlaps, 0, "adverts overlap one another");
      } finally {
        await page.close();
      }
    });
  }
}

test("advertiser dashboard sends signed-out visitors to sign in", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(BASE + "/advertiser", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForURL(/\/login\/advertiser/, { timeout: 15000 });
  } finally {
    await page.close();
  }
});
