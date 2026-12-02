import { Droplets } from "lucide-react-native";
import React, { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import WaterBottle from "@/components/hydration/WaterBottle";
import { COLORS, DEFAULT_LOG_ML } from "@/constants";
import { BeverageType } from "@/types";
import { formatVolume } from "@/utils/hydration";

interface ProgressSectionProps {
  intake: number;
  progress: number;
  dailyReference: number;
  completedBottles: number;
  lastBeverageType: BeverageType;
  onTapBottle: () => void;
  onReset: () => void;
}

/** Soft pulsing hint, shown only before the first sip of the day. */
const TapHint = ({ visible }: { visible: boolean }) => {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = visible
      ? withRepeat(
          withSequence(
            withTiming(1, { duration: 900 }),
            withTiming(0.35, { duration: 900 }),
          ),
          -1,
          true,
        )
      : withTiming(0, { duration: 300 });
  }, [visible, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={style}
      className="h-5 mt-1 items-center justify-center"
    >
      <Text className="text-sky-500 text-xs font-black">Tap the bottle</Text>
    </Animated.View>
  );
};

const ProgressSection = ({
  intake,
  progress,
  dailyReference,
  completedBottles,
  lastBeverageType,
  onTapBottle,
  onReset,
}: ProgressSectionProps) => (
  <View className="items-center pt-2">
    <Pressable
      onPress={onTapBottle}
      accessibilityRole="button"
      accessibilityLabel={`Add ${DEFAULT_LOG_ML} millilitres of water`}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}
    >
      <WaterBottle
        progress={progress}
        completedBottles={completedBottles}
        size={240}
        beverageType={lastBeverageType}
      />
    </Pressable>

    <TapHint visible={intake === 0} />

    <Pressable
      onLongPress={onReset}
      accessibilityLabel={`${formatVolume(intake)} of about ${formatVolume(dailyReference)}`}
      accessibilityHint="Hold to reset today"
      className="items-center mt-1"
    >
      <Text className="text-sky-950 text-5xl font-black tracking-tight">
        {formatVolume(intake)}
      </Text>
      <Text className="text-sky-500 text-sm font-bold mt-1">
        of ~{formatVolume(dailyReference)}
      </Text>

      {completedBottles > 0 && (
        <View className="flex-row items-center mt-3 bg-sky-100 px-3 py-1.5 rounded-full border-2 border-sky-900">
          <Droplets size={13} color={COLORS.line} strokeWidth={2.6} />
          <Text className="text-sky-900 text-xs font-black ml-1.5">
            {completedBottles} {completedBottles === 1 ? "bottle" : "bottles"}
          </Text>
        </View>
      )}
    </Pressable>
  </View>
);

export default ProgressSection;
