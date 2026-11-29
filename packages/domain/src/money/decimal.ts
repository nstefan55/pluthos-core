// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A decimal number held exactly as `coefficient / 10^scale`.
 * Used for FX rates, prices and quantities: never a JS float.
 */
export interface Decimal {
  readonly coefficient: bigint;
  readonly scale: number;
}

const DECIMAL_PATTERN = /^(-)?(\d+)(?:\.(\d+))?$/;

export function parseDecimal(input: string): Decimal {
  const match = DECIMAL_PATTERN.exec(input.trim());
  if (!match) {
    throw new RangeError(`Not a decimal number: "${input}"`);
  }
  const [, sign, whole = "0", fraction = ""] = match;
  const digits = BigInt(`${whole}${fraction}`);
  return { coefficient: sign ? -digits : digits, scale: fraction.length };
}

export function pow10(exponent: number): bigint {
  if (!Number.isInteger(exponent) || exponent < 0) {
    throw new RangeError(`Exponent must be a non-negative integer, got ${exponent}`);
  }
  return 10n ** BigInt(exponent);
}

/**
 * Divide two bigints and round half to even (banker's rounding), so repeated
 * conversions don't drift in one direction.
 */
export function divideHalfEven(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) {
    throw new RangeError("Division by zero");
  }
  if (denominator < 0n) {
    return divideHalfEven(-numerator, -denominator);
  }
  const quotient = numerator / denominator; // truncates toward zero
  const remainder = numerator % denominator;
  if (remainder === 0n) return quotient;

  const twiceRemainder = (remainder < 0n ? -remainder : remainder) * 2n;
  const awayFromZero = numerator < 0n ? quotient - 1n : quotient + 1n;
  if (twiceRemainder > denominator) return awayFromZero;
  if (twiceRemainder < denominator) return quotient;
  return quotient % 2n === 0n ? quotient : awayFromZero;
}
