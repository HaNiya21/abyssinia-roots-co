import { test, expect } from "bun:test";
import { purchaseAllowed, CONFIRMED_TOTE_SKUS, CONFIRMED_GD066_SKUS, GD066_SWEATSHIRT_HANDLES } from "./purchasing";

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

test("GD066 allows exactly the confirmed Off White and White SKUs in S through XL", () => {
  for (const [color, skus] of Object.entries(CONFIRMED_GD066_SKUS)) {
    expect(skus).toHaveLength(4);
    for (const sku of skus) {
      expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", color, sku)).toBe(true);
    }
  }
  expect(CONFIRMED_GD066_SKUS["Off White"]).toEqual(["GD066-OFW-S", "GD066-OFW-M", "GD066-OFW-L", "GD066-OFW-XL"]);
  expect(CONFIRMED_GD066_SKUS["White"]).toEqual(["GD066-WHI-S", "GD066-WHI-M", "GD066-WHI-L", "GD066-WHI-XL"]);
});

test("GD066 preview colors, unconfirmed sizes and mismatched codes cannot be ordered", () => {
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Black")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Black", "GD066-BLK-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Off White", "GD066-OFW-XS")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "White", "GD066-WHI-2XL")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "White", "GD066-OFW-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-tee", "White", "GD066-WHI-M")).toBe(false);
});

test("GD066 purchases still require store account credentials", () => {
  expect(purchaseAllowed(false, "jazz-monochrome-sweatshirt", "Off White", "GD066-OFW-M")).toBe(false);
});


test("every GD066 sweatshirt design orders only Off White and White in S through XL", () => {
  expect(GD066_SWEATSHIRT_HANDLES).toEqual([
    "jazz-monochrome-sweatshirt",
    "addis-monochrome-sweatshirt",
    "addis-tricolor-sweatshirt",
    "cassette-monochrome-sweatshirt",
    "cassette-retro-sweatshirt",
  ]);
  for (const handle of GD066_SWEATSHIRT_HANDLES) {
    expect(purchaseAllowed(true, handle, "Off White", "GD066-OFW-S")).toBe(true);
    expect(purchaseAllowed(true, handle, "White", "GD066-WHI-XL")).toBe(true);
    expect(purchaseAllowed(true, handle, "Black", "GD066-BLK-M")).toBe(false);
    expect(purchaseAllowed(true, handle, "Black")).toBe(false);
    expect(purchaseAllowed(true, handle, "White", "GD066-WHI-2XL")).toBe(false);
    expect(purchaseAllowed(false, handle, "Off White", "GD066-OFW-M")).toBe(false);
  }
  expect(purchaseAllowed(true, "wheel-toy-sweatshirt", "White", "GD066-WHI-M")).toBe(false);
});
