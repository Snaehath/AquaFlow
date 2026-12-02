import { Plus } from "lucide-react-native";
import React, { useState } from "react";
import { Text, View } from "react-native";

import BeveragePicker from "@/components/hydration/BeveragePicker";
import BottomSheet from "@/components/ui/BottomSheet";
import CelPressable from "@/components/ui/CelPressable";
import OptionGroup from "@/components/ui/OptionGroup";
import PrimaryButton from "@/components/ui/PrimaryButton";
import { COLORS, getBeverage } from "@/constants";
import { useHydrationStore } from "@/store/hydrationStore";
import { BeverageType, QuickPreset } from "@/types";
import { hapticLight, hapticMedium } from "@/utils/haptics";

const SIZES = [150, 250, 330, 500, 750, 1000].map((v) => ({
  label: `${v} ml`,
  value: v,
}));

interface QuickAddProps {
  onAdd: (amount: number, type: BeverageType) => void;
  onOpenCustom: () => void;
}

const Tile = ({
  onPress,
  onLongPress,
  label,
  accessibilityLabel,
  boxClass,
  children,
}: {
  onPress: () => void;
  onLongPress?: () => void;
  label: string;
  accessibilityLabel: string;
  boxClass: string;
  children: React.ReactNode;
}) => (
  <View className="items-center flex-1">
    <CelPressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={400}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={onLongPress ? "Hold to edit" : undefined}
      className={`w-full aspect-square rounded-3xl items-center justify-center mb-1.5 ${boxClass}`}
    >
      {children}
    </CelPressable>
    <Text className="text-sky-900/70 text-[11px] font-black">{label}</Text>
  </View>
);

const QuickAdd = ({ onAdd, onOpenCustom }: QuickAddProps) => {
  const presets = useHydrationStore((s) => s.quickPresets);
  const updateQuickPreset = useHydrationStore((s) => s.updateQuickPreset);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<Pick<QuickPreset, "amount" | "type">>({
    amount: 250,
    type: "water",
  });

  const openEditor = (index: number, preset: QuickPreset) => {
    hapticMedium();
    setEditingIndex(index);
    setDraft({ amount: preset.amount, type: preset.type });
  };

  const closeEditor = () => setEditingIndex(null);

  const savePreset = () => {
    if (editingIndex === null) return;
    hapticLight();
    updateQuickPreset(editingIndex, {
      id: presets[editingIndex]?.id ?? `preset_${editingIndex + 1}`,
      label: getBeverage(draft.type).label,
      ...draft,
    });
    closeEditor();
  };

  return (
    <View className="mt-6 mb-4">
      <View className="flex-row gap-2.5">
        {presets.map((preset, idx) => {
          const beverage = getBeverage(preset.type);
          const Icon = beverage.icon;
          return (
            <Tile
              key={preset.id}
              label={`${preset.amount} ml`}
              accessibilityLabel={`Add ${preset.amount} millilitres of ${beverage.label}`}
              boxClass={beverage.tileClass}
              onPress={() => onAdd(preset.amount, preset.type)}
              onLongPress={() => openEditor(idx, preset)}
            >
              <Icon size={24} color={beverage.accent} strokeWidth={2.6} />
            </Tile>
          );
        })}
        <Tile
          label="More"
          accessibilityLabel="Add a custom amount"
          boxClass="bg-white"
          onPress={() => {
            hapticLight();
            onOpenCustom();
          }}
        >
          <Plus size={22} color={COLORS.line} strokeWidth={3} />
        </Tile>
      </View>

      <BottomSheet
        visible={editingIndex !== null}
        title="Edit preset"
        onClose={closeEditor}
      >
        <BeveragePicker
          value={draft.type}
          onChange={(type) => setDraft((d) => ({ ...d, type }))}
        />
        <OptionGroup
          options={SIZES}
          value={draft.amount}
          onChange={(amount) => setDraft((d) => ({ ...d, amount }))}
          className="flex-row flex-wrap gap-2 mb-6"
          buttonClassName="flex-1 min-w-[28%] py-3 rounded-2xl"
          textClassName="text-sm font-black"
        />
        <PrimaryButton label="Save" onPress={savePreset} />
      </BottomSheet>
    </View>
  );
};

export default QuickAdd;
