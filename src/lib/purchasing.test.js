import { test, expect } from "bun:test";
import { purchaseAllowed } from "./purchasing";

test("missing account credentials block purchases across the storefront", () => {
  expect(purchaseAllowed(false, "addis-tricolor-tote", "Midnight Blue")).toBe(false);
  expect(purchaseAllowed(false, "habesha-heritage-tee", "White")).toBe(false);
});

test("all totes allow only the five supplier-confirmed colors", () => {
  for (const handle of ["addis-tricolor-tote", "addis-monochrome-tote", "wheel-toy-tote"]) {
    for (const color of ["Stem Green", "Sky Blue", "White", "Caribbean Blue", "Natural Raw"]) {
      expect(purchaseAllowed(true, handle, color)).toBe(true);
      expect(purchaseAllowed(false, handle, color)).toBe(false);
    }
    for (const color of ["Black", "Heather Grey", "Midnight Blue", "Aqua Blue", "Anthracite", "Red"]) {
      expect(purchaseAllowed(true, handle, color)).toBe(false);
    }
    expect(purchaseAllowed(true, handle)).toBe(false);
  }
});

test("other products retain their existing colors when credentials are configured", () => {
  expect(purchaseAllowed(true, "wheel-toy-tee", "Black")).toBe(true);
});

test("the account key covers every product, including the Addis black-and-white cup", () => {
  expect(purchaseAllowed(true, "addis-monochrome-mug", null)).toBe(true);
  expect(purchaseAllowed(false, "addis-monochrome-mug", null)).toBe(false);
});