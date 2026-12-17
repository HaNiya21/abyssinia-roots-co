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
  "Off White", "White", "Ash Grey", "Black", "Brown Savana", "Cement", "Charcoal", "Cocoa",
  "Dark Heather", "Sand", "Stone Blue", "Light Pink", "Maroon", "Military Green", "Navy",
  "Paragon", "Dusty Rose", "Purple", "Tangerine", "Ringspun Sport Grey", "Royal", "Forest Green",
  "Sage", "Sky", "Heather Black", "Pink Lemonade", "Red", "Yellow Haze",
];

export const CONFIRMED_GD066_SKUS: Record<string, string[]> = {
  "Off White": ["S", "M", "L", "XL"].map((size) => `GD066-OFW-${size}`),
  White: ["S", "M", "L", "XL"].map((size) => `GD066-WHI-${size}`),
};

// Every design printed on the GD066 crewneck shares the garment's owner-confirmed color and size codes.
export const GD066_SWEATSHIRT_HANDLES = [
  "jazz-monochrome-sweatshirt",
  "addis-monochrome-sweatshirt",
  "addis-tricolor-sweatshirt",
  "cassette-monochrome-sweatshirt",
  "cassette-retro-sweatshirt",
];

export function purchaseAllowed(credentialsReady: boolean, handle: string, color?: string | null, supplierCode?: string | null): boolean {
  if (!credentialsReady) return false;
  // Only exact owner-confirmed variant mappings can be ordered.
  if (GD066_SWEATSHIRT_HANDLES.includes(handle)) {
    return Boolean(color && supplierCode && CONFIRMED_GD066_SKUS[color]?.includes(supplierCode));
  }
  return handle.endsWith("-tote") && Boolean(color && supplierCode && CONFIRMED_TOTE_SKUS[color] === supplierCode);
}