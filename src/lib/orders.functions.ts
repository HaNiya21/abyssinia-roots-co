import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canCancelOrder } from "@/lib/order-rules";

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("profile_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getMyOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", data.orderId)
      .eq("profile_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found");
    return order;
  });

export const cancelMyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        orderId: z.string().uuid(),
        reason: z.string().max(300).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("id, order_number, status, payment_status, payment_environment, fulfillment_status, external_order_id, metadata")
      .eq("id", data.orderId)
      .eq("profile_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found");

    if (!canCancelOrder(order as any)) {
      throw new Error("This order is already in production and can no longer be cancelled.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let refundId: string | null = null;

    if (order.payment_status === "paid") {
      const meta = (order.metadata && typeof order.metadata === "object" ? order.metadata : {}) as Record<string, unknown>;
      const stripeSessionId = typeof meta["stripe_session_id"] === "string" ? meta["stripe_session_id"] : null;
      if (stripeSessionId) {
        const { createStripeClient } = await import("@/lib/stripe.server");
        const env = (order as any).payment_environment === "sandbox" ? "sandbox" : "live";
        const stripe = createStripeClient(env);
        const session = await stripe.checkout.sessions.retrieve(stripeSessionId);
        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null;
        if (paymentIntentId) {
          const refund = await stripe.refunds.create({ payment_intent: paymentIntentId });
          refundId = refund.id;
        }
      }
    }

    const now = new Date().toISOString();
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        status: refundId ? "refunded" : "cancelled",
        payment_status: refundId ? "refunded" : order.payment_status,
        fulfillment_status: "cancelled",
        cancelled_at: now,
        cancellation_reason: data.reason?.trim() || "Cancelled by customer before production",
        ...(refundId ? { refunded_at: now, stripe_refund_id: refundId } : {}),
      } as never)
      .eq("id", order.id);

    if (updateError) throw new Error(updateError.message);
    return { cancelled: true, refunded: Boolean(refundId), refundId };
  });
