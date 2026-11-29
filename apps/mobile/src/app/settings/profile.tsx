// SPDX-License-Identifier: AGPL-3.0-only
import {
  BASE_CURRENCIES,
  type BaseCurrency,
  DEFAULT_BASE_CURRENCY,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  baseCurrencySchema,
  currencyCode,
  formatMoney,
  localeSchema,
  money,
} from "@pluthos/domain";
import { CircleCheck } from "lucide-react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/button";
import { ChoiceList } from "@/components/choice-list";
import { Icon } from "@/components/icon";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { TextField } from "@/components/text-field";
import { authClient, useSession } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

const CURRENCY_CHOICES = BASE_CURRENCIES.map((currency) => ({
  value: currency.code,
  label: currency.label,
  detail: currency.code,
}));
const LOCALE_CHOICES = SUPPORTED_LOCALES.map((locale) => ({ value: locale.tag, label: locale.label }));
// A sample for the preview only; never stored.
const SAMPLE_MINOR_UNITS = 123456n;

/** F-SEC-01: name, base currency and region, with a preview of how amounts and dates will look. */
export default function ProfileScreen() {
  const { data: session } = useSession();
  const user = session?.user;
  const savedCurrency = baseCurrencySchema.catch(DEFAULT_BASE_CURRENCY).parse(user?.baseCurrency);
  const savedLocale = localeSchema.catch(DEFAULT_LOCALE).parse(user?.locale);

  const [name, setName] = useState(user?.name ?? "");
  const [currency, setCurrency] = useState<BaseCurrency>(savedCurrency);
  const [locale, setLocale] = useState<SupportedLocale>(savedLocale);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const changed = name.trim() !== user?.name || currency !== savedCurrency || locale !== savedLocale;

  async function save() {
    setSaving(true);
    setError("");
    setSaved(false);
    const { error: failure } = await authClient.updateUser({ name: name.trim(), baseCurrency: currency, locale });
    setSaving(false);
    if (failure) setError(authErrorMessage(failure));
    else setSaved(true);
  }

  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  const sampleAmount = formatMoney(money(SAMPLE_MINOR_UNITS, currencyCode(currency)), locale);
  const sampleDate = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date());

  return (
    <Screen title="Profile" back={{ label: "More", fallback: "/more" }}>
      <TextField label="Name" value={name} onChangeText={edit(setName)} autoComplete="name" textContentType="name" />

      <Section title="Base currency" description="Totals across your wallets are shown in this currency.">
        <ChoiceList label="Base currency" choices={CURRENCY_CHOICES} selected={currency} onSelect={edit(setCurrency)} />
      </Section>

      <Section title="Region" description="Decides how amounts and dates are written. The app stays in English.">
        <ChoiceList label="Region" choices={LOCALE_CHOICES} selected={locale} onSelect={edit(setLocale)} />
      </Section>

      <View accessibilityLabel="Preview" className="gap-1 rounded-lg border border-subtle bg-surface p-4">
        <Text className="font-sans-semibold text-[0.75rem] uppercase tracking-[0.06em] text-muted">Preview</Text>
        <Text className="font-sans-semibold text-base text-primary tabular-nums">{sampleAmount}</Text>
        <Text className="font-sans text-[0.9375rem] text-body">{sampleDate}</Text>
      </View>

      <View className="gap-2">
        <Button label="Save changes" onPress={save} loading={saving} disabled={!changed || name.trim() === ""} />
        {error ? (
          <Text role="alert" className="font-sans text-[0.8125rem] text-status-negative-text">
            ⚠ {error}
          </Text>
        ) : null}
        {saved && !changed ? (
          <View role="status" className="flex-row items-center gap-1.5">
            <Icon icon={CircleCheck} size={16} color="status-positive-text" />
            <Text className="font-sans text-[0.8125rem] text-status-positive-text">Saved</Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
