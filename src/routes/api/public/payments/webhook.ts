import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";
import {
  markOrderPaidAndFulfill,
  markOrderPaymentFailed,
  markOrderRefunded,
} from "@/lib/order-fulfillment.server";
import { canAcceptPaymentEnvironment } from "@/lib/order-rules";

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  if (!canAcceptPaymentEnvironment(env)) {
    console.log("Ignoring test payment event because test payments are disabled:", event.type);
    return;
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;
      if (orderId && session.payment_status !== "unpaid") {
        await markOrderPaidAndFulfill(orderId, session.id);
      }
      break;
    }
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;
      if (orderId) {
        await markOrderPaidAndFulfill(orderId, session.id);
      }
      break;
    }
    case "checkout.session.async_payment_failed": {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;
      if (orderId) {
        await markOrderPaymentFailed(orderId);
      }
      break;
    }
    case "checkout.session.expired": {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;
      if (orderId) {
        await markOrderPaymentFailed(orderId);
      }
      break;
    }
    case "charge.refunded": {
      const charge = event.data.object;
      const orderId = charge?.metadata?.orderId;
      if (orderId) {
        await markOrderRefunded(orderId, charge.refunds?.data?.[0]?.id);
      }
      break;
    }
    default:
      console.log("Unhandled payment event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
          return new Response("Invalid or missing env query parameter", { status: 400 });
        }
        const env: StripeEnv = rawEnv;
        try {
          await handleWebhook(request, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});