import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { submitOrderToInkthreadable } from "@/lib/inkthreadable-api.server";
import {
  canAcceptPaymentEnvironment,
  shouldSubmitToRealSupplier,
  TEST_PAYMENTS_DISABLED_MESSAGE,
} from "@/lib/order-rules";

export async function markOrderPaidAndFulfill(
  orderId: string,
  stripeSessionId?: string,
): Promise<{
  orderNumber: string;
  email: string;
  submitted: boolean;
  simulated?: boolean;
  reason?: string;
}> {
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select(
      "id, order_number, email, payment_status, payment_environment, external_order_id, fulfillment_status, metadata",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (error || !order) {
    throw new Error("Order not found");
  }
  if (!canAcceptPaymentEnvironment(order.payment_environment)) {
    throw new Error(TEST_PAYMENTS_DISABLED_MESSAGE);
  }

  const existingMeta =
    order.metadata && typeof order.metadata === "object" && !Array.isArray(order.metadata)
      ? (order.metadata as Record<string, unknown>)
      : {};

  if (order.payment_status !== "paid") {
    const { error: payError } = await supabaseAdmin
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
    if (payError) {
      throw new Error(`Could not record payment: ${payError.message}`);
    }
  }

  const paymentEnv = (order as any).payment_environment ?? "live";

  // Sandbox payments never trigger real production at Inkthreadable.
  if (!shouldSubmitToRealSupplier(paymentEnv, "paid")) {
    if (order.fulfillment_status === "unfulfilled") {
      await supabaseAdmin
        .from("orders")
        .update({ fulfillment_status: "sandbox_simulated" } as never)
        .eq("id", orderId);
    }
    return {
      orderNumber: order.order_number,
      email: order.email,
      submitted: false,
      simulated: true,
      reason: "Test-mode payment confirmed (not sent to real production)",
    };
  }

  // Already accepted by Inkthreadable
  if (order.external_order_id) {
    return { orderNumber: order.order_number, email: order.email, submitted: true };
  }

  // Atomic claim prevents concurrent return + webhook from double-submitting
  const claimToken = crypto.randomUUID();
  const { data: claimed } = await supabaseAdmin
    .from("orders")
    .update({ fulfillment_claim_token: claimToken } as never)
    .eq("id", orderId)
    .is("external_order_id", null)
    .is("fulfillment_claim_token", null)
    .in("fulfillment_status", ["unfulfilled", "submission_failed"])
    .select("id")
    .maybeSingle();

  if (!claimed) {
    return {
      orderNumber: order.order_number,
      email: order.email,
      submitted: order.fulfillment_status === "submitted" || order.fulfillment_status === "in_production",
    };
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
    await supabaseAdmin
      .from("orders")
      .update({ fulfillment_claim_token: null } as never)
      .eq("id", orderId)
      .eq("fulfillment_claim_token", claimToken);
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
    .eq("id", orderId)
    .neq("payment_status", "paid");
}

export async function markOrderRefunded(orderId: string, refundId?: string): Promise<void> {
  await supabaseAdmin
    .from("orders")
    .update({
      payment_status: "refunded",
      status: "refunded",
      refunded_at: new Date().toISOString(),
      ...(refundId ? { stripe_refund_id: refundId } : {}),
    } as never)
    .eq("id", orderId);
}