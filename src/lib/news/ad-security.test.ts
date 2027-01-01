/** Source-level guards: they catch a removed check, not a wrong one. */
import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";

const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");
const fns = (src: string) => src.split(/(?=export const \w+ = createServerFn)/).slice(1);

test("every advertising write requires sign-in", () => {
  for (const f of ["ad-advertiser", "ad-campaigns", "ad-delivery", "ad-packages", "ad-pay", "ad-refunds", "ad-invoices", "ad-networks", "my-support"])
    for (const block of fns(read(`./${f}.ts`)))
      if (block.includes('method: "POST"') && !block.startsWith("export const contextualAdForArticleFn")) /* that one is a public read */ assert(block.includes("authMiddleware"), `${f}: ${block.slice(0, 60)}`);
});

test("admin decisions check the role", () => {
  assert(/if \(!admin\) throw/.test(read("./ad-refunds.ts")));
  const campaigns = fns(read("./ad-campaigns.ts"));
  assert(campaigns.length >= 6 && campaigns.every((b) => b.includes("adminSql(")));
  const partner = fns(read("./ad-networks.ts")).find((b) => b.startsWith("export const saveAdPartnerFn"));
  assert(partner?.includes("requireAdminUser("));
});

test("the retired submission endpoint stays closed", () => {
  const block = fns(read("./house-ads-stk.server.ts")).find((b) => b.startsWith("export const submitHouseAdFn"));
  assert(block?.includes("Submit campaigns from the advertiser dashboard."));
  assert(!/insert into house_ads/.test(block!.split("export async")[0] ?? ""));
});
