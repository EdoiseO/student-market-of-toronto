import assert from "node:assert/strict";
import test from "node:test";

import { buildMapPreviewUrl, buildMapProviderUrls } from "../src/lib/map-links.js";

function checkDestination(label, expected) {
  const preview = new URL(buildMapPreviewUrl(label));
  const links = buildMapProviderUrls(label);
  assert.equal(preview.searchParams.get("output"), "embed");
  assert.equal(preview.searchParams.get("q"), expected);
  assert.equal(new URL(links.google).searchParams.get("destination"), expected);
  assert.equal(new URL(links.apple).searchParams.get("daddr"), expected);
}

test("OCAD main campus uses the same address for the pin and both directions apps", () => {
  const address = "OCAD University, 100 McCaul St, Toronto, ON M5T 1W1, Canada";
  checkDestination("OCAD University - Main Campus", address);
  checkDestination("  OCAD University  ", address);
});

test("other locations stay distinct and special characters stay in the query", () => {
  for (const label of ["OCAD University - Waterfront Campus", "Seneca Polytechnic - Seneca@York", "College & Spadina #2"]) {
    checkDestination(label, label);
  }
  checkDestination("  ", "Toronto, Ontario, Canada");
});
