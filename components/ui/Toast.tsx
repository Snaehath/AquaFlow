import { AlertOctagon, Droplets, Info } from "lucide-react-native";
import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeOutUp, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CelPressable, { CEL_EDGE } from "@/components/ui/CelPressable";
import { COLORS } from "@/constants";
import { ToastVariant, useToastStore } from "@/store/toastStore";

const VARIANTS: Record<
  ToastVariant,
  { bg: string; icon: typeof Info; iconColor: string }
> = {
  default: { bg: "bg-white", icon: Info, iconColor: COLORS.primary },
  success: { bg: "bg-white", icon: Droplets, iconColor: COLORS.primary },
  destructive: {
    bg: "bg-red-50",
    icon: AlertOctagon,
    iconColor: COLORS.danger,
  },
};

/** Cel "speech bubble" toast. Tap anywhere on it to dismiss. */
export const Toast = () => {
  const toast = useToastStore((s) => s.toast);
  const dismissToast = useToastStore((s) => s.dismissToast);
  const insets = useSafeAreaInsets();

  if (!toast) return null;

  const { title, description, variant = "default", action } = toast;
  const { bg, icon: Icon, iconColor } = VARIANTS[variant];

  return (
    <Animated.View
      key={toast.id}
      entering={ZoomIn.springify().damping(14)}
      exiting={FadeOutUp.duration(200)}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={{ top: insets.top + 8 }}
      className="absolute left-6 right-6 z-50"
    >
      <Pressable
        onPress={dismissToast}
        accessibilityHint="Dismiss"
        className={`flex-row items-center px-4 py-3 rounded-2xl ${CEL_EDGE} ${bg}`}
      >
        <View className="w-8 h-8 rounded-full bg-sky-50 border-2 border-sky-900 items-center justify-center mr-3">
          <Icon size={15} color={iconColor} strokeWidth={2.6} />
        </View>
        <View className="flex-1">
          <Text className="text-sky-950 font-black text-sm">{title}</Text>
          {description ? (
            <Text className="text-sky-700 text-xs mt-0.5">{description}</Text>
          ) : null}
        </View>
        {action ? (
          <CelPressable
            onPress={() => {
              action.onPress();
              dismissToast();
            }}
            accessibilityRole="button"
            className="ml-3 px-3 py-1.5 rounded-xl bg-sky-100"
          >
            <Text className="text-sky-900 font-black text-xs">
              {action.label}
            </Text>
          </CelPressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
};
