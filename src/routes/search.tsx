import { createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
import { listProducts } from "@/lib/products.functions";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

const catalogQuery = queryOptions({ queryKey: ["storefront-products"], queryFn: () => listProducts() });

export const Route = createFileRoute("/search")({
  component: SearchPage,
  validateSearch: (search: Record<string, unknown>) => ({ q: typeof search["q"] === "string" ? search["q"] : "" }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: "Search | Abyssinia Roots & Co." },
      { name: "description", content: "Search products in the Abyssinia Roots & Co. store." },
      { property: "og:title", content: "Search | Abyssinia Roots & Co." },
      { property: "og:description", content: "Find your favorite designs in our current catalog." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const products = catalog.filter((product) => product.title.toLocaleLowerCase().includes(q.toLocaleLowerCase()));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-semibold md:text-4xl">Search</h1>
      <div className="relative mt-6">
        <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Search products" placeholder="Search for products, collections, or designs..." className="pl-10" value={q}
          onChange={(event) => void navigate({ search: { q: event.target.value }, replace: true })} />
      </div>
      <p className="mt-6 text-muted-foreground">Showing {products.length} results{q ? ` for “${q}”` : ""}</p>
      <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} id={product.id} handle={product.handle} title={product.title}
            price={Number(product.price)} compareAtPrice={product.compare_at_price}
            {...([ ...product.product_images ].sort((a, b) => a.position - b.position)[0]?.url
              ? { image: [...product.product_images].sort((a, b) => a.position - b.position)[0]!.url } : {})} />
        ))}
      </div>
    </div>
  );
}
