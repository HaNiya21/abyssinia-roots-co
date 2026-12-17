import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";
import {
  canAcceptPaymentEnvironment,
  TEST_PAYMENTS_DISABLED_MESSAGE,
} from "@/lib/order-rules";

const checkoutInputSchema = z.object({
  email: z.string().email(),
  shippingAddress: z.record(z.any()),
  billingAddress: z.record(z.any()).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().optional(),
        title: z.string().min(1).max(200),
        variantTitle: z.string().max(200).optional(),
        quantity: z.number().int().positive().max(50),
        price: z.number().nonnegative().max(100000),
        image: z.string().max(500).optional(),
      }),
    )
    .min(1)
    .max(50),
  notes: z.string().max(1000).optional(),
  returnUrl: z.string().url(),
  environment: z.enum(["sandbox", "live"]),
});

/** Resolves the authenticated Supabase user ID from the request bearer token, if present. */
async function resolveVerifiedUserId(): Promise<string | undefined> {
  const authHeader = getRequestHeader("authorization");
  if (!authHeader?.startsWith("Bearer ")) return undefined;
  const token = authHeader.slice(7).trim();
  if (!token) return undefined;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user?.id) return undefined;
  return data.user.id;
}
async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data[0]) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && !customer.metadata?.["userId"]) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email ? { email: options.email } : {}),
    ...(options.userId ? { metadata: { userId: options.userId } } : {}),
  });
  return created.id;
}

type OrderCheckoutResult =
  | { clientSecret: string; orderId: string; orderNumber: string }
  | { error: string };

export const createOrderCheckoutSession = createServerFn({ method: "POST" })
  .inputValidator((input) => checkoutInputSchema.parse(input))
  .handler(async ({ data }): Promise<OrderCheckoutResult> => {
    try {
      if (!canAcceptPaymentEnvironment(data.environment)) {
        return { error: TEST_PAYMENTS_DISABLED_MESSAGE };
      }

      const { assertPurchasable } = await import("@/lib/purchasing.server");
      await assertPurchasable(data.items);

      const verifiedUserId = await resolveVerifiedUserId();
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

      const productIds = [...new Set(data.items.map((i) => i.productId))];
      const variantIds = data.items
        .map((i) => i.variantId)
        .filter((v): v is string => typeof v === "string");

      const [{ data: products }, { data: variants }, { data: defaultSource }] = await Promise.all([
        supabaseAdmin
          .from("products")
          .select("id, title, price, status, fulfillment_source_id")
          .in("id", productIds),
        variantIds.length
          ? supabaseAdmin.from("product_variants").select("id, product_id, title, price").in("id", variantIds)
          : Promise.resolve({ data: [] as any[] }),
        supabaseAdmin
          .from("fulfillment_sources")
          .select("id")
          .eq("source_type", "inkthreadable")
          .maybeSingle(),
      ]);

      const productById = new Map((products ?? []).map((p: any) => [p.id, p]));
      const variantById = new Map((variants ?? []).map((v: any) => [v.id, v]));

      const lines = data.items.map((item) => {
        const product = productById.get(item.productId);
        if (!product || product.status !== "active") {
          throw new Error(`"${item.title}" is no longer available`);
        }
        const variant = item.variantId ? variantById.get(item.variantId) : null;
        const price = Number(variant?.price ?? product.price ?? 0);
        if (price <= 0) {
          throw new Error(`"${product.title}" has an invalid price`);
        }
        return {
          product_id: product.id as string,
          variant_id: (variant?.id as string | undefined) ?? null,
          fulfillment_source_id: (product.fulfillment_source_id as string | undefined) ?? defaultSource?.id ?? null,
          title: product.title as string,
          variant_title: (variant?.title as string | undefined) ?? item.variantTitle ?? null,
          quantity: item.quantity,
          price,
          total: Number((price * item.quantity).toFixed(2)),
          image: item.image ?? null,
        };
      });

      const subtotal = Number(lines.reduce((sum, l) => sum + l.total, 0).toFixed(2));
      const total = subtotal;

      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `ORD-${datePart}-${randomPart}`;

      // Create pending order — Inkthreadable submission waits until payment succeeds
      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .insert({
          order_number: orderNumber,
          profile_id: verifiedUserId ?? null,
          email: data.email,
          shipping_address: data.shippingAddress,
          billing_address: data.billingAddress ?? data.shippingAddress,
          subtotal,
          shipping_cost: 0,
          tax_amount: 0,
          total,
          status: "pending",
          payment_status: "pending",
          payment_environment: data.environment,
          notes: data.notes ?? null,
        } as never)
        .select("id")
        .single();

      if (orderError || !order) {
        throw new Error(orderError?.message ?? "Could not create order");
      }

      const orderId = (order as { id: string }).id;

      const { error: itemsError } = await supabaseAdmin
        .from("order_items")
        .insert(lines.map((l) => ({ ...l, order_id: orderId })) as never);
      if (itemsError) throw new Error(itemsError.message);

      const stripe = createStripeClient(data.environment);
      const customerId = await resolveOrCreateCustomer(stripe, {
        email: data.email,
        ...(verifiedUserId ? { userId: verifiedUserId } : {}),
      });

      const description =
        lines.length === 1 && lines[0]
          ? `${lines[0].title}${lines[0].variant_title ? ` (${lines[0].variant_title})` : ""}`
          : `Abyssinia Roots & Co. Order ${orderNumber} (${lines.length} items)`;

      const session = await stripe.checkout.sessions.create({
        line_items: lines.map((line) => ({
          price_data: {
            currency: "usd",
            product_data: {
              name: line.variant_title ? `${line.title} — ${line.variant_title}` : line.title,
            },
            unit_amount: Math.round(line.price * 100),
          },
          quantity: line.quantity,
        })),
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        payment_intent_data: { description },
        metadata: {
          orderId,
          orderNumber,
          ...(verifiedUserId ? { userId: verifiedUserId } : {}),
        },
      });

      if (!session.client_secret) {
        throw new Error("Payment session did not return a client secret");
      }

      await supabaseAdmin
        .from("orders")
        .update({ metadata: { stripe_session_id: session.id } } as never)
        .eq("id", orderId);

      return { clientSecret: session.client_secret, orderId, orderNumber };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

type ConfirmReturnResult =
  | {
      paid: boolean;
      paymentStatus: string;
      orderId?: string;
      orderNumber?: string;
      email?: string;
      submitted?: boolean;
      simulated?: boolean;
      isOwner?: boolean;
    }
  | { error: string };

export const confirmCheckoutReturn = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        sessionId: z.string().min(5),
        environment: z.enum(["sandbox", "live"]),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<ConfirmReturnResult> => {
    try {
      if (!canAcceptPaymentEnvironment(data.environment)) {
        return { error: TEST_PAYMENTS_DISABLED_MESSAGE };
      }

      const verifiedUserId = await resolveVerifiedUserId();
      const stripe = createStripeClient(data.environment as StripeEnv);
      const session = await stripe.checkout.sessions.retrieve(data.sessionId);
      const orderId = session.metadata?.["orderId"];
      const orderNumber = session.metadata?.["orderNumber"];
      const sessionUserId = session.metadata?.["userId"];
      const isOwner = Boolean(verifiedUserId && sessionUserId && verifiedUserId === sessionUserId);

      if (session.payment_status === "paid" || session.payment_status === "no_payment_required") {
        if (orderId) {
          const { markOrderPaidAndFulfill } = await import("@/lib/order-fulfillment.server");
          const fulfilled = await markOrderPaidAndFulfill(orderId, session.id);
          return {
            paid: true,
            paymentStatus: session.payment_status,
            orderId,
            orderNumber: fulfilled.orderNumber,
            email: fulfilled.email,
            submitted: fulfilled.submitted,
            ...(fulfilled.simulated ? { simulated: true } : {}),
            isOwner,
          };
        }
        return {
          paid: true,
          paymentStatus: session.payment_status,
          ...(orderNumber ? { orderNumber } : {}),
          isOwner,
        };
      }

      return {
        paid: false,
        paymentStatus: session.payment_status ?? "unpaid",
        ...(orderId ? { orderId } : {}),
        ...(orderNumber ? { orderNumber } : {}),
      };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });