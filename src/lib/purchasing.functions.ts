import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const checkPurchase = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ productId: z.string().uuid(), variantId: z.string().uuid().optional() }).parse(input))
  .handler(async ({ data }) => {
    const { assertPurchasable } = await import("./purchasing.server");
    await assertPurchasable([data]);
    return { allowed: true };
  });