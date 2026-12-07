import { test, expect } from "bun:test";
import { activeCollectionProducts } from "./catalog";

test("retired samples and flame products never appear inside collections", () => {
  const real = { handle: "addis-monochrome-tee", status: "active" };
  expect(activeCollectionProducts([
    { products: { handle: "habesha-heritage-tee", status: "archived" } },
    { products: { handle: "ethopic-flame-tricolor-tee", status: "archived" } },
    { products: { handle: "draft", status: "draft" } },
    { products: null },
    { products: real },
  ])).toEqual([real]);
});