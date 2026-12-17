import { test, expect } from "bun:test";
import {
  canAcceptPaymentEnvironment,
  canCancelOrder,
  isFulfilledOrShipped,
  shouldSubmitToRealSupplier,
} from "./order-rules";

test("accepts live payments and blocks test payments", () => {
  expect(canAcceptPaymentEnvironment("live")).toBe(true);
  expect(canAcceptPaymentEnvironment("sandbox")).toBe(false);
  expect(canAcceptPaymentEnvironment(null)).toBe(false);
});

test("allows cancellation before production starts", () => {
  expect(canCancelOrder({ status: "confirmed", fulfillment_status: "unfulfilled", external_order_id: null })).toBe(true);
  expect(canCancelOrder({ status: "confirmed", fulfillment_status: "sandbox_simulated", external_order_id: null })).toBe(true);
});

test("blocks cancellation once production starts or an external supplier order exists", () => {
  expect(canCancelOrder({ status: "processing", fulfillment_status: "submitted", external_order_id: null })).toBe(false);
  expect(canCancelOrder({ status: "processing", fulfillment_status: "in_production", external_order_id: "2135859" })).toBe(false);
  expect(canCancelOrder({ status: "cancelled", fulfillment_status: "cancelled", external_order_id: null })).toBe(false);
});

test("only submits paid live orders to real Inkthreadable production", () => {
  expect(shouldSubmitToRealSupplier("live", "paid")).toBe(true);
  expect(shouldSubmitToRealSupplier("sandbox", "paid")).toBe(false);
  expect(shouldSubmitToRealSupplier("live", "pending")).toBe(false);
});

test("recognizes fulfilled, shipped, and delivered as completed fulfillment", () => {
  expect(isFulfilledOrShipped("fulfilled")).toBe(true);
  expect(isFulfilledOrShipped("shipped")).toBe(true);
  expect(isFulfilledOrShipped("delivered")).toBe(true);
  expect(isFulfilledOrShipped("in_production")).toBe(false);
});