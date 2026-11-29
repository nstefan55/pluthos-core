// SPDX-License-Identifier: AGPL-3.0-only
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";

interface ListRowProps {
  title: string;
  subtitle?: string | undefined;
  icon?: LucideIcon;
  /** Shown at the right end, before the chevron: a value, a pill or a button. */
  trailing?: ReactNode;
  onPress?: () => void;
}

/** Design system §8.2: at least 56 px, 16 px sides, title and caption, chevron when it opens something. */
export function ListRow({ title, subtitle, icon, trailing, onPress }: ListRowProps) {
  const content = (
    <>
      {icon ? (
        <View className="h-9 w-9 items-center justify-center rounded-full bg-sunken">
          <Icon icon={icon} size={20} color="primary" />
        </View>
      ) : null}
      <View className="flex-1 gap-0.5">
        <Text className="font-sans-semibold text-base text-primary">{title}</Text>
        {subtitle ? <Text className="font-sans text-[0.8125rem] text-muted">{subtitle}</Text> : null}
      </View>
      {trailing}
      {onPress ? <Icon icon={ChevronRight} size={20} color="muted" /> : null}
    </>
  );
  const row = "min-h-14 flex-row items-center gap-3 px-4 py-2";
  if (!onPress) return <View className={row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      className={`${row} active:bg-sunken`}
    >
      {content}
    </Pressable>
  );
}
