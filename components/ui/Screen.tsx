import React, { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { COLORS } from "@/constants";

/** Flat cel-shaded cloud (110 × 44 box): white body, flat underside, soft outline. */
const CLOUD_BODY =
  "M14 40 C4 40 2 28 12 25 C10 13 26 8 34 16 C38 4 60 2 66 15 C74 8 90 12 88 25 C100 25 104 40 92 40 Z";
const CLOUD_SHADE =
  "M10 34 C20 38 80 38 98 33 C100 38 97 40 92 40 H14 C9 40 7 37 10 34 Z";

const Cloud = ({ width, opacity }: { width: number; opacity: number }) => (
  <Svg
    width={width}
    height={width * 0.4}
    viewBox="0 0 110 44"
    style={{ opacity }}
  >
    <Path d={CLOUD_BODY} fill={COLORS.white} />
    <Path d={CLOUD_SHADE} fill={COLORS.cloud} fillOpacity={0.55} />
    <Path
      d={CLOUD_BODY}
      fill="none"
      stroke={COLORS.cloud}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  </Svg>
);

/** A cloud that drifts very slowly across the top of the screen and wraps around. */
const DriftingCloud = ({
  top,
  width,
  duration,
  startAt,
  opacity,
}: {
  top: number;
  width: number;
  duration: number;
  startAt: number;
  opacity: number;
}) => {
  const { width: screenWidth } = useWindowDimensions();
  const progress = useSharedValue(startAt);

  useEffect(() => {
    // Finish the current pass, then loop full passes forever.
    progress.value = withTiming(
      1,
      { duration: duration * (1 - startAt), easing: Easing.linear },
      (finished) => {
        if (!finished) return;
        progress.value = 0;
        progress.value = withRepeat(
          withTiming(1, { duration, easing: Easing.linear }),
          -1,
          false,
        );
      },
    );
  }, [duration, startAt, progress]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: -width + progress.value * (screenWidth + width) },
    ],
  }));

  return (
    <Animated.View style={[styles.cloud, { top }, style]}>
      <Cloud width={width} opacity={opacity} />
    </Animated.View>
  );
};

/** Calm anime sky shared by every screen. */
const SkyBackdrop = () => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <DriftingCloud
      top={70}
      width={120}
      duration={90000}
      startAt={0.15}
      opacity={0.9}
    />
    <DriftingCloud
      top={150}
      width={80}
      duration={120000}
      startAt={0.65}
      opacity={0.7}
    />
  </View>
);

interface ScreenProps {
  children: React.ReactNode;
  /** Drifting clouds behind the content. */
  sky?: boolean;
}

/** Standard screen container: safe area, canvas colour and the anime sky. */
const Screen = ({ children, sky = true }: ScreenProps) => (
  <SafeAreaView style={styles.root}>
    {sky && <SkyBackdrop />}
    {children}
  </SafeAreaView>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.canvas },
  cloud: { position: "absolute", left: 0 },
});

export default Screen;
