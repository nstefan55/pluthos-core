// SPDX-License-Identifier: AGPL-3.0-only
import { z } from "zod";

/** ISO 4217 alphabetic code, e.g. "EUR". */
export type CurrencyCode = string & { readonly __brand: "CurrencyCode" };

export const currencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, "Currency must be a three-letter ISO 4217 code")
  .transform((code) => code as CurrencyCode);

export function currencyCode(code: string): CurrencyCode {
  return currencyCodeSchema.parse(code);
}

// Currencies whose minor unit is not 2 digits. Everything else uses 2.
// Kept explicit rather than read from Intl so every runtime (Hermes, browsers,
// Workers) agrees on the same exponent.
const MINOR_UNIT_EXCEPTIONS: Readonly<Record<string, number>> = {
  BHD: 3,
  BIF: 0,
  CLP: 0,
  DJF: 0,
  GNF: 0,
  IQD: 3,
  ISK: 0,
  JOD: 3,
  JPY: 0,
  KMF: 0,
  KRW: 0,
  KWD: 3,
  LYD: 3,
  OMR: 3,
  PYG: 0,
  RWF: 0,
  TND: 3,
  UGX: 0,
  UYI: 0,
  VND: 0,
  VUV: 0,
  XAF: 0,
  XOF: 0,
  XPF: 0,
};

/** Number of digits after the decimal point for a currency's minor unit. */
export function minorUnitDigits(currency: CurrencyCode): number {
  return MINOR_UNIT_EXCEPTIONS[currency] ?? 2;
}
