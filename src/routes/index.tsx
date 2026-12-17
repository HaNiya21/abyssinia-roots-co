import { createFileRoute, Link } from "@tanstack/react-router";
import { CollectionCard } from "@/components/CollectionCard";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, ShieldCheck, Leaf } from "lucide-react";
import welcomeDoormatImg from "@/assets/design-drafts/welcome-doormat-inkthreadable.png.asset.json";
import peaceDoormatImg from "@/assets/design-drafts/peace-sublimation-mockup.png.asset.json";
import { listCollections } from "@/lib/collections.functions";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import ourHomeDoormatImg from "@/assets/design-drafts/our-home-sublimation-mockup.png.asset.json";
import homepageModel from "@/assets/design-drafts/homepage-addis-model.jpg.asset.json";
import jumpRopeModel from "@/assets/design-drafts/gemed-jump-rope-tee-model-black.jpg.asset.json";
import wheelToyModel from "@/assets/design-drafts/wheel-toy-tee-model-black.jpg.asset.json";
import clappingGameModel from "@/assets/design-drafts/clapping-game-tee-model-black.jpg.asset.json";
import marblesModel from "@/assets/design-drafts/biy-marbles-tee-model-black.jpg.asset.json";

const collectionsQuery = queryOptions({ queryKey: ["storefront-collections"], queryFn: () => listCollections() });

export const Route = createFileRoute("/")({
  component: HomePage,
  loader: ({ context }) => context.queryClient.ensureQueryData(collectionsQuery),
  head: () => ({
    meta: [
      { title: "Abyssinia Roots & Co. | Premium Ethiopian-Inspired Lifestyle" },
      { name: "description", content: "Discover premium Ethiopian-inspired apparel, accessories, and home goods. Rooted in heritage, designed for today." },
      { property: "og:title", content: "Abyssinia Roots & Co. | Premium Ethiopian-Inspired Lifestyle" },
      { property: "og:description", content: "Discover premium Ethiopian-inspired apparel, accessories, and home goods." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const featuredProducts = [
  { id: "1", handle: "gemed-jump-rope-tee", title: "ገመድ Jump Rope Tee", price: 24.99, image: jumpRopeModel.url, badge: "New" },
  { id: "2", handle: "wheel-toy-tee", title: "ተሽከርካሪ Wheel Toy Tee", price: 24.99, image: wheelToyModel.url, badge: "New" },
  { id: "3", handle: "clapping-game-tee", title: "ጨዋታ Clapping Game Tee", price: 24.99, image: clappingGameModel.url },
  { id: "4", handle: "biy-marbles-tee", title: "ብይ Marbles Tee", price: 24.99, image: marblesModel.url },
];

const doormatProducts = [
  { id: "dm-1", handle: "welcome-doormat", title: "እንኳን ደህና መጡ Welcome Doormat", price: 34.99, image: welcomeDoormatImg.url, badge: "New" },
  { id: "dm-2", handle: "peace-doormat", title: "ሰላም Peace Doormat", price: 34.99, image: peaceDoormatImg.url, badge: "New" },
  { id: "dm-3", handle: "our-home-doormat", title: "ቤታችን Our Home Doormat", price: 34.99, image: ourHomeDoormatImg.url, badge: "New" },
];

function HomePage() {
  const { data: catalogCollections } = useSuspenseQuery(collectionsQuery);
  const collections = catalogCollections.filter((collection) => ["apparel", "hats-bags", "home-living", "amharic-collection"].includes(collection.handle));
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-foreground lg:h-[70vh] lg:min-h-[600px]">
        <img
          src={homepageModel.url}
          fetchPriority="high"
          width={1792}
          height={1008}
          alt="Original male model wearing the Addis Tricolor t-shirt design from our collection"
          className="h-[380px] w-full object-cover object-[72%_top] sm:h-[460px] lg:absolute lg:inset-0 lg:h-full lg:object-center"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 via-black/35 to-transparent lg:block" />
        <div className="relative flex items-center py-10 lg:absolute lg:inset-0 lg:py-0">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8">
            <div className="max-w-2xl text-white lg:max-w-[50%]">
              <p className="text-sm font-medium uppercase tracking-widest text-gold">New Collection</p>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight md:text-6xl lg:text-7xl">
                Rooted in Heritage. <br /> Designed for Today.
              </h1>
              <p className="mt-6 max-w-lg text-lg text-white/90">
                Premium apparel, accessories, and home goods inspired by Ethiopian culture,
                language, and the beauty of our roots.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button asChild size="lg" className="gap-2 bg-white text-foreground hover:bg-white/90">
                  <Link to="/shop">Shop Now <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-2 border-white bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:text-white">
                  <Link to="/collections/$handle" params={{ handle: "amharic-collection" }}>Explore Amharic</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-b border-border bg-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-around gap-6 px-4 py-8 md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">Free shipping over $50</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">Secure checkout</span>
          </div>
          <div className="flex items-center gap-3">
            <Leaf className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">Ethically produced</span>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">Shop by Collection</h2>
          <p className="mt-3 text-muted-foreground">Curated categories inspired by Ethiopian life and culture.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.handle} handle={collection.handle} title={collection.title} description={collection.description ?? ""} image={collection.image ?? ""} />
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-serif text-3xl font-semibold md:text-4xl">The Games We Grew Up With</h2>
              <p className="mt-3 text-muted-foreground">Ethiopian childhood games, hand-illustrated and printed on tees and totes.</p>
            </div>
            <Button asChild variant="outline"><Link to="/shop">View all</Link></Button>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        </div>
      </section>

      {/* Doormats section */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Amharic Doormats</h2>
            <p className="mt-3 text-muted-foreground">Welcome guests with Ethiopian heritage and script right at your door.</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/collections/$handle" params={{ handle: "doormats" }}>View Doormats</Link>
          </Button>
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {doormatProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      {/* Story banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:px-8">
        <div className="grid items-center gap-10 overflow-hidden rounded-2xl bg-coffee text-coffee-foreground md:grid-cols-2">
          <img
            src={welcomeDoormatImg.url}
            alt="Welcome Doormat"
            loading="lazy"
            className="h-80 w-full object-cover md:h-full"
          />
          <div className="p-8 md:p-12">
            <p className="text-sm font-medium uppercase tracking-widest text-gold">Our Heritage</p>
            <h2 className="mt-4 font-serif text-3xl font-semibold md:text-4xl">Culture Woven Into Every Thread</h2>
            <p className="mt-4 leading-relaxed text-coffee-foreground/80">
              From the Ethiopian highlands to the streets of the world, our designs carry symbols,
              colors, and stories that connect us to home. Each piece is a quiet celebration of
              identity, resilience, and beauty.
            </p>
            <Button asChild className="mt-8 gap-2 bg-white text-foreground hover:bg-white/90">
              <Link to="/about">Read Our Story <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
