// SPDX-License-Identifier: AGPL-3.0-only
import { router } from "expo-router";
import { PanelLeftOpen, Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icon";
import { TABS } from "./tab-bar";

interface SideRailProps {
  activeTab: string | null;
  /**
   * On desktop the rail is the collapsed sidebar: this opens the sidebar again, and the "+" is left
   * out because the top bar already has "Add transaction".
   */
  onExpand?: () => void;
}

/** Medium (tablet): the tab bar as a 72 px rail, the quick-add "+" at its top (design system §6.2, §6.3). */
export function SideRail({ activeTab, onExpand }: SideRailProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="w-18 items-center gap-2 border-r border-subtle pb-4"
      style={{ paddingTop: insets.top + 12, paddingLeft: insets.left }}
    >
      {onExpand ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Expand sidebar"
          onPress={onExpand}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-sunken"
        >
          <Icon icon={PanelLeftOpen} color="muted" />
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          onPress={() => router.push("/quick-add")}
          className="mb-2 h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-action-primary-bg active:bg-action-primary-bg-pressed"
        >
          <Icon icon={Plus} color="action-primary-text" />
        </Pressable>
      )}
      <View accessibilityRole="tablist" accessibilityLabel="Main" className="w-full gap-1">
        {TABS.map((tab) => {
          const focused = activeTab === tab.name;
          return (
            <Pressable
              key={tab.name}
              accessibilityRole="tab"
              aria-selected={focused}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!focused) router.navigate(tab.href);
              }}
              className="h-14 items-center justify-center gap-0.5"
            >
              <View
                className={`h-8 w-14 items-center justify-center rounded-full border ${focused ? "border-subtle bg-surface" : "border-transparent"}`}
              >
                <Icon icon={tab.icon} color={focused ? "primary" : "muted"} filled={focused} />
              </View>
              <Text
                className={`text-[0.625rem] ${focused ? "font-sans-semibold text-primary" : "font-sans-medium text-muted"}`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
