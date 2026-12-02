import { X } from "lucide-react-native";
import React from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CelPressable from "@/components/ui/CelPressable";
import Sparkle from "@/components/ui/Sparkle";
import { COLORS } from "@/constants";

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const BottomSheet = ({
  visible,
  title,
  onClose,
  children,
}: BottomSheetProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-end"
      >
        <Pressable
          className="flex-1 bg-sky-950/30"
          onPress={onClose}
          accessibilityLabel="Close"
        />

        <View
          style={{ paddingBottom: Math.max(insets.bottom + 16, 24) }}
          className="bg-white rounded-t-[36px] px-6 pt-5 border-2 border-b-0 border-sky-900"
        >
          <View className="w-12 h-1.5 bg-sky-900/20 rounded-full self-center mb-4" />

          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-1 pr-3 flex-row items-center">
              <Text className="text-sky-950 text-xl font-black">{title}</Text>
              <Sparkle size={14} style={{ marginLeft: 6, marginTop: -8 }} />
            </View>
            <CelPressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              className="w-9 h-9 rounded-full bg-white items-center justify-center"
            >
              <X size={16} color={COLORS.line} strokeWidth={3} />
            </CelPressable>
          </View>

          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default BottomSheet;
