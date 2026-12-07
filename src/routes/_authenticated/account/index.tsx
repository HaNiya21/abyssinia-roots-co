import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Package, Heart, MapPin, User } from "lucide-react";
import { getMyOrders } from "@/lib/orders.functions";
import { FulfillmentBadge } from "@/components/FulfillmentBadge";

export const Route = createFileRoute("/_authenticated/account/")({
  component: AccountOverviewPage,
});

function AccountOverviewPage() {
  const fetchOrders = useServerFn(getMyOrders);
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => fetchOrders(),
  });
  const recent = orders.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AccountCard icon={<Package className="h-6 w-6" />} title="Orders" description="View order history and tracking" to="/account/orders" />
        <AccountCard icon={<Heart className="h-6 w-6" />} title="Wishlist" description="Saved items and favorites" to="/wishlist" />
        <AccountCard icon={<MapPin className="h-6 w-6" />} title="Addresses" description="Manage shipping addresses" to="/account/addresses" />
        <AccountCard icon={<User className="h-6 w-6" />} title="Profile" description="Edit your account details" to="/account/profile" />
      </div>
      <div className="rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold">Recent Orders</h2>
        {isLoading ? (
          <p className="mt-2 text-muted-foreground">Loading orders…</p>
        ) : recent.length === 0 ? (
          <>
            <p className="mt-2 text-muted-foreground">You have no recent orders.</p>
            <Button asChild className="mt-4" variant="outline"><Link to="/shop">Start Shopping</Link></Button>
          </>
        ) : (
          <ul className="mt-4 space-y-3">
            {recent.map((o: any) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                <Link to="/account/orders/$orderId" params={{ orderId: o.id }} className="font-medium underline">
                  {o.order_number}
                </Link>
                <FulfillmentBadge status={o.fulfillment_status} />
                <span className="font-medium">${Number(o.total ?? 0).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AccountCard({ icon, title, description, to }: { icon: React.ReactNode; title: string; description: string; to: string }) {
  return (
    <Link to={to} className="group rounded-lg border border-border p-6 transition-colors hover:border-primary/50 hover:bg-accent">
      <div className="text-primary">{icon}</div>
      <h3 className="mt-3 font-medium">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground group-hover:text-foreground">{description}</p>
    </Link>
  );
}
