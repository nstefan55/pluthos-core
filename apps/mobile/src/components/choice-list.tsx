// SPDX-License-Identifier: AGPL-3.0-only
import { Circle, CircleCheck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./icon";

export interface Choice<T extends string> {
  value: T;
  label: string;
  detail?: string;
}

interface ChoiceListProps<T extends string> {
  label: string;
  choices: readonly Choice<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

/**
 * A radio group as list rows. The chosen row shows a check icon and a bolder label, so the
 * choice never depends on colour.
 */
export function ChoiceList<T extends string>({ label, choices, selected, onSelect }: ChoiceListProps<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="overflow-hidden rounded-lg border border-subtle bg-surface">
      {choices.map((choice, index) => {
        const checked = choice.value === selected;
        return (
          <Pressable
            key={choice.value}
            accessibilityRole="radio"
            aria-checked={checked}
            accessibilityLabel={choice.detail ? `${choice.label}, ${choice.detail}` : choice.label}
            onPress={() => onSelect(choice.value)}
            className={`min-h-12 flex-row items-center gap-3 px-4 py-2 active:bg-sunken ${
              index > 0 ? "border-t border-subtle" : ""
            } ${checked ? "bg-accent-subtle" : ""}`}
          >
            <Icon icon={checked ? CircleCheck : Circle} size={20} color={checked ? "link" : "muted"} />
            <Text className={`flex-1 text-[0.9375rem] text-primary ${checked ? "font-sans-semibold" : "font-sans"}`}>
              {choice.label}
            </Text>
            {choice.detail ? <Text className="font-mono text-[0.8125rem] text-muted">{choice.detail}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
