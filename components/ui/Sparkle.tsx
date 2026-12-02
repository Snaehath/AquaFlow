import React, { useEffect } from "react";
import { type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { COLORS } from "@/constants";

/** Four-point anime sparkle in a 24 × 24 box. */
export const SPARKLE_PATH =
  "M12 1 Q12 12 23 12 Q12 12 12 23 Q12 12 1 12 Q12 12 12 1 Z";

interface SparkleProps {
  size?: number;
  color?: string;
  /** Gently twinkle (scale + opacity) forever. */
  twinkle?: boolean;
  delay?: number;
  style?: ViewStyle;
}

const Sparkle = ({
  size = 14,
  color = COLORS.sun,
  twinkle = true,
  delay = 0,
  style,
}: SparkleProps) => {
  const t = useSharedValue(1);

  useEffect(() => {
    if (!twinkle) return;
    t.value = withDelay(
      delay,
      withRepeat(
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [twinkle, delay, t]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.65 * t.value,
    transform: [{ scale: 0.75 + 0.3 * t.value }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[style, animatedStyle]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d={SPARKLE_PATH}
          fill={color}
          stroke={COLORS.line}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
};

export default Sparkle;
