import { test, expect } from "bun:test";
import { purchaseAllowed, CONFIRMED_TOTE_SKUS, CONFIRMED_GD066_SKUS, GD066_SILVER_WHITE_HANDLES } from "./purchasing";

test("missing account credentials block purchases across the storefront", () => {
  expect(purchaseAllowed(false, "addis-tricolor-tote", "Midnight Blue")).toBe(false);
  expect(purchaseAllowed(false, "habesha-heritage-tee", "White")).toBe(false);
});

test("both Addis totes and unchanged tote designs allow the five confirmed color-only SKUs", () => {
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

test("Jazz Portrait Tote orders only White with its exact no-size SKU", () => {
  expect(purchaseAllowed(true, "jazz-monochrome-tote", "White", "STAU773-WHI")).toBe(true);
  expect(purchaseAllowed(false, "jazz-monochrome-tote", "White", "STAU773-WHI")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-tote", "White", "STAU773-WHI-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-tote", "White", "STAU773")).toBe(false);
  for (const [color, sku] of Object.entries(CONFIRMED_TOTE_SKUS)) {
    if (color !== "White") expect(purchaseAllowed(true, "jazz-monochrome-tote", color, sku)).toBe(false);
  }
  expect(purchaseAllowed(true, "jazz-monochrome-tote", "Black", "STAU773-BLK")).toBe(false);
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

test("GD066 allows exactly the confirmed Silver and White SKUs in S through XL", () => {
  for (const [color, skus] of Object.entries(CONFIRMED_GD066_SKUS)) {
    expect(skus).toHaveLength(4);
    for (const sku of skus) {
      expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", color, sku)).toBe(true);
    }
  }
  expect(CONFIRMED_GD066_SKUS["Silver"]).toEqual(["GD066-ASGR-S", "GD066-ASGR-M", "GD066-ASGR-L", "GD066-ASGR-XL"]);
  expect(CONFIRMED_GD066_SKUS["White"]).toEqual(["GD066-WHI-S", "GD066-WHI-M", "GD066-WHI-L", "GD066-WHI-XL"]);
});

test("GD066 preview colors, unconfirmed sizes and mismatched codes cannot be ordered", () => {
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Black")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Black", "GD066-BLK-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Off White", "GD066-OFW-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "White", "GD066-WHI-2XL")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "White", "GD066-ASGR-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-sweatshirt", "Ash Grey", "GD066-ASGR-M")).toBe(false);
  expect(purchaseAllowed(true, "jazz-monochrome-tee", "White", "GD066-WHI-M")).toBe(false);
});

test("GD066 purchases still require store account credentials", () => {
  expect(purchaseAllowed(false, "jazz-monochrome-sweatshirt", "Silver", "GD066-ASGR-M")).toBe(false);
});

test("Jazz and both Addis GD066 designs order only Silver and White in S through XL", () => {
  expect(GD066_SILVER_WHITE_HANDLES).toEqual([
    "jazz-monochrome-sweatshirt",
    "addis-monochrome-sweatshirt",
    "addis-tricolor-sweatshirt",
  ]);
  for (const handle of GD066_SILVER_WHITE_HANDLES) {
    expect(purchaseAllowed(true, handle, "Silver", "GD066-ASGR-M")).toBe(true);
    expect(purchaseAllowed(true, handle, "White", "GD066-WHI-XL")).toBe(true);
    expect(purchaseAllowed(true, handle, "Off White", "GD066-OFW-S")).toBe(false);
    expect(purchaseAllowed(true, handle, "Black", "GD066-BLK-M")).toBe(false);
    expect(purchaseAllowed(true, handle, "White", "GD066-WHI-2XL")).toBe(false);
    expect(purchaseAllowed(false, handle, "Silver", "GD066-ASGR-M")).toBe(false);
  }
  expect(purchaseAllowed(true, "wheel-toy-sweatshirt", "White", "GD066-WHI-M")).toBe(false);
});

test("the two cassette GD066 designs retain their confirmed Off White and White SKUs", () => {
  for (const handle of ["cassette-monochrome-sweatshirt", "cassette-retro-sweatshirt"]) {
    expect(purchaseAllowed(true, handle, "Off White", "GD066-OFW-S")).toBe(true);
    expect(purchaseAllowed(true, handle, "White", "GD066-WHI-XL")).toBe(true);
    expect(purchaseAllowed(true, handle, "Silver", "GD066-ASGR-M")).toBe(false);
    expect(purchaseAllowed(true, handle, "Ash Grey", "GD066-ASGR-M")).toBe(false);
  }
});
