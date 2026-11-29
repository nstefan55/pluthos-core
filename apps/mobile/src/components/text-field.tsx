// SPDX-License-Identifier: AGPL-3.0-only
import { useId } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";
import { useCSSVariable } from "uniwind";

interface TextFieldProps extends Omit<TextInputProps, "className"> {
  label: string;
  error?: string | undefined;
}

/** Design system §8.1: label above, 48 px field, error as text (never colour alone). */
export function TextField({ label, error, ...input }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const placeholder = useCSSVariable("--color-muted");
  return (
    <View className="gap-1.5">
      <Text nativeID={id} className="font-sans text-[0.8125rem] text-muted">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        aria-labelledby={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        placeholderTextColor={typeof placeholder === "string" ? placeholder : undefined}
        className={`h-12 rounded-md border-[1.5px] bg-surface px-4 font-sans text-[0.9375rem] text-body ${
          error ? "border-status-negative-solid" : "border-strong focus:border-focus"
        }`}
        {...input}
      />
      {error ? (
        <Text nativeID={errorId} role="alert" className="font-sans text-[0.8125rem] text-status-negative-text">
          ⚠ {error}
        </Text>
      ) : null}
    </View>
  );
}
