export function purchaseAllowed(credentialsReady: boolean, handle: string, color?: string | null): boolean {
  if (!credentialsReady) return false;
  return handle !== "addis-tricolor-tote" || ["Midnight Blue", "Natural Raw", "Heather Grey"].includes(color ?? "");
}