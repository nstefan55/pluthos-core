// SPDX-License-Identifier: AGPL-3.0-only
import { CircleAlert, CircleCheck, CircleMinus, Info, type LucideIcon, TriangleAlert } from "lucide-react-native";
import { Text, View } from "react-native";
import { Icon } from "./icon";

export type StatusTone = "positive" | "neutral" | "warning" | "negative" | "info";

/**
 * Each status tone's tint, text colour and icon (design system §4.4), shared by the pill and the
 * banner. Full class names, so Tailwind finds them in the source (no string building).
 */
export const STATUS_TONES: Record<StatusTone, { box: string; text: string; icon: LucideIcon }> = {
  positive: { box: "bg-status-positive-bg", text: "text-status-positive-text", icon: CircleCheck },
  neutral: { box: "bg-status-neutral-bg", text: "text-status-neutral-text", icon: CircleMinus },
  warning: { box: "bg-status-warning-bg", text: "text-status-warning-text", icon: TriangleAlert },
  negative: { box: "bg-status-negative-bg", text: "text-status-negative-text", icon: CircleAlert },
  info: { box: "bg-status-info-bg", text: "text-status-info-text", icon: Info },
};

interface StatusPillProps {
  tone: StatusTone;
  label: string;
}

/** Design system §8.2: a 24 px pill, status text on its tint, always with an icon (never colour alone). */
export function StatusPill({ tone, label }: StatusPillProps) {
  const { box, text, icon } = STATUS_TONES[tone];
  return (
    <View className={`h-6 flex-row items-center gap-1 self-start rounded-full px-2.5 ${box}`}>
      <Icon icon={icon} size={16} color={`status-${tone}-text`} />
      <Text className={`font-sans-semibold text-[0.75rem] ${text}`}>{label}</Text>
    </View>
  );
}
