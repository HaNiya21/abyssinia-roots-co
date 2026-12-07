import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { submitOrderToInkthreadable } from "@/lib/inkthreadable-api.server";

export async function markOrderPaidAndFulfill(
  orderId: string,
  stripeSessionId?: string,
): Promise<{ orderNumber: string; email: string; submitted: boolean; reason?: string }> {
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("id, order_number, email, payment_status, external_order_id, fulfillment_submitted_at, metadata")
    .eq("id", orderId)
    .maybeSingle();

  if (error || !order) {
    throw new Error("Order not found");
  }

  const existingMeta =
    order.metadata && typeof order.metadata === "object" && !Array.isArray(order.metadata)
      ? (order.metadata as Record<string, unknown>)
      : {};

  if (order.payment_status !== "paid") {
    await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "paid",
        status: "confirmed",
        metadata: {
          ...existingMeta,
          ...(stripeSessionId ? { stripe_session_id: stripeSessionId } : {}),
          paid_at: new Date().toISOString(),
        },
      } as never)
      .eq("id", orderId);
  }

  // Idempotent: only submit to Inkthreadable if not already submitted
  if (order.external_order_id || order.fulfillment_submitted_at) {
    return { orderNumber: order.order_number, email: order.email, submitted: true };
  }

  try {
    const result = await submitOrderToInkthreadable(orderId);
    return {
      orderNumber: order.order_number,
      email: order.email,
      submitted: result.submitted,
      ...(result.submitted ? {} : { reason: result.reason }),
    };
  } catch (err) {
    return {
      orderNumber: order.order_number,
      email: order.email,
      submitted: false,
      reason: err instanceof Error ? err.message : "Fulfilment submission failed",
    };
  }
}

export async function markOrderPaymentFailed(orderId: string): Promise<void> {
  await supabaseAdmin
    .from("orders")
    .update({ payment_status: "failed" } as never)
    .eq("id", orderId);
}