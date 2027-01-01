import assert from "node:assert/strict";
import test from "node:test";

import { formatListingPrice } from "../src/lib/listing-price.mjs";

test("listing prices preserve cents for numeric and decimal string values", () => {
  assert.equal(formatListingPrice(8.5, "en"), "$8.50");
  assert.equal(formatListingPrice("39.95", "en"), "$39.95");
  assert.equal(formatListingPrice("0.01", "en"), "$0.01");
  assert.equal(formatListingPrice(1_000_000, "en"), "$1,000,000.00");
});

test("French Canadian listings keep the same amount with local currency placement", () => {
  assert.equal(formatListingPrice(8.5, "fr"), "8,50\u00a0$");
  assert.equal(formatListingPrice("39.95", "fr"), "39,95\u00a0$");
});

test("free listings remain distinct from missing draft prices", () => {
  assert.equal(formatListingPrice(0, "en"), "$0.00");
  assert.equal(formatListingPrice("0", "fr"), "0,00\u00a0$");
  for (const price of [null, undefined, "", " ", "unknown", NaN, Infinity]) {
    assert.equal(formatListingPrice(price, "en"), "—");
  }
});
