const currency = { style: "currency", currency: "CAD" };
const english = new Intl.NumberFormat("en-CA", currency);
const french = new Intl.NumberFormat("fr-CA", currency);

export function formatListingPrice(price, language) {
  if (price == null || (typeof price === "string" && !price.trim())) return "—";

  const amount = Number(price);
  if (!Number.isFinite(amount)) return "—";

  return (language === "fr" ? french : english).format(amount);
}
