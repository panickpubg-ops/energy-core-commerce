import { describe, expect, it } from "vitest";
import { canUseSignedInOrderFlow } from "@/lib/order-access";

describe("signed-in order access", () => {
  it("denies checkout and tracking when no account is signed in", () => {
    expect(canUseSignedInOrderFlow(null)).toBe(false);
    expect(canUseSignedInOrderFlow(undefined)).toBe(false);
  });

  it("allows checkout and tracking for a signed-in account", () => {
    expect(canUseSignedInOrderFlow("customer-123")).toBe(true);
  });
});