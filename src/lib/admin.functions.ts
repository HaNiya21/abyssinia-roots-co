import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isFulfilledOrShipped } from "@/lib/order-rules";

/** Throws unless the signed-in user has the admin role in public.user_roles. */
async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

/** Lightweight check so the UI can show/hide admin navigation. */
export const getIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!data };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [orders, products, customers] = await Promise.all([
      supabaseAdmin
        .from("orders")
        .select("id, order_number, email, total, status, payment_status, payment_environment, fulfillment_status, created_at")
        .order("created_at", { ascending: false }),
      supabaseAdmin.from("products").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
    ]);

    const rows = orders.data ?? [];
    const totalSales = rows
      .filter((o) => o.payment_status === "paid" && (o as any).payment_environment !== "sandbox")
      .reduce((sum, o) => sum + Number(o.total ?? 0), 0);

    return {
      totalSales,
      orderCount: rows.length,
      productCount: products.count ?? 0,
      customerCount: customers.count ?? 0,
      awaitingFulfillment: rows.filter(
        (o) =>
          o.payment_status === "paid" &&
          o.status !== "cancelled" &&
          o.status !== "refunded" &&
          !isFulfilledOrShipped(o.fulfillment_status),
      ).length,
      recentOrders: rows.slice(0, 8),
    };
  });

export const getAdminOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getAdminCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: profiles, error }, { data: orders }] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("id, email, first_name, last_name, phone, accepts_marketing, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabaseAdmin.from("orders").select("profile_id, total, payment_status"),
    ]);
    if (error) throw new Error(error.message);

    return (profiles ?? []).map((p) => {
      const own = (orders ?? []).filter((o) => o.profile_id === p.id);
      return {
        ...p,
        orderCount: own.length,
        lifetimeValue: own
          .filter((o) => o.payment_status === "paid")
          .reduce((sum, o) => sum + Number(o.total ?? 0), 0),
      };
    });
  });

export const getFulfillmentFeed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("inkthreadable_events")
      .select("id, event_type, external_order_id, order_number, processed, error, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

/** Re-sends an order to Inkthreadable (used when the first attempt failed). */
export const resubmitOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("id, payment_status, payment_environment, external_order_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order) throw new Error("Order not found");
    if ((order as any).external_order_id) {
      return { submitted: true, externalOrderId: (order as any).external_order_id as string };
    }
    if (order.payment_status !== "paid") {
      throw new Error("Only paid orders can be submitted to production");
    }
    if ((order as any).payment_environment === "sandbox") {
      throw new Error("Test-mode orders cannot be submitted to real production");
    }
    const { submitOrderToInkthreadable } = await import("@/lib/inkthreadable-api.server");
    return submitOrderToInkthreadable(data.orderId);
  });
