// SPDX-License-Identifier: AGPL-3.0-only
import { minorUnitDigits } from "./currency";
import { type Money, toMajorString } from "./money";

/** Intl's decimal-string overload (ECMA-402 NumberFormat v3), missing from the ES2022 lib types. */
type FormatDecimalString = (value: string) => string;

/**
 * An amount written for people, e.g. "1.234,56 €" under hr-HR (design system §5.4). The amount
 * goes to Intl as a decimal string, so it never passes through a float; an engine without the
 * string overload coerces it to a number, which is exact for any realistic amount.
 */
export function formatMoney(value: Money, locale: string): string {
  const digits = minorUnitDigits(value.currency);
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: value.currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const format = formatter.format.bind(formatter) as unknown as FormatDecimalString;
  return format(toMajorString(value));
}
