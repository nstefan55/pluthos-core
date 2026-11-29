// SPDX-License-Identifier: AGPL-3.0-only
import { z } from "zod";
import { currencyCodeSchema, minorUnitDigits, type CurrencyCode } from "./currency";
import { divideHalfEven, parseDecimal, pow10 } from "./decimal";

/**
 * An amount of money in integer minor units (cents for EUR) plus its currency.
 * Never a float: every calculation stays in bigint.
 */
export interface Money {
  readonly amount: bigint;
  readonly currency: CurrencyCode;
}

export class CurrencyMismatchError extends Error {
  constructor(a: CurrencyCode, b: CurrencyCode) {
    super(`Cannot combine ${a} with ${b}; convert first`);
    this.name = "CurrencyMismatchError";
  }
}

export function money(amount: bigint, currency: CurrencyCode): Money {
  return { amount, currency };
}

export function zero(currency: CurrencyCode): Money {
  return money(0n, currency);
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) throw new CurrencyMismatchError(a.currency, b.currency);
}

export function add(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount + b.amount, a.currency);
}

export function subtract(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(a.amount - b.amount, a.currency);
}

export function negate(a: Money): Money {
  return money(-a.amount, a.currency);
}

export function sum(items: readonly Money[], currency: CurrencyCode): Money {
  return items.reduce((total, item) => add(total, item), zero(currency));
}

export function compare(a: Money, b: Money): -1 | 0 | 1 {
  assertSameCurrency(a, b);
  if (a.amount === b.amount) return 0;
  return a.amount < b.amount ? -1 : 1;
}

export function isZero(a: Money): boolean {
  return a.amount === 0n;
}

export function isNegative(a: Money): boolean {
  return a.amount < 0n;
}

/**
 * Parse a decimal string in major units ("12.34") into Money.
 * Refuses more decimal places than the currency has, rather than rounding silently.
 */
export function fromMajor(input: string, currency: CurrencyCode): Money {
  const digits = minorUnitDigits(currency);
  const decimal = parseDecimal(input);
  if (decimal.scale > digits) {
    throw new RangeError(`${currency} has ${digits} decimal places; got "${input}"`);
  }
  return money(decimal.coefficient * pow10(digits - decimal.scale), currency);
}

/** Format as a plain decimal string in major units, e.g. "-12.30". */
export function toMajorString(value: Money): string {
  const digits = minorUnitDigits(value.currency);
  const negative = value.amount < 0n;
  const absolute = (negative ? -value.amount : value.amount).toString().padStart(digits + 1, "0");
  const whole = absolute.slice(0, absolute.length - digits);
  const fraction = digits > 0 ? `.${absolute.slice(-digits)}` : "";
  return `${negative ? "-" : ""}${whole}${fraction}`;
}

/**
 * Convert at an exact decimal rate ("1.0856" means 1 unit of `from` = 1.0856 `to`).
 * Rounds half to even in the target currency's minor unit. The caller stores the
 * rate and its date alongside the result (F-ACC-04).
 */
export function convert(value: Money, rate: string, to: CurrencyCode): Money {
  const parsed = parseDecimal(rate);
  if (parsed.coefficient <= 0n) throw new RangeError(`FX rate must be positive, got "${rate}"`);
  const fromDigits = minorUnitDigits(value.currency);
  const toDigits = minorUnitDigits(to);
  const numerator = value.amount * parsed.coefficient * pow10(toDigits);
  const denominator = pow10(parsed.scale) * pow10(fromDigits);
  return money(divideHalfEven(numerator, denominator), to);
}

/**
 * Split an amount by whole-number weights without losing a minor unit.
 * Leftover units go to the largest remainders first (ties: earliest share).
 * Used for transaction splits.
 */
export function allocate(value: Money, weights: readonly number[]): Money[] {
  if (weights.length === 0) throw new RangeError("Need at least one weight");
  if (weights.some((w) => !Number.isInteger(w) || w < 0)) {
    throw new RangeError("Weights must be non-negative integers");
  }
  const total = weights.reduce((a, b) => a + b, 0);
  if (total === 0) throw new RangeError("Weights must not all be zero");

  const bigTotal = BigInt(total);
  const negative = value.amount < 0n;
  const absolute = negative ? -value.amount : value.amount;

  const shares = weights.map((w) => (absolute * BigInt(w)) / bigTotal);
  const remainders = weights.map((w, i) => ({ i, r: (absolute * BigInt(w)) % bigTotal }));
  let leftover = absolute - shares.reduce((a, b) => a + b, 0n);

  remainders.sort((a, b) => (a.r === b.r ? a.i - b.i : a.r > b.r ? -1 : 1));
  for (const { i } of remainders) {
    if (leftover === 0n) break;
    shares[i] = (shares[i] ?? 0n) + 1n;
    leftover -= 1n;
  }
  return shares.map((share) => money(negative ? -share : share, value.currency));
}

/** JSON shape: bigint travels as an integer string. */
export const moneySchema = z
  .object({
    amount: z.string().regex(/^-?\d+$/, "Amount must be an integer number of minor units"),
    currency: currencyCodeSchema,
  })
  .transform(({ amount, currency }) => money(BigInt(amount), currency));

export interface MoneyJson {
  amount: string;
  currency: string;
}

export function toJson(value: Money): MoneyJson {
  return { amount: value.amount.toString(), currency: value.currency };
}
