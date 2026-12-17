export const ORDERABLE_TOTE_COLORS = ["Stem Green", "Sky Blue", "White", "Caribbean Blue", "Natural Raw"];
export const SUPPLIER_TOTE_COLORS = ["Anthracite", "Aqua Blue", "Black", "Bottle Green", "Burgundy", "Caribbean Blue", "Cotton Pink", "Dusk", "French Navy", "Khaki", "Natural Raw", "Red", "Royal Blue", "Sky Blue", "Spectra Yellow", "Stem Green", "Teal Monstera", "White"];

export const CONFIRMED_TOTE_SKUS: Record<string, string> = {
  "Stem Green": "STAU773-STGR",
  "Sky Blue": "STAU773-SKY",
  White: "STAU773-WHI",
  "Caribbean Blue": "STAU773-CAR",
  "Natural Raw": "STAU773-NRW",
};

export const SUPPLIER_GD066_COLORS = [
  "Off White", "White", "Ash Grey", "Silver", "Black", "Brown Savana", "Cement", "Charcoal", "Cocoa",
  "Dark Heather", "Sand", "Stone Blue", "Light Pink", "Maroon", "Military Green", "Navy",
  "Paragon", "Dusty Rose", "Purple", "Tangerine", "Ringspun Sport Grey", "Royal", "Forest Green",
  "Sage", "Sky", "Heather Black", "Pink Lemonade", "Red", "Yellow Haze",
];

const GD066_SIZES = ["S", "M", "L", "XL"];

export const CONFIRMED_GD066_SKUS: Record<string, string[]> = {
  Silver: GD066_SIZES.map((size) => `GD066-ASGR-${size}`),
  White: GD066_SIZES.map((size) => `GD066-WHI-${size}`),
};

const CONFIRMED_GD066_CASSETTE_SKUS: Record<string, string[]> = {
  "Off White": GD066_SIZES.map((size) => `GD066-OFW-${size}`),
  White: CONFIRMED_GD066_SKUS["White"] ?? [],
};

export const GD066_SILVER_WHITE_HANDLES = [
  "jazz-monochrome-sweatshirt",
  "addis-monochrome-sweatshirt",
  "addis-tricolor-sweatshirt",
];

export const GD066_SWEATSHIRT_HANDLES = [
  ...GD066_SILVER_WHITE_HANDLES,
  "cassette-monochrome-sweatshirt",
  "cassette-retro-sweatshirt",
];

export function purchaseAllowed(credentialsReady: boolean, handle: string, color?: string | null, supplierCode?: string | null): boolean {
  if (!credentialsReady) return false;
  // Only exact owner-confirmed variant mappings can be ordered.
  if (GD066_SWEATSHIRT_HANDLES.includes(handle)) {
    const confirmedSkus = GD066_SILVER_WHITE_HANDLES.includes(handle)
      ? CONFIRMED_GD066_SKUS
      : CONFIRMED_GD066_CASSETTE_SKUS;
    return Boolean(color && supplierCode && confirmedSkus[color]?.includes(supplierCode));
  }
  if (handle === "jazz-monochrome-tote" && color !== "White") return false;
  return handle.endsWith("-tote") && Boolean(color && supplierCode && CONFIRMED_TOTE_SKUS[color] === supplierCode);
}