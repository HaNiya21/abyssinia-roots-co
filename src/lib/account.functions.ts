import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, first_name, last_name, phone, accepts_marketing")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        firstName: z.string().max(100),
        lastName: z.string().max(100),
        phone: z.string().max(40).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: updated, error } = await supabase
      .from("profiles")
      .update({
        first_name: data.firstName.trim() || null,
        last_name: data.lastName.trim() || null,
        phone: data.phone?.trim() || null,
      })
      .eq("id", userId)
      .select("id, email, first_name, last_name, phone")
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });

export const getMyAddresses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("profile_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createMyAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        firstName: z.string().min(1).max(100),
        lastName: z.string().min(1).max(100),
        address1: z.string().min(1).max(200),
        address2: z.string().max(200).optional(),
        city: z.string().min(1).max(100),
        province: z.string().max(100).optional(),
        postalCode: z.string().min(1).max(40),
        country: z.string().min(1).max(100),
        phone: z.string().max(40).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: created, error } = await supabase
      .from("addresses")
      .insert({
        profile_id: userId,
        first_name: data.firstName.trim(),
        last_name: data.lastName.trim(),
        address1: data.address1.trim(),
        address2: data.address2?.trim() || null,
        city: data.city.trim(),
        province: data.province?.trim() || null,
        postal_code: data.postalCode.trim(),
        country: data.country.trim(),
        phone: data.phone?.trim() || null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return created;
  });

export const deleteMyAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ addressId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", data.addressId)
      .eq("profile_id", userId);
    if (error) throw new Error(error.message);
    return { deleted: true };
  });