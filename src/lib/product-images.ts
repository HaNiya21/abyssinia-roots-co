type ProductImage = { url: string; alt_text?: string | null; position?: number | null };

const byPosition = (images: ProductImage[]) =>
  [...images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

// A photo tagged `Model: <color>` shows a person wearing or carrying that color.
export function isModelImage(image: ProductImage) {
  return image.alt_text?.startsWith("Model: ") ?? false;
}

// Color-tagged catalog photos take precedence over legacy per-handle photos.
// Model photos are never returned here: choosing a color shows the product on its own.
export function imageForColor(images: ProductImage[], color: string | undefined, fallback: string | undefined) {
  return images.find((image) => image.alt_text === `Color: ${color}`)?.url ?? fallback;
}

// The color pre-selected on the page matches the cover photo, model photos included.
export function defaultImageColor(images: ProductImage[], colors: string[]) {
  const first = byPosition(images)[0];
  return (
    colors.find((color) => first?.alt_text === `Color: ${color}` || first?.alt_text === `Model: ${color}`) ??
    colors[0]
  );
}

// The first photo that shows the product on its own, used when a color has no preview.
export function firstProductOnlyImage(images: ProductImage[]) {
  return byPosition(images).find((image) => !isModelImage(image))?.url;
}
