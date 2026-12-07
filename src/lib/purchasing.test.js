import { test, expect } from "bun:test";
import { purchaseAllowed, CONFIRMED_TOTE_SKUS } from "./purchasing";

test("missing account credentials block purchases across the storefront", () => {
  expect(purchaseAllowed(false, "addis-tricolor-tote", "Midnight Blue")).toBe(false);
  expect(purchaseAllowed(false, "habesha-heritage-tee", "White")).toBe(false);
});

test("all totes allow only the five supplier-confirmed colors", () => {
  for (const handle of ["addis-tricolor-tote", "addis-monochrome-tote", "wheel-toy-tote"]) {
    for (const color of ["Stem Green", "Sky Blue", "White", "Caribbean Blue", "Natural Raw"]) {
      expect(purchaseAllowed(true, handle, color, CONFIRMED_TOTE_SKUS[color])).toBe(true);
      expect(purchaseAllowed(false, handle, color)).toBe(false);
    }
    for (const color of ["Black", "Heather Grey", "Midnight Blue", "Aqua Blue", "Anthracite", "Red"]) {
      expect(purchaseAllowed(true, handle, color)).toBe(false);
    }
    expect(purchaseAllowed(true, handle)).toBe(false);
  }
});

test("unconfirmed shirts and excluded product types remain preview-only", () => {
  expect(purchaseAllowed(true, "wheel-toy-tee", "Black", "STTU169-BLK-M")).toBe(false);
});

test("credentials alone cannot enable an unconfirmed cup SKU", () => {
  expect(purchaseAllowed(true, "addis-monochrome-mug", null, "MUG-CER-WHI")).toBe(false);
  expect(purchaseAllowed(false, "addis-monochrome-mug", null)).toBe(false);
});
 test("missing or mismatched tote SKUs never enable purchases", () => {
  expect(purchaseAllowed(true, "wheel-toy-tote", "White")).toBe(false);
  expect(purchaseAllowed(true, "wheel-toy-tote", "White", "STAU773-NRW")).toBe(false);
  expect(purchaseAllowed(true, "welcome-doormat", "White", "DOOR-MAT")).toBe(false);
});
