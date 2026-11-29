// SPDX-License-Identifier: AGPL-3.0-only
import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";

/**
 * Something a screen shows beside or over itself: a transaction, "how is this calculated".
 * A screen passes it to `Screen`, which shows it as a bottom sheet or the inspector by window
 * class (design system §8.3), so no screen chooses between them.
 */
export interface Detail {
  title: string;
  content: ReactNode;
  onClose: () => void;
}

/** The title row shared by the bottom sheet and the inspector. */
export function DetailHeader({ title, onClose }: Pick<Detail, "title" | "onClose">) {
  return (
    <View className="flex-row items-center gap-3 pl-5 pr-2">
      <Text accessibilityRole="header" className="flex-1 font-heading-bold text-[1.0625rem] text-primary">
        {title}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={onClose}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-sunken"
      >
        <Icon icon={X} color="muted" />
      </Pressable>
    </View>
  );
}
