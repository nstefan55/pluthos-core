// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Wordmark } from "./wordmark";

interface AuthFrameProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthFrame({ title, subtitle, children }: AuthFrameProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView className="flex-1 bg-app" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }}
      >
        <View className="mx-auto w-full max-w-[26rem] gap-8 px-5">
          <Wordmark />
          <View className="gap-2">
            <Text accessibilityRole="header" className="font-heading text-[1.75rem] text-primary">
              {title}
            </Text>
            <Text className="font-sans text-base text-body">{subtitle}</Text>
          </View>
          <View className="gap-4">{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
