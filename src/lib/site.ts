// ─────────────────────────────────────────────────────────────
//  GYM DETAILS: replace every value marked TODO before launch.
//  Prices are edited in Admin > Plans.
// ─────────────────────────────────────────────────────────────
export const site = {
  name: "GM GYM", // TODO confirm (read from the sign on the building)
  city: "[CITY]", // TODO
  address: "[ADDRESS]", // TODO
  /** International format, digits only after the +. Empty hides the phone and WhatsApp links. */
  phone: "", // TODO for example "+212600000000"
  whatsapp: "", // TODO usually the same number
  /** What to search on Google Maps, for example "GM Gym, 12 Rue X, Casablanca". Empty shows the photo only. */
  mapQuery: "", // TODO
  currency: "MAD",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};
