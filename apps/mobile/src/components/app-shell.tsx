// SPDX-License-Identifier: AGPL-3.0-only
import { usePathname } from "expo-router";
import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { useLayoutClass } from "@/lib/layout";
import { SideRail } from "./side-rail";
import { Sidebar } from "./sidebar";
import { tabForPath } from "./tab-bar";

interface AppShellProps {
  signedIn: boolean;
  children: ReactNode;
}

/**
 * Navigation by window class (design system §6.2): the tab bar on phones (drawn by the tabs
 * layout), the side rail on tablets, the sidebar on desktop. It sits beside the whole stack, so it
 * stays in place on the settings screens. The tree has the same shape in every class, so resizing
 * the window never remounts the navigator.
 */
export function AppShell({ signedIn, children }: AppShellProps) {
  const layout = useLayoutClass();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  // A sheet (quick add) has no tab of its own: keep the tab underneath it marked.
  const current = tabForPath(pathname);
  const [lastTab, setLastTab] = useState(current);
  if (current && current !== lastTab) setLastTab(current);
  const activeTab = current ?? lastTab;

  let nav: ReactNode = null;
  if (signedIn && layout === "medium") {
    nav = <SideRail activeTab={activeTab} />;
  } else if (signedIn && layout !== "compact") {
    nav = collapsed ? (
      <SideRail activeTab={activeTab} onExpand={() => setCollapsed(false)} />
    ) : (
      <Sidebar activeTab={activeTab} onCollapse={() => setCollapsed(true)} />
    );
  }

  return (
    <View className="flex-1 flex-row bg-app">
      {nav}
      <View className="flex-1">{children}</View>
    </View>
  );
}
