// SPDX-License-Identifier: AGPL-3.0-only
import { Children, Fragment, type ReactNode } from "react";
import { Text, View } from "react-native";

interface SectionProps {
  title: string;
  /** One sentence under the title, saying what the setting changes. */
  description?: string;
  children: ReactNode;
}

/** A titled card that groups rows, with a hairline between them (design system §8.2). */
export function Section({ title, description, children }: SectionProps) {
  const rows = Children.toArray(children);
  return (
    <View className="gap-2">
      <View className="gap-0.5 px-1">
        <Text accessibilityRole="header" className="font-heading-bold text-[1.0625rem] text-primary">
          {title}
        </Text>
        {description ? <Text className="font-sans text-[0.8125rem] text-muted">{description}</Text> : null}
      </View>
      <View className="overflow-hidden rounded-lg border border-subtle bg-surface">
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View className="ml-4 h-px bg-subtle" /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}
