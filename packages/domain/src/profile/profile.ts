// SPDX-License-Identifier: AGPL-3.0-only
import { z } from "zod";

/**
 * Profile preferences (F-SEC-01). The lists are fixed so the server can reject anything else
 * and every client offers the same choices. Labels are English until the app is translated.
 */

/** Base currencies offered in the profile: the euro area first, then the EU and nearby markets. */
export const BASE_CURRENCIES = [
  { code: "EUR", label: "Euro" },
  { code: "USD", label: "US dollar" },
  { code: "GBP", label: "British pound" },
  { code: "CHF", label: "Swiss franc" },
  { code: "PLN", label: "Polish złoty" },
  { code: "CZK", label: "Czech koruna" },
  { code: "HUF", label: "Hungarian forint" },
  { code: "RON", label: "Romanian leu" },
  { code: "SEK", label: "Swedish krona" },
  { code: "DKK", label: "Danish krone" },
  { code: "NOK", label: "Norwegian krone" },
  { code: "BAM", label: "Bosnia and Herzegovina convertible mark" },
  { code: "RSD", label: "Serbian dinar" },
] as const;

/** Regions decide how numbers and dates are written (`Intl`), not the app's language. */
export const SUPPORTED_LOCALES = [
  { tag: "hr-HR", label: "Croatian (Croatia)" },
  { tag: "en-IE", label: "English (Ireland)" },
  { tag: "en-GB", label: "English (United Kingdom)" },
  { tag: "en-US", label: "English (United States)" },
  { tag: "de-DE", label: "German (Germany)" },
  { tag: "de-AT", label: "German (Austria)" },
  { tag: "it-IT", label: "Italian (Italy)" },
  { tag: "sl-SI", label: "Slovenian (Slovenia)" },
] as const;

export type BaseCurrency = (typeof BASE_CURRENCIES)[number]["code"];
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]["tag"];

export const DEFAULT_BASE_CURRENCY: BaseCurrency = "EUR";
/** Croatia is the home market (project overview §1). */
export const DEFAULT_LOCALE: SupportedLocale = "hr-HR";

const currencyCodes = BASE_CURRENCIES.map((currency) => currency.code) as [BaseCurrency, ...BaseCurrency[]];
const localeTags = SUPPORTED_LOCALES.map((locale) => locale.tag) as [SupportedLocale, ...SupportedLocale[]];

export const baseCurrencySchema = z.enum(currencyCodes, { error: "Choose one of the listed currencies." });
export const localeSchema = z.enum(localeTags, { error: "Choose one of the listed regions." });

/**
 * Best supported region for a device locale such as "en-AU" or "hr": the exact tag first, then
 * the first listed region with the same language, then the default.
 */
export function matchLocale(deviceTag: string | null | undefined): SupportedLocale {
  if (!deviceTag) return DEFAULT_LOCALE;
  const wanted = deviceTag.replace("_", "-").toLowerCase();
  const exact = localeTags.find((tag) => tag.toLowerCase() === wanted);
  if (exact) return exact;
  const language = wanted.split("-")[0];
  return localeTags.find((tag) => tag.toLowerCase().split("-")[0] === language) ?? DEFAULT_LOCALE;
}
