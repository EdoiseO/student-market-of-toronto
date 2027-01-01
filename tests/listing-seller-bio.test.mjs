import assert from "node:assert/strict";
import test from "node:test";

import { getListingSellerBio } from "../src/lib/listing-seller-bio.mjs";

const seller = { first_name: "Sam", last_name: "Chen", is_public: false };
const tagline = "User of the Student Market of Toronto";

test("listing summaries omit a mismatched name in a standalone stock bio", () => {
  const profile = Object.freeze({ ...seller, bio: "Alex Roy " + tagline });
  assert.equal(getListingSellerBio(profile), null);
  assert.equal(profile.bio, "Alex Roy " + tagline);
});

test("a matching name or missing identity does not suppress a visible bio", () => {
  const bio = "Sam Chen " + tagline;
  assert.equal(getListingSellerBio({ ...seller, first_name: "SAM", bio }), bio);
  assert.equal(getListingSellerBio({ bio }), bio);
});

test("free-form seller text stays intact, including other names and line breaks", () => {
  for (const bio of [
    "Pickup with Alex Roy by the library.",
    "Alex Roy " + tagline + "\nI sell electronics.",
    "Alex Roy " + tagline + ".",
    "I am a " + tagline,
    "Manuels et livres à vendre.",
  ]) {
    assert.equal(getListingSellerBio({ ...seller, bio }), bio);
  }
});

test("hidden, empty and absent seller bios stay off listing pages", () => {
  assert.equal(getListingSellerBio({ ...seller, bio: "Private", is_public: true }), null);
  assert.equal(getListingSellerBio({ ...seller, bio: "  " }), null);
  assert.equal(getListingSellerBio(null), null);
});
