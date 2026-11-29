// SPDX-License-Identifier: AGPL-3.0-only
import { type Href, router } from "expo-router";
import { type LucideIcon, PanelLeftClose, Settings } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icon";
import { TABS } from "./tab-bar";
import { Wordmark } from "./wordmark";

interface SidebarProps {
  activeTab: string | null;
  onCollapse: () => void;
}

/**
 * Expanded and Wide (desktop): the 264 px sidebar of design system §6.2 and the "Dashboard, web"
 * design. The four main tabs, then the More group. The account and its wallets join it in Phase 2.
 */
export function Sidebar({ activeTab, onCollapse }: SidebarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="w-66 gap-5 border-r border-subtle px-4 pb-6"
      style={{ paddingTop: insets.top + 24, paddingLeft: insets.left + 16 }}
    >
      <View className="h-11 flex-row items-center justify-between pl-3">
        <Wordmark height={24} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Collapse sidebar"
          onPress={onCollapse}
          className="h-11 w-11 items-center justify-center rounded-full active:bg-sunken"
        >
          <Icon icon={PanelLeftClose} color="muted" />
        </Pressable>
      </View>
      <View accessibilityRole="tablist" accessibilityLabel="Main" className="gap-0.5">
        {TABS.filter((tab) => tab.name !== "more").map((tab) => (
          <SidebarItem
            key={tab.name}
            label={tab.label}
            icon={tab.icon}
            href={tab.href}
            focused={activeTab === tab.name}
          />
        ))}
      </View>
      <View className="gap-2">
        <Text accessibilityRole="header" className="px-3 font-sans-semibold text-[0.75rem] text-muted">
          More
        </Text>
        <View accessibilityRole="tablist" accessibilityLabel="More" className="gap-0.5">
          <SidebarItem label="Settings" icon={Settings} href="/more" focused={activeTab === "more"} />
        </View>
      </View>
    </View>
  );
}

interface SidebarItemProps {
  label: string;
  icon: LucideIcon;
  href: Href;
  focused: boolean;
}

/** The current item has a surface background, a filled icon and a bolder label: never colour alone. */
function SidebarItem({ label, icon, href, focused }: SidebarItemProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      aria-selected={focused}
      accessibilityLabel={label}
      onPress={() => {
        if (!focused) router.navigate(href);
      }}
      className={`h-11 flex-row items-center gap-3 rounded-sm border px-3 ${focused ? "border-subtle bg-surface" : "border-transparent active:bg-sunken"}`}
    >
      <Icon icon={icon} size={20} color={focused ? "primary" : "body"} filled={focused} />
      <Text
        className={`text-[0.9375rem] ${focused ? "font-sans-semibold text-primary" : "font-sans-medium text-body"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
