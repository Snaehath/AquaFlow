import { Check } from "lucide-react-native";
import React from "react";
import { Text } from "react-native";
import CelPressable from "@/components/ui/CelPressable";
import { COLORS } from "@/constants";

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
}

const PrimaryButton = ({
  label,
  onPress,
  disabled = false,
  className = "",
}: PrimaryButtonProps) => (
  <CelPressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    className={`py-4 rounded-2xl items-center flex-row justify-center ${
      disabled ? "bg-sky-200" : "bg-sky-400"
    } ${className}`}
  >
    <Check size={18} color={COLORS.white} strokeWidth={3.2} />
    <Text numberOfLines={1} className="text-white font-black text-base ml-2">
      {label}
    </Text>
  </CelPressable>
);

export default PrimaryButton;
