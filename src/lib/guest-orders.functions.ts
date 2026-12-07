import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Public order lookup — requires both the order number and the email used at
 * checkout, and returns only tracking-relevant fields.
 */
export const lookupOrder = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z.object({ orderNumber: z.string().min(4).max(40), email: z.string().email() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select(
        "order_number, email, created_at, status, payment_status, payment_environment, fulfillment_status, cancelled_at, refunded_at, subtotal, shipping_cost, tax_amount, total, order_items(title, variant_title, quantity, total, status, tracking_number, tracking_url)",
      )
      .eq("order_number", data.orderNumber.trim().toUpperCase())
      .maybeSingle();

    if (!order || String((order as any).email ?? "").trim().toLowerCase() !== data.email.trim().toLowerCase()) {
      throw new Error("We couldn't find an order with those details");
    }
    const { email: _ignored, ...safeOrder } = order as any;
    return safeOrder;
  });
