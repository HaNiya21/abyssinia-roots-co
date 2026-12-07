// Archived products remain linked to past orders and collections, but are not merchandise for sale.
export function activeCollectionProducts<T extends { status: string }>(links: { products: T | null }[]): T[] {
  return links.flatMap(({ products }) => products?.status === "active" ? [products] : []);
}