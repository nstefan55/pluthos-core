// SPDX-License-Identifier: AGPL-3.0-only
import type { LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";
import { Icon } from "./icon";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: string;
}

/** Design system §8.3: an icon, one sentence and (later) one action. */
export function EmptyState({ icon, title, body }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 rounded-lg border border-subtle bg-surface px-6 py-10">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-sunken">
        <Icon icon={icon} color="muted" />
      </View>
      <Text className="text-center font-heading-bold text-[1.0625rem] text-primary">{title}</Text>
      <Text className="max-w-[22rem] text-center font-sans text-[0.9375rem] text-muted">{body}</Text>
    </View>
  );
}
