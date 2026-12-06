type ProductImage = { url: string; alt_text?: string | null; position?: number | null };

// Color-tagged catalog photos take precedence over legacy per-handle photos.
export function imageForColor(images: ProductImage[], color: string | undefined, fallback: string | undefined) {
  return images.find((image) => image.alt_text === `Color: ${color}`)?.url ?? fallback;
}

export function defaultImageColor(images: ProductImage[], colors: string[]) {
  const first = [...images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0];
  return colors.find((color) => first?.alt_text === `Color: ${color}`) ?? colors[0];
}