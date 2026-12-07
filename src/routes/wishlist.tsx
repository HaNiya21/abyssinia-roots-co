import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
  head: () => ({
    meta: [
      { title: "Wishlist | Abyssinia Roots & Co." },
      { name: "description", content: "Your saved Abyssinia Roots & Co. wishlist items." },
      { property: "og:title", content: "Wishlist | Abyssinia Roots & Co." },
      { property: "og:description", content: "Your saved Abyssinia Roots & Co. wishlist items." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-semibold md:text-4xl">Wishlist</h1>
      <div className="mt-10 rounded-lg border border-border p-10 text-center">
        <p className="text-muted-foreground">Your wishlist is empty.</p>
        <Button asChild className="mt-4"><Link to="/shop">Explore Products</Link></Button>
      </div>
    </div>
  );
}
