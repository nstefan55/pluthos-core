// SPDX-License-Identifier: AGPL-3.0-only
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";
import { STATUS_TONES, type StatusTone } from "./status-pill";

interface BannerProps {
  tone: StatusTone;
  /** One sentence. */
  message: string;
  action?: { label: string; onPress: () => void };
}

/**
 * Design system §8.2: a strip under the top bar in a status tone, with the tone's icon (never
 * colour alone), one sentence and at most one action. Screen readers hear it as a status update.
 */
export function Banner({ tone, message, action }: BannerProps) {
  const { box, text, icon } = STATUS_TONES[tone];
  return (
    <View role="status" className={`min-h-12 flex-row items-center gap-3 rounded-md py-2 pl-4 pr-2 ${box}`}>
      <Icon icon={icon} size={20} color={`status-${tone}-text`} />
      <Text className={`flex-1 font-sans text-[0.9375rem] ${text}`}>{message}</Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="min-h-11 justify-center rounded-sm px-2 active:opacity-70"
        >
          <Text className={`font-sans-semibold text-[0.9375rem] underline ${text}`}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
