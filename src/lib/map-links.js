const DEFAULT_MAP_QUERY = "Toronto, Ontario, Canada";
const MAX_MAP_QUERY_CODE_POINTS = 512;

export const MAP_PROVIDERS = {
  apple: "apple",
  google: "google",
};

function normalizeMapQuery(value) {
  const normalizedValue = String(value ?? "").trim();

  if (!normalizedValue) {
    return DEFAULT_MAP_QUERY;
  }

  // The display label alone can resolve to downtown Toronto without a campus pin.
  if (/^OCAD University(?: - Main Campus)?$/i.test(normalizedValue)) {
    return "OCAD University, 100 McCaul St, Toronto, ON M5T 1W1, Canada";
  }

  return Array.from(normalizedValue).slice(0, MAX_MAP_QUERY_CODE_POINTS).join("");
}

export function buildMapPreviewUrl(query) {
  return `https://www.google.com/maps?q=${encodeURIComponent(normalizeMapQuery(query))}&z=15&output=embed`;
}

export function getPreferredMapProvider(userAgent) {
  const normalizedUserAgent = String(userAgent ?? "");

  return /(?:iPhone|iPad|iPod|Macintosh|Mac OS X)/i.test(normalizedUserAgent)
    ? MAP_PROVIDERS.apple
    : MAP_PROVIDERS.google;
}

export function buildMapProviderUrls(query) {
  const normalizedQuery = normalizeMapQuery(query);
  const appleMapsUrl = new URL("https://maps.apple.com/");
  const googleMapsUrl = new URL("https://www.google.com/maps/dir/");

  appleMapsUrl.searchParams.set("daddr", normalizedQuery);
  googleMapsUrl.searchParams.set("api", "1");
  googleMapsUrl.searchParams.set("destination", normalizedQuery);

  return {
    [MAP_PROVIDERS.apple]: appleMapsUrl.href,
    [MAP_PROVIDERS.google]: googleMapsUrl.href,
  };
}
