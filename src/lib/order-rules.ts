const NON_CANCELLABLE_ORDER_STATUSES = new Set(["cancelled", "refunded", "shipped", "delivered"]);
const NON_CANCELLABLE_FULFILLMENT_STATUSES = new Set([
  "submitted",
  "in_production",
  "fulfilled",
  "shipped",
  "delivered",
  "cancelled",
]);

/** Customers can cancel and receive a refund only before production begins. */
export function canCancelOrder(order: {
  status?: string | null;
  fulfillment_status?: string | null;
  external_order_id?: string | null;
}): boolean {
  if (order.external_order_id) return false;
  if (order.status && NON_CANCELLABLE_ORDER_STATUSES.has(order.status)) return false;
  if (order.fulfillment_status && NON_CANCELLABLE_FULFILLMENT_STATUSES.has(order.fulfillment_status)) {
    return false;
  }
  return true;
}

/** Treats both supplier "fulfilled" and "shipped"/"delivered" as completed fulfilment. */
export function isFulfilledOrShipped(fulfillmentStatus: string | null | undefined): boolean {
  return (
    fulfillmentStatus === "shipped" ||
    fulfillmentStatus === "delivered" ||
    fulfillmentStatus === "fulfilled"
  );
}

/** Only paid live orders may be submitted to real Inkthreadable production. */
export function shouldSubmitToRealSupplier(
  paymentEnvironment: string | null | undefined,
  paymentStatus: string | null | undefined,
): boolean {
  return paymentEnvironment === "live" && paymentStatus === "paid";
}