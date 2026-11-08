import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, PAYMENT_METHODS, configFromRows, configToRows } from "@/lib/site-config";

describe("Pakistan payment configuration", () => {
  it("offers JazzCash and bank transfer with the chosen WhatsApp contact", () => {
    expect(PAYMENT_METHODS.map((method) => method.key)).toContain("jazzcash");
    expect(PAYMENT_METHODS.map((method) => method.key)).toContain("bank_transfer");
    expect(DEFAULT_CONFIG.payments.methods.jazzcash).toBe(true);
    expect(DEFAULT_CONFIG.payments.methods.bank_transfer).toBe(true);
    expect(DEFAULT_CONFIG.payments.whatsappNumber).toBe("+923164529515");
  });

  it("round-trips account instructions and WhatsApp contact through store settings", () => {
    const config = {
      ...DEFAULT_CONFIG,
      payments: {
        ...DEFAULT_CONFIG.payments,
        jazzcashInstructions: "JazzCash account 0316-0000000",
        bankInstructions: "Bank account title: Voltarc",
      },
    };
    const stored = configToRows(config);
    const restored = configFromRows([{ key: "payments", value: stored.payments }]);
    expect(restored.payments.jazzcashInstructions).toBe("JazzCash account 0316-0000000");
    expect(restored.payments.bankInstructions).toBe("Bank account title: Voltarc");
    expect(restored.payments.whatsappNumber).toBe("+923164529515");
  });
});