// SPDX-License-Identifier: AGPL-3.0-only
import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { type ColorToken, Icon } from "./icon";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "text";
  /** A leading icon, e.g. the "+" of "Add transaction". */
  icon?: LucideIcon;
  /** Spoken label when the visible one needs context, e.g. which device "Sign out" acts on. */
  accessibilityLabel?: string;
  loading?: boolean;
  disabled?: boolean;
}

const ICON_COLOR: Record<NonNullable<ButtonProps["variant"]>, ColorToken> = {
  primary: "action-primary-text",
  secondary: "primary",
  text: "link",
};

/** Design system §8.1: 48 px high, radius md, one primary per screen; "text" is the 44 px link-style button. */
export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  accessibilityLabel,
  icon,
}: ButtonProps) {
  const inactive = disabled || loading;
  const container = {
    primary: "h-12 px-5 bg-action-primary-bg active:bg-action-primary-bg-pressed",
    secondary: "h-12 px-5 bg-action-secondary-bg border-[1.5px] border-action-secondary-border active:bg-sunken",
    text: "min-h-11 px-2 active:bg-sunken",
  }[variant];
  const text = {
    primary: "text-action-primary-text",
    secondary: "text-action-secondary-text",
    text: "text-link",
  }[variant];
  const inactiveBox = variant === "text" ? "min-h-11 px-2" : "h-12 px-5 bg-sunken";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-disabled={inactive}
      aria-busy={loading}
      disabled={inactive}
      onPress={onPress}
      className={`flex-row items-center justify-center gap-2 rounded-md ${inactive ? inactiveBox : container}`}
    >
      {loading ? (
        <ActivityIndicator />
      ) : (
        <>
          {icon && !inactive ? <Icon icon={icon} size={20} color={ICON_COLOR[variant]} /> : null}
          <Text className={`font-sans-semibold text-base ${inactive ? "text-disabled" : text}`}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}
