// SPDX-License-Identifier: AGPL-3.0-only
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/button";

/** Placeholder for the quick-add sheet (Phase 2, F-EXP-02). */
export default function QuickAddScreen() {
  return (
    <View className="flex-1 gap-4 bg-raised p-6">
      <Text accessibilityRole="header" className="font-heading text-[1.375rem] text-primary">
        Add transaction
      </Text>
      <Text className="font-sans text-[0.9375rem] text-body">
        Quick add arrives with expense tracking in Phase 2.
      </Text>
      <Button label="Close" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}
