// Some listing summaries carry a previous name in this exact one-line format.
// Never remove names from free-form text or modify the profile itself.
const namedTagline =
  /^(\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+) User of the Student Market of Toronto$/u;

export function getListingSellerBio(seller) {
  // Profile settings store "Hide bio on listing page" in is_public.
  if (seller?.is_public || !seller?.bio?.trim()) return null;

  const name = seller.bio.trim().match(namedTagline)?.[1];
  const first = seller.first_name?.trim();
  const last = seller.last_name?.trim();
  if (name && first && last && name.toLowerCase() !== [first, last].join(" ").toLowerCase()) {
    return null;
  }

  return seller.bio;
}
