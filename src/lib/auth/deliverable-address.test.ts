import { test } from "node:test";
import assert from "node:assert";
import { deliverableAddress, toServiceAuthEmail } from "./service-identity.ts";
test("mail goes to the person's real address", () => {
  assert.equal(deliverableAddress(toServiceAuthEmail("advertiser", "Jane+ads@Shop.co.ke")), "jane+ads@shop.co.ke");
  assert.equal(deliverableAddress("a@b.com"), "a@b.com");
  assert.equal(deliverableAddress(toServiceAuthEmail("advertiser", "x".repeat(60) + "@example.com")), "");
});
