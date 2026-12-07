export const ORDERABLE_TOTE_COLORS = ["Stem Green", "Sky Blue", "White", "Caribbean Blue", "Natural Raw"];
export const SUPPLIER_TOTE_COLORS = ["Anthracite", "Aqua Blue", "Black", "Bottle Green", "Burgundy", "Caribbean Blue", "Cotton Pink", "Dusk", "French Navy", "Khaki", "Natural Raw", "Red", "Royal Blue", "Sky Blue", "Spectra Yellow", "Stem Green", "Teal Monstera", "White"];

export const CONFIRMED_TOTE_SKUS: Record<string, string> = {
  "Stem Green": "STAU773-STGR",
  "Sky Blue": "STAU773-SKY",
  White: "STAU773-WHI",
  "Caribbean Blue": "STAU773-CAR",
  "Natural Raw": "STAU773-NRW",
};

export function purchaseAllowed(credentialsReady: boolean, handle: string, color?: string | null, supplierCode?: string | null): boolean {
  if (!credentialsReady) return false;
  // Only owner-confirmed mappings can be ordered; shirts and cups await confirmation.
  return handle.endsWith("-tote") && Boolean(color && supplierCode && CONFIRMED_TOTE_SKUS[color] === supplierCode);
}