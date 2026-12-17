import { createFileRoute, Link } from "@tanstack/react-router";
import { CollectionCard } from "@/components/CollectionCard";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, ShieldCheck, Leaf, Pause, Play } from "lucide-react";
import welcomeDoormatImg from "@/assets/design-drafts/welcome-doormat-inkthreadable.png.asset.json";
import peaceDoormatImg from "@/assets/design-drafts/peace-sublimation-mockup.png.asset.json";
import { listCollections } from "@/lib/collections.functions";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import ourHomeDoormatImg from "@/assets/design-drafts/our-home-sublimation-mockup.png.asset.json";
import homepageModel from "@/assets/design-drafts/homepage-addis-model.jpg.asset.json";
import homepageTote from "@/assets/design-drafts/homepage-tote-woman.jpg.asset.json";
import homepageSweatshirt from "@/assets/design-drafts/homepage-jazz-sweatshirt-man.jpg.asset.json";
import homepageCup from "@/assets/design-drafts/homepage-addis-cup.jpg.asset.json";
import { useEffect, useState } from "react";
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

const heroSlides = [
  { name: "Addis Tricolor tee", image: homepageModel.url, alt: "Original male model wearing the Addis Tricolor t-shirt design from our collection" },
  { name: "Jazz Mosaic tote", image: homepageTote.url, alt: "Woman holding the Jazz Mosaic tote bag" },
  { name: "Jazz Monochrome sweatshirt", image: homepageSweatshirt.url, alt: "Original male model wearing the Jazz Monochrome Sweatshirt" },
  { name: "Addis Monochrome cup", image: homepageCup.url, alt: "Addis Monochrome cup on a wooden table" },
];

function HomePage() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setSlideIndex((i) => (i + 1) % heroSlides.length), 5000);
    return () => clearInterval(id);
  }, [playing]);

  const { data: catalogCollections } = useSuspenseQuery(collectionsQuery);
  const collections = catalogCollections.filter((collection) => ["apparel", "hats-bags", "home-living", "amharic-collection"].includes(collection.handle));
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-foreground lg:h-[70vh] lg:min-h-[600px]">
        <div className="relative h-[380px] sm:h-[460px] lg:absolute lg:inset-0 lg:h-auto">
          {heroSlides.map((slide, i) => (
            <img
              key={slide.name}
              src={slide.image}
              {...(i === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
              width={1792}
              height={1008}
              alt={slide.alt}
              aria-hidden={i !== slideIndex}
              className={`absolute inset-0 h-full w-full object-cover object-[72%_top] transition-opacity duration-1000 lg:object-[center_15%] ${i === slideIndex ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 via-black/35 to-transparent lg:block" />
        </div>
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
              <div className="mt-8 flex items-center gap-3" role="group" aria-label="Front page pictures">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/10 text-white hover:bg-white/20"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span className="sr-only">{playing ? "Pause pictures" : "Play pictures"}</span>
                </button>
                {heroSlides.map((slide, i) => (
                  <button
                    key={slide.name}
                    type="button"
                    aria-label={`Show ${slide.name}`}
                    aria-current={i === slideIndex}
                    onClick={() => {
                      setSlideIndex(i);
                      setPlaying(false);
                    }}
                    className="flex h-9 w-6 items-center justify-center"
                  >
                    <span className={`h-2 rounded-full transition-all ${i === slideIndex ? "w-6 bg-white" : "w-2 bg-white/50"}`} />
                  </button>
                ))}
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
