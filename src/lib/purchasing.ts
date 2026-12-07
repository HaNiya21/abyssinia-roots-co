export const ORDERABLE_TOTE_COLORS = ["Stem Green", "Sky Blue", "White", "Caribbean Blue", "Natural Raw"];
export const SUPPLIER_TOTE_COLORS = ["Anthracite", "Aqua Blue", "Black", "Bottle Green", "Burgundy", "Caribbean Blue", "Cotton Pink", "Dusk", "French Navy", "Khaki", "Natural Raw", "Red", "Royal Blue", "Sky Blue", "Spectra Yellow", "Stem Green", "Teal Monstera", "White"];

export function purchaseAllowed(credentialsReady: boolean, handle: string, color?: string | null): boolean {
  if (!credentialsReady) return false;
  return !handle.endsWith("-tote") || ORDERABLE_TOTE_COLORS.includes(color ?? "");
}