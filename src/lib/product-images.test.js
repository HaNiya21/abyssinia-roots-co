import { test, expect } from "bun:test";
import { imageForColor, defaultImageColor, firstProductOnlyImage } from "./product-images";

test("selecting a fabric color shows that color's artwork preview", () => {
  const images = [{ url: "white.jpg", alt_text: "Color: White", position: 0 }, { url: "red.jpg", alt_text: "Color: Red", position: 1 }];
  expect(imageForColor(images, "Red", "white.jpg")).toBe("red.jpg");
  expect(imageForColor(images, "Black", "legacy.jpg")).toBe("legacy.jpg");
});

test("initial selected color matches the main product preview", () => {
  expect(defaultImageColor([{ url: "white.jpg", alt_text: "Color: White", position: 0 }], ["Black", "White"])).toBe("White");
});

test("a model cover pre-selects the color the model wears", () => {
  const images = [
    { url: "model.jpg", alt_text: "Model: White", position: -200 },
    { url: "black.jpg", alt_text: "Color: Black", position: 0 },
    { url: "white.jpg", alt_text: "Color: White", position: 1 },
  ];
  expect(defaultImageColor(images, ["Black", "White"])).toBe("White");
});

test("choosing a color shows the product alone, never the model photo", () => {
  const images = [
    { url: "model.jpg", alt_text: "Model: White", position: -200 },
    { url: "white.jpg", alt_text: "Color: White", position: 0 },
    { url: "red.jpg", alt_text: "Color: Red", position: 1 },
  ];
  expect(imageForColor(images, "White", firstProductOnlyImage(images))).toBe("white.jpg");
  expect(imageForColor(images, "Red", firstProductOnlyImage(images))).toBe("red.jpg");
  expect(imageForColor(images, "Navy", firstProductOnlyImage(images))).toBe("white.jpg");
});
