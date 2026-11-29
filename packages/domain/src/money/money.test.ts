// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from "vitest";
import { currencyCode } from "./currency";
import { divideHalfEven } from "./decimal";
import {
  add,
  allocate,
  compare,
  convert,
  CurrencyMismatchError,
  fromMajor,
  money,
  moneySchema,
  subtract,
  sum,
  toJson,
  toMajorString,
} from "./money";

const EUR = currencyCode("EUR");
const USD = currencyCode("USD");
const JPY = currencyCode("JPY");
const KWD = currencyCode("KWD");

describe("currencyCode", () => {
  it("rejects anything that is not three capital letters", () => {
    expect(() => currencyCode("eur")).toThrow();
    expect(() => currencyCode("EURO")).toThrow();
  });
});

describe("arithmetic", () => {
  it("adds and subtracts in minor units", () => {
    expect(add(money(1050n, EUR), money(250n, EUR)).amount).toBe(1300n);
    expect(subtract(money(1050n, EUR), money(2000n, EUR)).amount).toBe(-950n);
  });

  it("refuses to mix currencies", () => {
    expect(() => add(money(1n, EUR), money(1n, USD))).toThrow(CurrencyMismatchError);
    expect(() => compare(money(1n, EUR), money(1n, USD))).toThrow(CurrencyMismatchError);
  });

  it("sums a list, starting from zero", () => {
    expect(sum([], EUR).amount).toBe(0n);
    expect(sum([money(1n, EUR), money(2n, EUR)], EUR).amount).toBe(3n);
  });

  it("does not lose precision where floats would", () => {
    // 0.1 + 0.2 !== 0.3 in floats
    const total = add(fromMajor("0.1", EUR), fromMajor("0.2", EUR));
    expect(toMajorString(total)).toBe("0.30");
  });
});

describe("fromMajor / toMajorString", () => {
  it("round-trips with the currency's minor unit", () => {
    expect(fromMajor("12.34", EUR).amount).toBe(1234n);
    expect(fromMajor("-12.3", EUR).amount).toBe(-1230n);
    expect(fromMajor("1500", JPY).amount).toBe(1500n);
    expect(fromMajor("1.234", KWD).amount).toBe(1234n);
    expect(toMajorString(money(-5n, EUR))).toBe("-0.05");
    expect(toMajorString(money(1500n, JPY))).toBe("1500");
  });

  it("refuses more decimals than the currency allows", () => {
    expect(() => fromMajor("1.005", EUR)).toThrow(/decimal places/);
    expect(() => fromMajor("1.5", JPY)).toThrow(/decimal places/);
  });

  it("refuses non-numbers", () => {
    expect(() => fromMajor("1,50", EUR)).toThrow(RangeError);
    expect(() => fromMajor("", EUR)).toThrow(RangeError);
  });
});

describe("divideHalfEven", () => {
  it("rounds ties to the even neighbour, both signs", () => {
    expect(divideHalfEven(5n, 2n)).toBe(2n);
    expect(divideHalfEven(7n, 2n)).toBe(4n);
    expect(divideHalfEven(-5n, 2n)).toBe(-2n);
    expect(divideHalfEven(-7n, 2n)).toBe(-4n);
  });

  it("rounds non-ties to the nearest", () => {
    expect(divideHalfEven(10n, 3n)).toBe(3n);
    expect(divideHalfEven(20n, 3n)).toBe(7n);
    expect(divideHalfEven(-20n, 3n)).toBe(-7n);
  });
});

describe("convert", () => {
  it("converts at an exact decimal rate", () => {
    expect(convert(fromMajor("100.00", EUR), "1.0856", USD).amount).toBe(10856n);
  });

  it("handles currencies with different minor units", () => {
    expect(convert(fromMajor("10.00", EUR), "162.5", JPY).amount).toBe(1625n);
    expect(convert(fromMajor("1625", JPY), "0.0061538", EUR).amount).toBe(1000n);
  });

  it("rounds half to even in the target currency", () => {
    // 0.25 EUR * 0.5 = 0.125 USD -> 0.12 (2 is even)
    expect(convert(money(25n, EUR), "0.5", USD).amount).toBe(12n);
    // 0.35 EUR * 0.5 = 0.175 USD -> 0.18
    expect(convert(money(35n, EUR), "0.5", USD).amount).toBe(18n);
  });

  it("refuses zero or negative rates", () => {
    expect(() => convert(money(1n, EUR), "0", USD)).toThrow(RangeError);
    expect(() => convert(money(1n, EUR), "-1.2", USD)).toThrow(RangeError);
  });
});

describe("allocate", () => {
  it("never loses or creates a minor unit", () => {
    const parts = allocate(money(100n, EUR), [1, 1, 1]);
    expect(parts.map((p) => p.amount)).toEqual([34n, 33n, 33n]);
    expect(sum(parts, EUR).amount).toBe(100n);
  });

  it("gives leftovers to the largest remainders", () => {
    // 1.25 -> 1 (remainder 1), 3.75 -> 3 (remainder 3): the spare unit goes to the second
    expect(allocate(money(5n, EUR), [1, 3]).map((p) => p.amount)).toEqual([1n, 4n]);
  });

  it("keeps the sign for negative amounts", () => {
    const parts = allocate(money(-100n, EUR), [1, 2]);
    expect(parts.map((p) => p.amount)).toEqual([-33n, -67n]);
  });

  it("rejects bad weights", () => {
    expect(() => allocate(money(1n, EUR), [])).toThrow(RangeError);
    expect(() => allocate(money(1n, EUR), [0, 0])).toThrow(RangeError);
    expect(() => allocate(money(1n, EUR), [1.5])).toThrow(RangeError);
  });
});

describe("JSON", () => {
  it("round-trips through the wire format with bigint intact", () => {
    const big = money(9_007_199_254_740_993n, EUR); // above Number.MAX_SAFE_INTEGER
    expect(moneySchema.parse(toJson(big))).toEqual(big);
  });

  it("rejects a float amount", () => {
    expect(() => moneySchema.parse({ amount: "12.5", currency: "EUR" })).toThrow();
  });
});

describe("allocate ties", () => {
  it("breaks equal remainders in favour of the earliest share", () => {
    expect(allocate(money(5n, EUR), [3, 7]).map((p) => p.amount)).toEqual([2n, 3n]);
  });
});
