import React from "react";
import { Text, View } from "react-native";
import CelPressable from "@/components/ui/CelPressable";
import { COLORS } from "@/constants";
import { hapticLight } from "@/utils/haptics";

export interface Option<T> {
  label: string;
  value: T;
}

interface OptionGroupProps<T> {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Optional icon above each label. */
  renderIcon?: (option: Option<T>, selected: boolean) => React.ReactNode;
  className?: string;
  buttonClassName?: string;
  textClassName?: string;
}

/** A row of mutually exclusive cel pill buttons (segmented control). */
export default function OptionGroup<T extends string | number>({
  options,
  value,
  onChange,
  renderIcon,
  className = "flex-row gap-2",
  buttonClassName = "flex-1 py-2.5 rounded-xl",
  textClassName = "text-xs font-black",
}: OptionGroupProps<T>) {
  return (
    <View className={className} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <CelPressable
            key={String(option.value)}
            onPress={() => {
              hapticLight();
              onChange(option.value);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={{
              backgroundColor: selected ? COLORS.primary : COLORS.white,
            }}
            className={`items-center ${buttonClassName}`}
          >
            {renderIcon?.(option, selected)}
            <Text
              style={{ color: selected ? COLORS.white : COLORS.line }}
              className={`${renderIcon ? "mt-1 " : ""}${textClassName}`}
            >
              {option.label}
            </Text>
          </CelPressable>
        );
      })}
    </View>
  );
}
