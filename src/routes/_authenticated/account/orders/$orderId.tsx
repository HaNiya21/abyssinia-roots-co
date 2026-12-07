import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cancelMyOrder, getMyOrder } from "@/lib/orders.functions";
import { canCancelOrder, isFulfilledOrShipped } from "@/lib/order-rules";
import { FulfillmentBadge } from "@/components/FulfillmentBadge";

export const Route = createFileRoute("/_authenticated/account/orders/$orderId")({
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const queryClient = useQueryClient();
  const fetchOrder = useServerFn(getMyOrder);
  const cancelOrder = useServerFn(cancelMyOrder);
  const { data: order, isLoading, error } = useQuery({
    queryKey: ["my-order", orderId],
    queryFn: () => fetchOrder({ data: { orderId } }),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelOrder({ data: { orderId } }),
    onSuccess: (res) => {
      toast.success(
        res.refunded
          ? "Order cancelled and refund issued."
          : "Order cancelled before production.",
      );
      queryClient.invalidateQueries({ queryKey: ["my-order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not cancel order");
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Loading order…</p>;
  if (error) return <p className="text-destructive">{(error as Error).message}</p>;
  if (!order) return null;

  const o = order as any;
  const cancellable = canCancelOrder(o);

  return (
    <div className="space-y-6">
      <Link to="/account/orders" className="text-sm underline">
        Back to orders
      </Link>

      <div className="rounded-lg border border-border p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{o.order_number}</h2>
            <p className="text-sm text-muted-foreground">
              Placed {new Date(o.created_at).toLocaleString()}
            </p>
          </div>
          <FulfillmentBadge status={o.fulfillment_status} />
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {o.status === "cancelled" || o.status === "refunded"
            ? o.refunded_at
              ? "This order was cancelled and refunded."
              : "This order was cancelled."
            : isFulfilledOrShipped(o.fulfillment_status)
              ? "Your order has left our production partner — tracking is below."
              : o.fulfillment_status === "submitted" || o.fulfillment_status === "in_production"
                ? "Your order is with our embroidery and print partner. We'll email tracking as soon as it ships."
                : o.fulfillment_status === "sandbox_simulated"
                  ? "Test-mode order confirmed (not sent to real production)."
                  : "We're preparing your order for production."}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
          <p className="text-muted-foreground">
            Need to change your shipping address?{" "}
            <Link to="/contact" className="underline text-foreground">
              Contact us
            </Link>{" "}
            before production begins.
          </p>
          {cancellable ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              {cancelMutation.isPending ? "Cancelling…" : "Cancel & Refund Order"}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="rounded-lg border border-border p-6">
        <h3 className="font-semibold">Items</h3>
        <ul className="mt-4 space-y-3 text-sm">
          {(o.order_items ?? []).map((item: any) => (
            <li key={item.id} className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
              <span>
                {item.title}
                {item.variant_title ? ` — ${item.variant_title}` : ""} × {item.quantity}
              </span>
              <span className="text-muted-foreground">
                {item.tracking_number ? (
                  item.tracking_url ? (
                    <a className="underline" href={item.tracking_url} target="_blank" rel="noreferrer">
                      Track {item.tracking_number}
                    </a>
                  ) : (
                    `Tracking ${item.tracking_number}`
                  )
                ) : (
                  item.status
                )}
              </span>
              <span className="font-medium">${Number(item.total ?? 0).toFixed(2)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 space-y-1 border-t border-border pt-4 text-sm">
          <Row label="Subtotal" value={o.subtotal} />
          <Row label="Shipping" value={o.shipping_cost} />
          <Row label="Tax" value={o.tax_amount} />
          <div className="flex justify-between pt-2 text-base font-semibold">
            <span>Total</span>
            <span>${Number(o.total ?? 0).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number | string | null }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>${Number(value ?? 0).toFixed(2)}</span>
    </div>
  );
}
