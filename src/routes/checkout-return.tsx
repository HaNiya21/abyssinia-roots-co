import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { getStripeEnvironment } from "@/lib/stripe";
import { confirmCheckoutReturn } from "@/utils/payments.functions";

export const Route = createFileRoute("/checkout-return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    ...(typeof search["session_id"] === "string" ? { session_id: search["session_id"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Order Confirmation | Abyssinia Roots & Co." },
      { name: "description", content: "Payment confirmation and order status for Abyssinia Roots & Co." },
      { property: "og:title", content: "Order Confirmation | Abyssinia Roots & Co." },
      { property: "og:description", content: "Payment confirmation and order status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutReturnPage,
});

function CheckoutReturnPage() {
  const { session_id: sessionId } = Route.useSearch();
  const { clearCart } = useCart();
  const confirmReturn = useServerFn(confirmCheckoutReturn);
  const [status, setStatus] = useState<"loading" | "paid" | "unpaid" | "error">("loading");
  const [orderInfo, setOrderInfo] = useState<{
    orderId?: string;
    orderNumber?: string;
    email?: string;
    submitted?: boolean;
    simulated?: boolean;
    isOwner?: boolean;
  }>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setErrorMsg("No payment session was found.");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const result = await confirmReturn({
          data: { sessionId, environment: getStripeEnvironment() },
        });
        if (cancelled) return;
        if ("error" in result) {
          setStatus("error");
          setErrorMsg(result.error);
          return;
        }
        setOrderInfo({
          ...(result.orderId ? { orderId: result.orderId } : {}),
          ...(result.orderNumber ? { orderNumber: result.orderNumber } : {}),
          ...(result.email ? { email: result.email } : {}),
          ...(typeof result.submitted === "boolean" ? { submitted: result.submitted } : {}),
          ...(result.simulated ? { simulated: true } : {}),
          ...(typeof result.isOwner === "boolean" ? { isOwner: result.isOwner } : {}),
        });
        if (result.paid) {
          const clearedKey = `cart-cleared:${sessionId}`;
          if (!sessionStorage.getItem(clearedKey)) {
            clearCart();
            sessionStorage.setItem(clearedKey, "1");
          }
          setStatus("paid");
        } else {
          setStatus("unpaid");
        }
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setErrorMsg(err instanceof Error ? err.message : "Could not verify payment.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6">
      {status === "loading" && (
        <div className="space-y-3">
          <h1 className="font-serif text-3xl font-semibold">Confirming your payment…</h1>
          <p className="text-muted-foreground">Please wait while we verify your payment and send your order to production.</p>
        </div>
      )}

      {status === "paid" && (
        <div className="space-y-6 rounded-lg border border-border p-8">
          <h1 className="font-serif text-3xl font-semibold">Thank you for your order</h1>
          {orderInfo.orderNumber && (
            <p className="text-sm text-muted-foreground">
              Order number: <span className="font-semibold text-foreground">{orderInfo.orderNumber}</span>
            </p>
          )}
          <p className="text-muted-foreground">
            {orderInfo.simulated
              ? "Your test-mode payment is confirmed. Test orders are not sent to real production."
              : orderInfo.submitted
                ? "Your payment is confirmed and your order has been sent to production."
                : "Your payment is confirmed — we're finalising your production details."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {orderInfo.isOwner && orderInfo.orderId ? (
              <Button asChild>
                <Link to="/account/orders/$orderId" params={{ orderId: orderInfo.orderId }}>
                  View order details
                </Link>
              </Button>
            ) : orderInfo.orderNumber && orderInfo.email ? (
              <Button asChild>
                <Link to="/order-status" search={{ order: orderInfo.orderNumber, email: orderInfo.email }}>
                  Track your order
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link to="/shop">Continue shopping</Link>
            </Button>
          </div>
        </div>
      )}

      {status === "unpaid" && (
        <div className="space-y-4 rounded-lg border border-border p-8">
          <h1 className="font-serif text-3xl font-semibold">Payment not completed</h1>
          <p className="text-muted-foreground">
            Your payment has not been completed yet, so your order was not sent to production.
          </p>
          <Button asChild>
            <Link to="/checkout">Return to checkout</Link>
          </Button>
        </div>
      )}

      {status === "error" && (
        <div className="space-y-4 rounded-lg border border-border p-8">
          <h1 className="font-serif text-3xl font-semibold">We couldn&apos;t confirm your payment</h1>
          <p className="text-muted-foreground">{errorMsg ?? "Something went wrong."}</p>
          <Button asChild>
            <Link to="/checkout">Return to checkout</Link>
          </Button>
        </div>
      )}
    </div>
  );
}