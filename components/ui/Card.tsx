import React from "react";
import { Text, View } from "react-native";
import { CEL_EDGE } from "@/components/ui/CelPressable";

interface WithChildren {
  children: React.ReactNode;
  className?: string;
}

/** Flat white panel with the cel "sticker" edge. */
export const Card = ({ children, className = "" }: WithChildren) => (
  <View className={`bg-white rounded-3xl ${CEL_EDGE} ${className}`}>
    {children}
  </View>
);

export const SectionLabel = ({ children, className = "" }: WithChildren) => (
  <Text
    className={`text-sky-900/60 text-[11px] font-black uppercase tracking-widest ${className}`}
  >
    {children}
  </Text>
);

interface SettingRowProps {
  title: string;
  subtitle?: string;
  /** Control rendered on the right (stepper, toggle, segmented control…). */
  children?: React.ReactNode;
  divider?: boolean;
}

/** Title/subtitle on the left, a control on the right. */
export const SettingRow = ({
  title,
  subtitle,
  children,
  divider = false,
}: SettingRowProps) => (
  <View
    className={`p-4 flex-row items-center justify-between ${
      divider ? "border-b-2 border-dashed border-sky-100" : ""
    }`}
  >
    <View className="flex-1 pr-3">
      <Text className="text-sky-950 font-black text-sm">{title}</Text>
      {subtitle ? (
        <Text className="text-sky-400 text-xs">{subtitle}</Text>
      ) : null}
    </View>
    {children}
  </View>
);
