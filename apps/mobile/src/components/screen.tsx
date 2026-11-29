// SPDX-License-Identifier: AGPL-3.0-only
import { useNetworkState } from "expo-network";
import { type Href, router } from "expo-router";
import { ChevronLeft, Plus, Search } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLayoutClass } from "@/lib/layout";
import { Banner } from "./banner";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import type { Detail } from "./detail";
import { Icon } from "./icon";
import { Inspector } from "./inspector";

interface ScreenProps {
  title: string;
  /** For a pushed screen: where "back" goes when there is no history (a reload on the web). */
  back?: { label: string; fallback: Href };
  /** Shown as the inspector on desktop and as a bottom sheet on smaller screens. */
  detail?: Detail | null;
  children: ReactNode;
}

/**
 * Every tab: the top bar (design system §6.3), the offline banner when there is no connection, a
 * screen title, and on phones room at the bottom for the floating tab bar. A `detail` opens in
 * the inspector pane on desktop and as a bottom sheet on phones and tablets.
 */
export function Screen({ title, back, detail, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const layout = useLayoutClass();
  const desktop = layout === "expanded" || layout === "wide";
  const network = useNetworkState();
  const offline = network.isConnected === false || network.isInternetReachable === false;
  return (
    <View className="flex-1 flex-row bg-app">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + (layout === "compact" ? 112 : 32),
        }}
      >
        <View className="mx-auto w-full max-w-[75rem] gap-6 px-5 md:px-6 lg:px-8">
          <TopBar desktop={desktop} />
          {offline ? (
            <Banner tone="neutral" message="You're offline. Pluthos can't load or save anything until you're back online." />
          ) : null}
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
          <Text accessibilityRole="header" className="font-heading text-[1.75rem] text-primary lg:text-[2rem]">
            {title}
          </Text>
          {children}
        </View>
      </ScrollView>
      {detail && desktop ? <Inspector {...detail} /> : null}
      {detail && !desktop ? <BottomSheet {...detail} /> : null}
    </View>
  );
}

/** Search, and on desktop "Add transaction", because the "+" lives in the tab bar or the rail on smaller screens. */
function TopBar({ desktop }: { desktop: boolean }) {
  return (
    <View className="flex-row items-center gap-3">
      <View
        accessibilityRole="search"
        className="h-12 flex-1 flex-row items-center gap-3 rounded-md border border-subtle bg-surface px-4 lg:max-w-[32.5rem]"
      >
        <Icon icon={Search} size={20} color="muted" />
        <Text className="font-sans text-[0.9375rem] text-muted">Search…</Text>
      </View>
      {desktop ? (
        <View className="ml-auto">
          <Button label="Add transaction" icon={Plus} onPress={() => router.push("/quick-add")} />
        </View>
      ) : null}
    </View>
  );
}
