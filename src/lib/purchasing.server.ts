import { purchaseAllowed } from "./purchasing";

export function credentialsReady(): boolean {
  return Boolean(process.env["INKTHREADABLE_APP_ID"] && process.env["INKTHREADABLE_SECRET_KEY"]);
}

export async function assertPurchasable(items: { productId: string; variantId?: string | undefined }[]) {
  if (!credentialsReady()) throw new Error("Purchasing is temporarily unavailable. Please try again later.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: products, error } = await supabaseAdmin.from("products")
    .select("id, handle, status, design_urls, product_variants(id, option2, supplier_product_code, design_urls)")
    .in("id", [...new Set(items.map((item) => item.productId))]);
  if (error) throw new Error("Unable to check product availability. Please try again.");
  for (const item of items) {
    const product = products?.find((p) => p.id === item.productId);
    const variant = product?.product_variants.find((v) => v.id === item.variantId);
    const artwork = variant?.design_urls ?? product?.design_urls;
    const hasArtwork = artwork && typeof artwork === "object" && !Array.isArray(artwork) &&
      Object.values(artwork).some((url) => typeof url === "string" && url.trim().length > 0);
    if (!product || product.status !== "active" || !variant || !hasArtwork ||
      !purchaseAllowed(true, product.handle, variant.option2, variant.supplier_product_code)) {
      throw new Error("This product or color is not available to purchase. Please choose another color.");
    }
  }
}