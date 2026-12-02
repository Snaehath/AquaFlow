import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import CelPressable from "@/components/ui/CelPressable";
import { COLORS } from "@/constants";
import { hapticLight } from "@/utils/haptics";

const ScreenHeader = ({ title }: { title: string }) => {
  const router = useRouter();

  const goBack = () => {
    hapticLight();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <View className="px-6 py-4 flex-row items-center justify-between">
      <CelPressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        className="w-10 h-10 rounded-2xl bg-white items-center justify-center"
      >
        <ChevronLeft color={COLORS.line} size={22} strokeWidth={3} />
      </CelPressable>
      <Text
        accessibilityRole="header"
        className="text-sky-950 text-xl font-black"
      >
        {title}
      </Text>
      <View className="w-10" />
    </View>
  );
};

export default ScreenHeader;
