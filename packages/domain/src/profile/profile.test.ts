// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from "vitest";
import {
  BASE_CURRENCIES,
  SUPPORTED_LOCALES,
  baseCurrencySchema,
  localeSchema,
  matchLocale,
} from "./profile";

describe("matchLocale", () => {
  it("keeps a supported tag", () => {
    expect(matchLocale("de-AT")).toBe("de-AT");
  });

  it("ignores case and underscores", () => {
    expect(matchLocale("en_gb")).toBe("en-GB");
  });

  it("falls back to the first region with the same language", () => {
    expect(matchLocale("en-AU")).toBe("en-IE");
    expect(matchLocale("hr")).toBe("hr-HR");
    expect(matchLocale("de-CH")).toBe("de-DE");
  });

  it("falls back to Croatia for an unknown language or nothing at all", () => {
    expect(matchLocale("ja-JP")).toBe("hr-HR");
    expect(matchLocale("")).toBe("hr-HR");
    expect(matchLocale(undefined)).toBe("hr-HR");
  });
});

describe("profile schemas", () => {
  it("accept every listed value", () => {
    for (const { code } of BASE_CURRENCIES) expect(baseCurrencySchema.parse(code)).toBe(code);
    for (const { tag } of SUPPORTED_LOCALES) expect(localeSchema.parse(tag)).toBe(tag);
  });

  it("reject anything else", () => {
    expect(baseCurrencySchema.safeParse("XYZ").success).toBe(false);
    expect(baseCurrencySchema.safeParse("eur").success).toBe(false);
    expect(localeSchema.safeParse("fr-FR").success).toBe(false);
  });

  it("every listed region is one Intl can format", () => {
    for (const { tag } of SUPPORTED_LOCALES) {
      expect(Intl.NumberFormat.supportedLocalesOf([tag])).toEqual([tag]);
    }
  });
});
