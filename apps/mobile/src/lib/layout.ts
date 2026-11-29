// SPDX-License-Identifier: AGPL-3.0-only
import { breakpoint } from "@pluthos/design/theme";
import { useWindowDimensions } from "react-native";

/** The four window classes of design system §6.2. Only the arrangement differs between them. */
export type LayoutClass = "compact" | "medium" | "expanded" | "wide";

export function layoutClass(width: number): LayoutClass {
  if (width >= breakpoint.wide) return "wide";
  if (width >= breakpoint.expanded) return "expanded";
  if (width >= breakpoint.medium) return "medium";
  return "compact";
}

/**
 * The current window class, for choices a class name cannot make (which navigation to render).
 * Styling that only changes by size uses Uniwind's `md:` / `lg:` / `xl:`, which share these values.
 */
export function useLayoutClass(): LayoutClass {
  const { width } = useWindowDimensions();
  return layoutClass(width);
}
