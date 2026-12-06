import { test, expect } from "bun:test";
import { imageForColor, defaultImageColor } from "./product-images";

test("selecting a fabric color shows that color's artwork preview", () => {
  const images = [{ url: "white.jpg", alt_text: "Color: White", position: 0 }, { url: "red.jpg", alt_text: "Color: Red", position: 1 }];
  expect(imageForColor(images, "Red", "white.jpg")).toBe("red.jpg");
  expect(imageForColor(images, "Black", "legacy.jpg")).toBe("legacy.jpg");
});

test("initial selected color matches the main product preview", () => {
  expect(defaultImageColor([{ url: "white.jpg", alt_text: "Color: White", position: 0 }], ["Black", "White"])).toBe("White");
});