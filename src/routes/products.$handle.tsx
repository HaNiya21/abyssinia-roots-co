import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Heart, Minus, Plus, Star, Truck } from "lucide-react";
import { getProductByHandle } from "@/lib/products.functions";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";
import { defaultImageColor, firstProductOnlyImage, imageForColor } from "@/lib/product-images";
import { GD066_SILVER_WHITE_HANDLES, GD066_SWEATSHIRT_HANDLES, purchaseAllowed, SUPPLIER_TOTE_COLORS } from "@/lib/purchasing";

const productQuery = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: () => getProductByHandle({ data: { handle } }),
  });

export const Route = createFileRoute("/products/$handle")({
  component: ProductPage,
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(productQuery(params.handle)),
  head: () => ({
    meta: [
      { title: "Product | Abyssinia Roots & Co." },
      { name: "description", content: "Product details for Abyssinia Roots & Co." },
      { property: "og:title", content: "Product | Abyssinia Roots & Co." },
      { property: "og:description", content: "Product details for Abyssinia Roots & Co." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

// Real fabric swatch colors from the Inkthreadable / Stanley/Stella catalogue.
// These depict physical garment colors, so they are data rather than theme tokens.
const FABRIC_COLORS: Record<string, string> = {
  Black: "#202020",
  White: "#fefefd",
  "Natural Raw": "#f3e9dd",
  "French Navy": "#2c2a39",
  Red: "#cf2832",
  "Heather Grey": "#d0d1d0",
  Burgundy: "#6e0716",
  "Glazed Green": "#184e45",
  "Midnight Blue": "#393e51",
  Anthracite: "#595a5c",
  "Aqua Blue": "#78bbdd",
  "Bottle Green": "#445d4e",
  "Caribbean Blue": "#c6ded8",
  "Cotton Pink": "#ecc6cd",
  Dusk: "#484775",
  Khaki: "#62655b",
  "Royal Blue": "#4975a7",
  "Sky Blue": "#b0bdd7",
  "Spectra Yellow": "#e4b63e",
  "Stem Green": "#edf2d8",
  "Teal Monstera": "#94adaf",
  "Off White": "#eee9dc",
  "Ash Grey": "#d1d0cb",
  Silver: "#d1d0cb",
  "Brown Savana": "#685849",
  Cement: "#a7a7a3",
  Charcoal: "#4c4c49",
  Cocoa: "#64564d",
  "Dark Heather": "#49484d",
  Sand: "#dec1a5",
  "Stone Blue": "#35474d",
  "Light Pink": "#e6c3d0",
  Maroon: "#420b20",
  "Military Green": "#6c7055",
  Navy: "#171631",
  Paragon: "#817273",
  "Dusty Rose": "#c1848b",
  Purple: "#341757",
  Tangerine: "#b73720",
  "Ringspun Sport Grey": "#989897",
  Royal: "#304580",
  "Forest Green": "#606a55",
  Sage: "#b4b1a0",
  Sky: "#79a8c4",
  "Heather Black": "#637273",
  "Pink Lemonade": "#edc4cf",
  "Yellow Haze": "#efd59a",
};
const colorRank = (c: string) => {
  const i = Object.keys(FABRIC_COLORS).indexOf(c);
  return i === -1 ? 99 : i;
};

// Per-color product photos for the illustrated / ink-splash products.
// Black uses each product's base photo, so it needs no entry here.
const COLOR_MOCKUPS: Record<string, Record<string, string>> = {
  "gemed-jump-rope-tee": {
    White: "/images/products/jump-rope-tee-white.jpg",
    "Natural Raw": "/images/products/jump-rope-tee-natural-raw.jpg",
    "French Navy": "/images/products/jump-rope-tee-french-navy.jpg",
    Red: "/images/products/jump-rope-tee-red.jpg",
    "Heather Grey": "/images/products/jump-rope-tee-heather-grey.jpg",
    Burgundy: "/images/products/jump-rope-tee-burgundy.jpg",
    "Glazed Green": "/images/products/jump-rope-tee-glazed-green.jpg",
  },
  "gemed-jump-rope-tote": {
    "Natural Raw": "/images/products/jump-rope-tote-natural-raw.jpg",
    "Heather Grey": "/images/products/jump-rope-tote-heather-grey.jpg",
    "Midnight Blue": "/images/products/jump-rope-tote-midnight-blue.jpg",
  },
  "wheel-toy-tee": {
    White: "/images/products/wheel-toy-tee-white.jpg",
    "Natural Raw": "/images/products/wheel-toy-tee-natural-raw.jpg",
    "French Navy": "/images/products/wheel-toy-tee-french-navy.jpg",
    Red: "/images/products/wheel-toy-tee-red.jpg",
    "Heather Grey": "/images/products/wheel-toy-tee-heather-grey.jpg",
    Burgundy: "/images/products/wheel-toy-tee-burgundy.jpg",
    "Glazed Green": "/images/products/wheel-toy-tee-glazed-green.jpg",
  },
  "wheel-toy-tote": {
    "Natural Raw": "/images/products/wheel-toy-tote-natural-raw.jpg",
    "Heather Grey": "/images/products/wheel-toy-tote-heather-grey.jpg",
    "Midnight Blue": "/images/products/wheel-toy-tote-midnight-blue.jpg",
  },
  "clapping-game-tee": {
    White: "/images/products/clapping-game-tee-white.jpg",
    "Natural Raw": "/images/products/clapping-game-tee-natural-raw.jpg",
    "French Navy": "/images/products/clapping-game-tee-french-navy.jpg",
    Red: "/images/products/clapping-game-tee-red.jpg",
    "Heather Grey": "/images/products/clapping-game-tee-heather-grey.jpg",
    Burgundy: "/images/products/clapping-game-tee-burgundy.jpg",
    "Glazed Green": "/images/products/clapping-game-tee-glazed-green.jpg",
  },
  "clapping-game-tote": {
    "Natural Raw": "/images/products/clapping-game-tote-natural-raw.jpg",
    "Heather Grey": "/images/products/clapping-game-tote-heather-grey.jpg",
    "Midnight Blue": "/images/products/clapping-game-tote-midnight-blue.jpg",
  },
  "biy-marbles-tee": {
    White: "/images/products/kids-marbles-tee-white.jpg",
    "Natural Raw": "/images/products/kids-marbles-tee-natural-raw.jpg",
    "French Navy": "/images/products/kids-marbles-tee-french-navy.jpg",
    Red: "/images/products/kids-marbles-tee-red.jpg",
    "Heather Grey": "/images/products/kids-marbles-tee-heather-grey.jpg",
    Burgundy: "/images/products/kids-marbles-tee-burgundy.jpg",
    "Glazed Green": "/images/products/kids-marbles-tee-glazed-green.jpg",
  },
};

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(handle));
  const { addItem } = useCart();

  const images = useMemo(() => {
    const list = (product.product_images ?? [])
      .filter((i: any) => !handle.endsWith("-tote") || i.alt_text?.startsWith("Color: ") || i.alt_text?.startsWith("Model: "))
      .slice()
      .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
      .map((i: any) => i.url as string);
    return list;
  }, [product, handle]);

  const variants = useMemo(() => {
    const order = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
    const rank = (t?: string) => {
      const i = order.indexOf((t ?? "").toUpperCase());
      return i === -1 ? order.length : i;
    };
    return ((product.product_variants ?? []).slice() as any[])
      .filter((v) => !handle.endsWith("-tote") || SUPPLIER_TOTE_COLORS.includes(v.option2))
      .sort(
      (a, b) => rank(a.option1 ?? a.title) - rank(b.option1 ?? b.title)
    );
  }, [product, handle]);

  const colors = useMemo(() => {
    const seen: string[] = [];
    for (const v of variants) if (v.option2 && !seen.includes(v.option2)) seen.push(v.option2);
    return seen.sort((a, b) => colorRank(a) - colorRank(b));
  }, [variants]);

  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string | undefined>(() => defaultImageColor(product.product_images ?? [], colors));
  const sizes = useMemo(
    () => (colors.length ? variants.filter((v) => v.option2 === color) : variants),
    [variants, colors, color]
  );
  const [size, setSize] = useState<string | undefined>(sizes[0]?.option1 ?? sizes[0]?.title);
  const [activeImage, setActiveImage] = useState(images[0]);
  // The cover (a model photo where one exists) stays until the shopper picks a color.
  const [colorPicked, setColorPicked] = useState(false);

  // Once a color is picked, show the product on its own in that fabric color.
  useEffect(() => {
    if (!colorPicked) {
      setActiveImage(images[0]);
      return;
    }
    const mock = color ? COLOR_MOCKUPS[handle]?.[color] : undefined;
    const productOnly = firstProductOnlyImage(product.product_images ?? []) ?? images[0];
    setActiveImage(imageForColor(product.product_images ?? [], color, mock ?? productOnly));
  }, [color, colorPicked, handle, images, product.product_images]);

  const variant =
    sizes.find((v) => (v.option1 ?? v.title) === size) ?? sizes[0] ?? variants[0];
  const price = Number(variant?.price ?? product.price ?? 0);
  const compareAt = product.compare_at_price ? Number(product.compare_at_price) : undefined;

  const canPurchase = purchaseAllowed(product.purchasingAvailable, handle, variant?.option2, variant?.supplier_product_code);
  const [adding, setAdding] = useState(false);
  const handleAdd = async () => {
    setAdding(true);
    try {
    await addItem({
      productId: product.id,
      variantId: variant?.id,
      title: product.title,
      variantTitle: variant?.title,
      price,
      quantity,
      image: activeImage,
    });
    toast.success(`${product.title} added to your cart`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add this item.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="min-w-0 flex flex-col gap-4">
          <div className="aspect-[3/4] overflow-hidden rounded-lg bg-muted">
            <img key={activeImage} src={activeImage} alt={product.title} width={1104} height={1472} fetchPriority="high" className={`h-full w-full animate-in fade-in duration-500 ${handle.endsWith("-doormat") ? "object-contain" : "object-cover"}`} />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img: string) => (
              <button
                key={img}
                onClick={() => setActiveImage(img)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 ${activeImage === img ? "border-primary" : "border-transparent"}`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1 className="font-serif text-3xl font-semibold md:text-4xl">{product.title}</h1>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex text-gold">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">(24 reviews)</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-semibold">${price.toFixed(2)}</span>
            {compareAt && (
              <span className="text-lg text-muted-foreground line-through">
                ${compareAt.toFixed(2)}
              </span>
            )}
          </div>
          {product.description && (
            <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          {colors.length > 1 && (
            <div className="mt-6">
              <span className="text-sm font-medium">
                Color: <span className="text-muted-foreground">{color}</span>
              </span>
              <div className="mt-2 flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setColor(c);
                      setColorPicked(true);
                    }}
                    aria-label={c}
                    title={c}
                    className={`h-9 w-9 rounded-full border border-border ring-offset-2 ring-offset-background transition ${color === c ? "ring-2 ring-primary" : "hover:ring-2 hover:ring-border"}`}
                    style={{ backgroundColor: FABRIC_COLORS[c] ?? "transparent" }}
                  />
                ))}
              </div>
            </div>
          )}

          {sizes.length > 1 && (
            <div className="mt-6">
              <span className="text-sm font-medium">Size</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((v) => {
                  const label = v.option1 ?? v.title;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSize(label)}
                      className={`min-w-[3rem] rounded-md border px-3 py-2 text-sm font-medium transition-colors ${variant?.id === v.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <div className="flex items-center rounded-md border border-border">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-3 hover:bg-accent"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-3 hover:bg-accent"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button size="lg" className="flex-1" onClick={handleAdd} disabled={!canPurchase || adding}>
              {adding ? "Checking availability…" : !canPurchase ? "Unavailable to purchase" : `Add to Cart — $${(price * quantity).toFixed(2)}`}
            </Button>
            <Button size="lg" variant="outline" aria-label="Add to wishlist">
              <Heart className="h-5 w-5" />
            </Button>
          </div>

          {!canPurchase && <p className="mt-3 text-sm text-muted-foreground">{!product.purchasingAvailable ? "Purchasing is temporarily unavailable. You can still browse all designs and colors." : handle === "jazz-monochrome-tote" ? "This color is preview only. Choose White to purchase the Jazz Portrait Tote." : handle.endsWith("-tote") ? "This color is preview only. Choose Stem Green, Sky Blue, White, Caribbean Blue, or Natural Raw to purchase." : GD066_SILVER_WHITE_HANDLES.includes(handle) ? "This color is preview only. Choose Silver or White in S, M, L, or XL to purchase." : GD066_SWEATSHIRT_HANDLES.includes(handle) ? "This color is preview only. Choose Off White or White in S, M, L, or XL to purchase." : "Preview only — ordering will open once the store confirms this product’s Inkthreadable SKU."}</p>}

          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Truck className="h-4 w-4" />
            Free shipping on orders over $50
          </div>
        </div>
      </div>
    </div>
  );
}
