import React, { useEffect } from "react";
import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { COLORS } from "@/constants";

const TRACK_W = 54;
const KNOB = 22;
const PADDING = 3;

interface CelToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}

/** Outlined on/off switch matching the cel style. */
const CelToggle = ({
  value,
  onValueChange,
  accessibilityLabel,
}: CelToggleProps) => {
  const t = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    t.value = withSpring(value ? 1 : 0, { damping: 14, stiffness: 220 });
  }, [value, t]);

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: t.value * (TRACK_W - KNOB - PADDING * 2 - 4) }],
  }));

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={{
        width: TRACK_W,
        padding: PADDING,
        borderRadius: 999,
        borderWidth: 2,
        borderColor: COLORS.line,
        backgroundColor: value ? COLORS.primary : COLORS.border,
      }}
    >
      <Animated.View
        style={[
          {
            width: KNOB,
            height: KNOB,
            borderRadius: KNOB / 2,
            borderWidth: 2,
            borderColor: COLORS.line,
            backgroundColor: COLORS.white,
          },
          knobStyle,
        ]}
      />
    </Pressable>
  );
};

export default CelToggle;
