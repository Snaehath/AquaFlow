import React, { useEffect, useRef } from "react";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { getBeverage } from "@/constants";
import { BeverageType } from "@/types";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ---------------------------------------------------------------------------
// Cel-shaded ("anime") bottle. Geometry in a 100 × 200 box.
// ---------------------------------------------------------------------------
const INK = "#0c4a6e";
const OUTLINE = 2.4;

const BODY_PATH =
  "M 28 24 V 34 C 28 42, 8 46, 8 64 V 168 C 8 186, 18 192, 50 192 " +
  "C 82 192, 92 186, 92 168 V 64 C 92 46, 72 42, 72 34 V 24 Z";

/** Flat shadow band down the right side of the glass. */
const GLASS_SHADOW_PATH =
  "M 72 34 C 72 42, 92 46, 92 64 V 168 C 92 186, 82 192, 50 192 " +
  "C 70 188, 80 182, 80 166 V 66 C 80 52, 70 44, 66 38 Z";

const EMPTY_Y = 198; // hidden below the base
const FULL_Y = 40; // up to the shoulder
const WAVE_AMPLITUDE = 6;
const BUBBLE_FLOOR_Y = 186;

const BUBBLES = [
  { cx: 34, r: 2.2, offset: 0 },
  { cx: 60, r: 1.4, offset: 0.5 },
];

/** 4-point anime sparkle. */
const sparklePath = (x: number, y: number, r: number) =>
  `M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} ` +
  `Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`;

const SPARKLES = [
  { d: sparklePath(92, 30, 6), color: "#fde68a", offset: 0 },
  { d: sparklePath(4, 108, 4), color: "#ffffff", offset: 0.5 },
];

const surfaceY = (fill: number) => {
  "worklet";
  return EMPTY_Y + (FULL_Y - EMPTY_Y) * fill;
};

/** Two wavelengths of wave crest, shifted horizontally by `dx` (−100…0). */
const crestPath = (dx: number, y: number, amplitude: number) => {
  "worklet";
  return (
    `M ${dx} ${y} Q ${dx + 25} ${y + amplitude} ${dx + 50} ${y} ` +
    `T ${dx + 100} ${y} T ${dx + 150} ${y} T ${dx + 200} ${y}`
  );
};

/** Closed liquid body under the crest. */
const wavePath = (dx: number, y: number, amplitude: number) => {
  "worklet";
  return `${crestPath(dx, y, amplitude)} V 210 H ${dx} Z`;
};

// ---------------------------------------------------------------------------
// Small animated pieces
// ---------------------------------------------------------------------------
type Loop = SharedValue<number>;

const Bubble = ({
  cx,
  r,
  offset,
  fill,
  phase,
}: (typeof BUBBLES)[number] & { fill: Loop; phase: Loop }) => {
  const animatedProps = useAnimatedProps(() => {
    const top = surfaceY(fill.value) + 8;
    const t = (phase.value + offset) % 1;
    const visible = fill.value > 0.06 && top < BUBBLE_FLOOR_Y;
    return {
      cy: BUBBLE_FLOOR_Y - t * Math.max(0, BUBBLE_FLOOR_Y - top),
      opacity: visible ? 0.85 * (1 - t * 0.6) : 0,
    };
  });
  return (
    <AnimatedCircle
      cx={cx}
      r={r}
      fill="#ffffff"
      animatedProps={animatedProps}
    />
  );
};

const Sparkle = ({
  d,
  color,
  offset,
  phase,
}: (typeof SPARKLES)[number] & { phase: Loop }) => {
  const animatedProps = useAnimatedProps(() => ({
    opacity: 0.35 + 0.65 * Math.abs(Math.sin((phase.value + offset) * Math.PI)),
  }));
  return (
    <AnimatedPath
      d={d}
      fill={color}
      stroke={INK}
      strokeWidth={1}
      animatedProps={animatedProps}
    />
  );
};

// ---------------------------------------------------------------------------
// Bottle
// ---------------------------------------------------------------------------
interface WaterBottleProps {
  /** Fill of the current bottle, 0–1. */
  progress: number;
  /** Used to detect a bottle being completed (overflow animation). */
  completedBottles: number;
  size?: number;
  beverageType?: BeverageType;
}

const WaterBottle = ({
  progress,
  completedBottles,
  size = 220,
  beverageType = "water",
}: WaterBottleProps) => {
  const liquidColor = getBeverage(beverageType).color;

  const fill = useSharedValue(progress);
  const color = useSharedValue(liquidColor);
  const frontPhase = useSharedValue(0);
  const backPhase = useSharedValue(0);
  const scale = useSharedValue(1);

  const prevBottles = useRef(completedBottles);
  const isFirstRender = useRef(true);

  // Continuous waves, bubbles and sparkles.
  useEffect(() => {
    const loop = (duration: number) =>
      withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
    frontPhase.value = loop(3000);
    backPhase.value = loop(4600);
  }, [frontPhase, backPhase]);

  // Liquid colour morph.
  useEffect(() => {
    color.value = withTiming(liquidColor, { duration: 400 });
  }, [color, liquidColor]);

  // Fill level + squash-and-settle pulse.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const bottleCompleted = completedBottles > prevBottles.current;
    prevBottles.current = completedBottles;

    if (bottleCompleted) {
      fill.value = withSequence(
        withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) }),
        withDelay(
          900,
          withTiming(progress, {
            duration: 700,
            easing: Easing.out(Easing.quad),
          }),
        ),
      );
      scale.value = withSequence(
        withTiming(1.08, { duration: 160 }),
        withSpring(1, { damping: 8, stiffness: 140 }),
      );
    } else {
      fill.value = withTiming(progress, {
        duration: 1100,
        easing: Easing.out(Easing.exp),
      });
      scale.value = withSequence(
        withTiming(1.04, { duration: 140 }),
        withSpring(1, { damping: 8, stiffness: 160 }),
      );
    }
  }, [progress, completedBottles, fill, scale]);

  const frontDx = () => {
    "worklet";
    return -100 + frontPhase.value * 100;
  };

  const backWaveProps = useAnimatedProps(() => ({
    d: wavePath(
      -backPhase.value * 100,
      surfaceY(fill.value) + 3,
      WAVE_AMPLITUDE,
    ),
    fill: color.value,
  }));
  const frontWaveProps = useAnimatedProps(() => ({
    d: wavePath(frontDx(), surfaceY(fill.value), -WAVE_AMPLITUDE),
    fill: color.value,
  }));
  const celShadeProps = useAnimatedProps(() => ({
    d: wavePath(frontDx(), surfaceY(fill.value), -WAVE_AMPLITUDE),
  }));
  const crestProps = useAnimatedProps(() => ({
    d: crestPath(frontDx(), surfaceY(fill.value), -WAVE_AMPLITUDE),
    opacity: fill.value > 0.02 ? 0.85 : 0,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        },
        containerStyle,
      ]}
    >
      <Svg width={size} height={size} viewBox="-4 -4 108 208">
        <Defs>
          {/* Hard-edged bands: highlight on the left, shadow on the right. */}
          <LinearGradient id="celShade" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0.14" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="0.14" stopColor="#ffffff" stopOpacity={0.38} />
            <Stop offset="0.24" stopColor="#ffffff" stopOpacity={0.38} />
            <Stop offset="0.24" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="0.68" stopColor="#082f49" stopOpacity={0} />
            <Stop offset="0.68" stopColor="#082f49" stopOpacity={0.22} />
            <Stop offset="1" stopColor="#082f49" stopOpacity={0.22} />
          </LinearGradient>
          <ClipPath id="bodyClip">
            <Path d={BODY_PATH} />
          </ClipPath>
        </Defs>

        {/* Flat ground shadow */}
        <Ellipse cx={50} cy={196} rx={36} ry={4} fill="#bae6fd" />

        {/* Glass: flat fill + flat shadow band */}
        <Path d={BODY_PATH} fill="#ffffff" fillOpacity={0.7} />
        <Path d={GLASS_SHADOW_PATH} fill="#bae6fd" fillOpacity={0.7} />

        {/* Liquid */}
        <G clipPath="url(#bodyClip)">
          <AnimatedPath animatedProps={backWaveProps} fillOpacity={0.55} />
          <AnimatedPath animatedProps={frontWaveProps} />
          <AnimatedPath animatedProps={celShadeProps} fill="url(#celShade)" />
          <AnimatedPath
            animatedProps={crestProps}
            fill="none"
            stroke="#ffffff"
            strokeWidth={2.2}
          />
          {BUBBLES.map((bubble) => (
            <Bubble
              key={bubble.cx}
              {...bubble}
              fill={fill}
              phase={frontPhase}
            />
          ))}
        </G>

        {/* Ink outline + crisp highlights */}
        <Path
          d={BODY_PATH}
          fill="none"
          stroke={INK}
          strokeWidth={OUTLINE}
          strokeLinejoin="round"
        />
        <Path
          d="M 17 74 V 150"
          stroke="#ffffff"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Circle cx={17} cy={162} r={2.4} fill="#ffffff" />
        <Path
          d="M 33 40 C 26 44, 20 49, 18 56"
          stroke="#ffffff"
          strokeWidth={2.6}
          strokeLinecap="round"
          fill="none"
        />

        {/* Cap */}
        <Rect
          x={24}
          y={19}
          width={52}
          height={7}
          rx={3.5}
          fill="#0284c7"
          stroke={INK}
          strokeWidth={2.2}
        />
        <Rect
          x={27}
          y={2}
          width={46}
          height={18}
          rx={5}
          fill="#38bdf8"
          stroke={INK}
          strokeWidth={2.2}
        />
        <Path
          d="M 58 4 H 68 Q 71 4 71 7 V 15 Q 71 18 68 18 H 58 Z"
          fill="#0ea5e9"
        />
        <Rect
          x={31}
          y={6}
          width={5}
          height={9}
          rx={2.5}
          fill="#ffffff"
          fillOpacity={0.9}
        />

        {SPARKLES.map((sparkle) => (
          <Sparkle key={sparkle.d} {...sparkle} phase={backPhase} />
        ))}
      </Svg>
    </Animated.View>
  );
};

export default WaterBottle;
