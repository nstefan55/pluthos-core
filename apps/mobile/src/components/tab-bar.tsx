// SPDX-License-Identifier: AGPL-3.0-only
import { type Href, router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import {
  ChartPie,
  Ellipsis,
  LayoutDashboard,
  type LucideIcon,
  Plus,
  ReceiptText,
  Wallet,
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLayoutClass } from "@/lib/layout";
import { Icon } from "./icon";

export const TABS: readonly { name: string; label: string; icon: LucideIcon; href: Href }[] = [
  { name: "index", label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "expenses", label: "Expenses", icon: ReceiptText, href: "/expenses" },
  { name: "budget", label: "Budget", icon: Wallet, href: "/budget" },
  { name: "portfolio", label: "Portfolio", icon: ChartPie, href: "/portfolio" },
  { name: "more", label: "More", icon: Ellipsis, href: "/more" },
];

/** Which tab a path belongs to; the settings screens belong to More. Null for a sheet. */
export function tabForPath(pathname: string): string | null {
  if (pathname === "/") return "index";
  if (pathname.startsWith("/settings")) return "more";
  const first = pathname.split("/")[1];
  return TABS.some((tab) => tab.name === first) ? (first ?? null) : null;
}

/**
 * The floating glass tab bar with the quick-add "+" at its right end
 * (decision "Quick-add button position", revised 2026-11-23). Phones only: from Medium up the
 * app shell shows the side rail or the sidebar instead.
 */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const layout = useLayoutClass();
  const activeName = state.routes[state.index]?.name;
  if (layout !== "compact") return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 items-center px-3"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View
        accessibilityRole="tablist"
        className="h-16 w-full max-w-[32rem] flex-row items-center rounded-full border border-subtle bg-raised/90 pl-2 pr-1.5 shadow-md"
      >
        {TABS.map((tab) => {
          const route = state.routes.find((r) => r.name === tab.name);
          if (!route) return null;
          const focused = activeName === tab.name;
          return (
            <Pressable
              key={tab.name}
              accessibilityRole="tab"
              aria-selected={focused}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              className="h-full min-w-11 flex-1 items-center justify-center gap-0.5"
            >
              <Icon icon={tab.icon} color={focused ? "primary" : "muted"} filled={focused} />
              <Text
                className={`text-[0.625rem] ${focused ? "font-sans-semibold text-primary" : "font-sans-medium text-muted"}`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          onPress={() => router.push("/quick-add")}
          className="ml-1 h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-action-primary-bg active:bg-action-primary-bg-pressed"
        >
          <Icon icon={Plus} color="action-primary-text" />
        </Pressable>
      </View>
    </View>
  );
}
