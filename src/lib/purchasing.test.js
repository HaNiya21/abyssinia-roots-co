import { test, expect } from "bun:test";
import { purchaseAllowed } from "./purchasing";

test("missing account credentials block purchases across the storefront", () => {
  expect(purchaseAllowed(false, "addis-tricolor-tote", "Midnight Blue")).toBe(false);
  expect(purchaseAllowed(false, "habesha-heritage-tee", "White")).toBe(false);
});

test("Addis Tricolor Tote only allows blue, natural and grey with credentials", () => {
  for (const color of ["Midnight Blue", "Natural Raw", "Heather Grey"]) {
    expect(purchaseAllowed(true, "addis-tricolor-tote", color)).toBe(true);
  }
  expect(purchaseAllowed(true, "addis-tricolor-tote", "Black")).toBe(false);
  expect(purchaseAllowed(true, "addis-tricolor-tote")).toBe(false);
});

test("other products retain their existing colors when credentials are configured", () => {
  expect(purchaseAllowed(true, "addis-monochrome-tote", "Black")).toBe(true);
});

test("the account key covers every product, including the Addis black-and-white cup", () => {
  expect(purchaseAllowed(true, "addis-monochrome-mug", null)).toBe(true);
  expect(purchaseAllowed(false, "addis-monochrome-mug", null)).toBe(false);
});