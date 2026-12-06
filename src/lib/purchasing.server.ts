import { purchaseAllowed } from "./purchasing";

export function credentialsReady(): boolean {
  return Boolean(process.env["INKTHREADABLE_APP_ID"] && process.env["INKTHREADABLE_SECRET_KEY"]);
}

export async function assertPurchasable(items: { productId: string; variantId?: string | undefined }[]) {
  if (!credentialsReady()) throw new Error("Purchasing is temporarily unavailable. Please try again later.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: products, error } = await supabaseAdmin.from("products")
    .select("id, handle, status, product_variants(id, option2)")
    .in("id", [...new Set(items.map((item) => item.productId))]);
  if (error) throw new Error("Unable to check product availability. Please try again.");
  for (const item of items) {
    const product = products?.find((p) => p.id === item.productId);
    const variant = product?.product_variants.find((v) => v.id === item.variantId);
    if (!product || product.status !== "active" || (item.variantId && !variant) ||
      !purchaseAllowed(true, product.handle, variant?.option2)) {
      throw new Error("This product or color is not available to purchase. Please choose another color.");
    }
  }
}