import { useRouter } from "expo-router";
import { Calendar, Settings, type LucideIcon } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import CelPressable from "@/components/ui/CelPressable";
import Sparkle from "@/components/ui/Sparkle";
import { COLORS } from "@/constants";
import { formatDate } from "@/utils/date";
import { hapticLight } from "@/utils/haptics";

const NavButton = ({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) => (
  <CelPressable
    onPress={() => {
      hapticLight();
      onPress();
    }}
    accessibilityRole="button"
    accessibilityLabel={label}
    className="w-11 h-11 bg-white rounded-2xl items-center justify-center"
  >
    <Icon size={19} color={COLORS.line} strokeWidth={2.6} />
  </CelPressable>
);

const HydrationHeader = () => {
  const router = useRouter();

  return (
    <View className="py-4 flex-row justify-between items-center">
      <View>
        <View className="flex-row items-center">
          <Text
            accessibilityRole="header"
            className="text-sky-950 text-2xl font-black"
          >
            AquaFlow
          </Text>
          <Sparkle size={14} style={{ marginLeft: 4, marginTop: -12 }} />
        </View>
        <Text className="text-sky-500 text-xs font-black uppercase tracking-widest mt-0.5">
          {formatDate(new Date())}
        </Text>
      </View>
      <View className="flex-row gap-2.5">
        <NavButton
          icon={Calendar}
          label="History"
          onPress={() => router.push("/history")}
        />
        <NavButton
          icon={Settings}
          label="Settings"
          onPress={() => router.push("/settings")}
        />
      </View>
    </View>
  );
};

export default HydrationHeader;
