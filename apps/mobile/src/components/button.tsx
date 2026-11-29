// SPDX-License-Identifier: AGPL-3.0-only
import { ActivityIndicator, Pressable, Text } from "react-native";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  loading?: boolean;
  disabled?: boolean;
}

/** Design system §8.1: 48 px high, radius md, one primary per screen. */
export function Button({ label, onPress, variant = "primary", loading = false, disabled = false }: ButtonProps) {
  const inactive = disabled || loading;
  const container =
    variant === "primary"
      ? "bg-action-primary-bg active:bg-action-primary-bg-pressed"
      : "bg-action-secondary-bg border-[1.5px] border-action-secondary-border active:bg-sunken";
  const text = variant === "primary" ? "text-action-primary-text" : "text-action-secondary-text";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className={`h-12 flex-row items-center justify-center rounded-md px-5 ${inactive ? "bg-sunken" : container}`}
    >
      {loading ? (
        <ActivityIndicator />
      ) : (
        <Text className={`font-sans-semibold text-base ${inactive ? "text-disabled" : text}`}>{label}</Text>
      )}
    </Pressable>
  );
}
