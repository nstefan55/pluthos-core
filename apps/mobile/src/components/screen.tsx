// SPDX-License-Identifier: AGPL-3.0-only
import { type Href, router } from "expo-router";
import { ChevronLeft, Search } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icon";

interface ScreenProps {
  title: string;
  /** For a pushed screen: where "back" goes when there is no history (a reload on the web). */
  back?: { label: string; fallback: Href };
  children: ReactNode;
}

/**
 * Every tab: the top search bar (design system §6.3), a screen title, and room at
 * the bottom for the floating tab bar.
 */
export function Screen({ title, back, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-app"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 112 }}
    >
      <View className="mx-auto w-full max-w-[75rem] gap-6 px-5 md:px-6 lg:px-8">
        <View
          accessibilityRole="search"
          className="h-12 flex-row items-center gap-3 rounded-md border border-subtle bg-surface px-4"
        >
          <Icon icon={Search} size={20} color="muted" />
          <Text className="font-sans text-[0.9375rem] text-muted">Search…</Text>
        </View>
        {back ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Back to ${back.label}`}
            onPress={() => (router.canGoBack() ? router.back() : router.replace(back.fallback))}
            className="-mb-4 min-h-11 flex-row items-center gap-1 self-start"
          >
            <Icon icon={ChevronLeft} size={20} color="link" />
            <Text className="font-sans-semibold text-[0.9375rem] text-link">{back.label}</Text>
          </Pressable>
        ) : null}
        <Text accessibilityRole="header" className="font-heading text-[1.75rem] text-primary">
          {title}
        </Text>
        {children}
      </View>
    </ScrollView>
  );
}
