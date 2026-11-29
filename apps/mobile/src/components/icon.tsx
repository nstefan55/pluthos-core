// SPDX-License-Identifier: AGPL-3.0-only
import type { LucideIcon } from "lucide-react-native";
import { useCSSVariable } from "uniwind";

type StatusTone = "positive" | "neutral" | "warning" | "negative" | "info";
export type ColorToken =
  | "primary"
  | "body"
  | "muted"
  | "link"
  | "on-brand"
  | "action-primary-text"
  | `status-${StatusTone}-text`;

interface IconProps {
  icon: LucideIcon;
  size?: 16 | 20 | 24;
  color?: ColorToken;
  /** Lucide has no filled set: the active state fills the icon's closed shapes (decision D3). */
  filled?: boolean;
}

/** The one place icons get their size, colour and filled state. */
export function Icon({ icon: Glyph, size = 24, color = "body", filled = false }: IconProps) {
  const value = useCSSVariable(`--color-${color}`);
  const resolved = typeof value === "string" ? value : undefined;
  return (
    <Glyph
      size={size}
      color={resolved}
      strokeWidth={2}
      fill={filled ? resolved : "none"}
      aria-hidden
    />
  );
}
