import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";

import BeveragePicker from "@/components/hydration/BeveragePicker";
import BottomSheet from "@/components/ui/BottomSheet";
import OptionGroup from "@/components/ui/OptionGroup";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { COLORS, DEFAULT_LOG_ML, MAX_SINGLE_LOG_ML } from "@/constants";
import { BeverageType } from "@/types";
import { hapticHeavy } from "@/utils/haptics";

const QUICK_VOLUMES = [150, 250, 350, 500, 750].map((v) => ({
  label: String(v),
  value: String(v),
}));

interface CustomLogModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (amount: number, type: BeverageType) => void;
}

const CustomLogModal = ({
  visible,
  onClose,
  onConfirm,
}: CustomLogModalProps) => {
  const [raw, setRaw] = useState("");
  const [type, setType] = useState<BeverageType>("water");

  const amount = raw === "" ? DEFAULT_LOG_ML : parseInt(raw, 10);
  const isValid =
    Number.isFinite(amount) && amount > 0 && amount <= MAX_SINGLE_LOG_ML;

  const close = () => {
    setRaw("");
    onClose();
  };

  const confirm = () => {
    if (!isValid) return;
    hapticHeavy();
    onConfirm(amount, type);
    close();
  };

  return (
    <BottomSheet visible={visible} title="Add a drink" onClose={close}>
      <BeveragePicker value={type} onChange={setType} />

      <OptionGroup
        options={QUICK_VOLUMES}
        value={raw}
        onChange={setRaw}
        className="flex-row gap-2 mb-4"
        textClassName="text-xs font-black"
      />

      <View
        className={`flex-row items-center bg-sky-50 px-5 py-3.5 rounded-2xl border-2 mb-6 ${
          isValid ? "border-sky-900" : "border-red-500"
        }`}
      >
        <TextInput
          className="flex-1 text-sky-950 font-black text-3xl p-0"
          placeholder={String(DEFAULT_LOG_ML)}
          placeholderTextColor={COLORS.placeholder}
          keyboardType="number-pad"
          value={raw}
          onChangeText={(text) => setRaw(text.replace(/[^0-9]/g, ""))}
          maxLength={4}
          accessibilityLabel="Amount in millilitres"
        />
        <Text className="text-sky-400 font-black text-lg ml-2">ml</Text>
      </View>

      <PrimaryButton
        label={isValid ? `Add ${amount} ml` : `Max ${MAX_SINGLE_LOG_ML} ml`}
        onPress={confirm}
        disabled={!isValid}
      />
    </BottomSheet>
  );
};

export default CustomLogModal;
