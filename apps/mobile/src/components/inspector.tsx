// SPDX-License-Identifier: AGPL-3.0-only
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Detail, DetailHeader } from "./detail";

/** Design system §8.3: on Expanded and Wide, a detail sits in a 360 px pane on the right. */
export function Inspector({ title, content, onClose }: Detail) {
  const insets = useSafeAreaInsets();
  return (
    <View
      role="complementary"
      accessibilityLabel={title}
      className="w-90 border-l border-subtle bg-surface"
      style={{ paddingTop: insets.top + 12, paddingRight: insets.right }}
    >
      <DetailHeader title={title} onClose={onClose} />
      <ScrollView contentContainerClassName="gap-4 px-5 pb-8 pt-2">{content}</ScrollView>
    </View>
  );
}
