import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { SPARKLE_PATH } from "@/components/ui/Sparkle";
import { COLORS } from "@/constants";

const RING_SIZE = 150;
const STAR_COLORS = [COLORS.sun, COLORS.white, "#7dd3fc"];

const STARS = Array.from({ length: 10 }, (_, i) => ({
  angle: (i / 10) * Math.PI * 2 - Math.PI / 2,
  distance: 85 + (i % 3) * 22,
  size: 14 + (i % 3) * 6,
  delay: (i % 4) * 50,
  color: STAR_COLORS[i % STAR_COLORS.length],
}));

/** Outlined shockwave ring, anime style. */
const Ring = ({ delay }: { delay: number }) => {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.3 + t.value * 1.4 }],
    opacity: 1 - t.value,
  }));
  return (
    <Animated.View style={[styles.ring, style]}>
      <Svg width={RING_SIZE} height={RING_SIZE}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_SIZE / 2 - 3}
          fill="none"
          stroke={COLORS.line}
          strokeWidth={2.5}
          strokeDasharray="10 8"
        />
      </Svg>
    </Animated.View>
  );
};

const Star = ({
  angle,
  distance,
  size,
  delay,
  color,
}: (typeof STARS)[number]) => {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withTiming(1, { duration: 1100, easing: Easing.out(Easing.back(1.4)) }),
    );
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: Math.cos(angle) * distance * t.value },
      { translateY: Math.sin(angle) * distance * t.value },
      { rotate: `${t.value * 90}deg` },
      { scale: t.value < 0.7 ? 0.4 + t.value : 1.1 - (t.value - 0.7) * 3 },
    ],
    opacity: t.value < 0.75 ? 1 : (1 - t.value) * 4,
  }));
  return (
    <Animated.View style={[styles.star, style]}>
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

/** Celebration burst shown when a bottle is filled. */
const StarBurst = () => (
  <View style={styles.container} pointerEvents="none">
    <Ring delay={0} />
    <Ring delay={180} />
    {STARS.map((star, i) => (
      <Star key={i} {...star} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  ring: { position: "absolute" },
  star: { position: "absolute" },
});

export default StarBurst;
