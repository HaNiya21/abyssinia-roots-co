import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createMyAddress, deleteMyAddress, getMyAddresses } from "@/lib/account.functions";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  component: AddressesPage,
});

function AddressesPage() {
  const queryClient = useQueryClient();
  const fetchAddresses = useServerFn(getMyAddresses);
  const addAddress = useServerFn(createMyAddress);
  const removeAddress = useServerFn(deleteMyAddress);
  const [adding, setAdding] = useState(false);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["my-addresses"],
    queryFn: () => fetchAddresses(),
  });

  const createMutation = useMutation({
    mutationFn: (form: FormData) =>
      addAddress({
        data: {
          firstName: String(form.get("firstName") ?? ""),
          lastName: String(form.get("lastName") ?? ""),
          address1: String(form.get("address1") ?? ""),
          address2: String(form.get("address2") ?? "") || undefined,
          city: String(form.get("city") ?? ""),
          province: String(form.get("province") ?? "") || undefined,
          postalCode: String(form.get("postalCode") ?? ""),
          country: String(form.get("country") ?? ""),
          phone: String(form.get("phone") ?? "") || undefined,
        },
      }),
    onSuccess: () => {
      toast.success("Address saved");
      setAdding(false);
      queryClient.invalidateQueries({ queryKey: ["my-addresses"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save address"),
  });

  const deleteMutation = useMutation({
    mutationFn: (addressId: string) => removeAddress({ data: { addressId } }),
    onSuccess: () => {
      toast.success("Address removed");
      queryClient.invalidateQueries({ queryKey: ["my-addresses"] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not remove address"),
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    createMutation.mutate(new FormData(e.currentTarget));
  }

  return (
    <div className="space-y-6 rounded-lg border border-border p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Addresses</h2>
        <Button size="sm" variant={adding ? "outline" : "default"} onClick={() => setAdding((v) => !v)}>
          {adding ? "Cancel" : "Add Address"}
        </Button>
      </div>

      {adding ? (
        <form className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="grid gap-2"><Label htmlFor="addr-first">First name</Label><Input id="addr-first" name="firstName" required /></div>
          <div className="grid gap-2"><Label htmlFor="addr-last">Last name</Label><Input id="addr-last" name="lastName" required /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="addr-1">Address</Label><Input id="addr-1" name="address1" required /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="addr-2">Apartment, suite (optional)</Label><Input id="addr-2" name="address2" /></div>
          <div className="grid gap-2"><Label htmlFor="addr-city">City</Label><Input id="addr-city" name="city" required /></div>
          <div className="grid gap-2"><Label htmlFor="addr-prov">State / County</Label><Input id="addr-prov" name="province" /></div>
          <div className="grid gap-2"><Label htmlFor="addr-postal">Postal code</Label><Input id="addr-postal" name="postalCode" required /></div>
          <div className="grid gap-2"><Label htmlFor="addr-country">Country</Label><Input id="addr-country" name="country" defaultValue="United Kingdom" required /></div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Saving…" : "Save Address"}
            </Button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <p className="text-muted-foreground">Loading addresses…</p>
      ) : addresses.length === 0 ? (
        <p className="text-muted-foreground">No saved addresses.</p>
      ) : (
        <ul className="space-y-3">
          {addresses.map((addr: any) => (
            <li key={addr.id} className="flex items-start justify-between gap-4 rounded-md border border-border p-4 text-sm">
              <div>
                <p className="font-medium">{addr.first_name} {addr.last_name}</p>
                <p className="text-muted-foreground">{addr.address1}{addr.address2 ? `, ${addr.address2}` : ""}</p>
                <p className="text-muted-foreground">{addr.city}{addr.province ? `, ${addr.province}` : ""} {addr.postal_code}</p>
                <p className="text-muted-foreground">{addr.country}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(addr.id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
