// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from "vitest";
import { currencyCode } from "./currency";
import { formatMoney } from "./format";
import { money } from "./money";

// Intl separates with narrow and normal no-break spaces; compare with plain spaces.
const plain = (text: string) => text.replace(/[  ]/g, " ");

describe("formatMoney", () => {
  it("writes the amount the way the region does", () => {
    const amount = money(123456n, currencyCode("EUR"));
    expect(plain(formatMoney(amount, "hr-HR"))).toBe("1.234,56 €");
    expect(plain(formatMoney(amount, "en-IE"))).toBe("€1,234.56");
    expect(plain(formatMoney(amount, "de-DE"))).toBe("1.234,56 €");
  });

  it("uses the currency's own minor unit", () => {
    expect(plain(formatMoney(money(1234n, currencyCode("JPY")), "en-IE"))).toBe("JP¥1,234");
    expect(plain(formatMoney(money(1234n, currencyCode("KWD")), "en-IE"))).toBe("KWD 1.234");
  });

  it("keeps every digit of an amount too large for a float", () => {
    const huge = money(900719925474099312n, currencyCode("EUR"));
    expect(plain(formatMoney(huge, "en-IE"))).toBe("€9,007,199,254,740,993.12");
  });

  it("writes negatives with a sign", () => {
    expect(plain(formatMoney(money(-8640n, currencyCode("EUR")), "en-IE"))).toBe("-€86.40");
  });
});
