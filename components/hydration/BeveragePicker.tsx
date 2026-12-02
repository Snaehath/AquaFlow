import React from "react";
import OptionGroup from "@/components/ui/OptionGroup";
import { BEVERAGE_TYPES, BEVERAGES, COLORS } from "@/constants";
import { BeverageType } from "@/types";

const OPTIONS = BEVERAGE_TYPES.map((type) => ({
  label: BEVERAGES[type].label,
  value: type,
}));

interface BeveragePickerProps {
  value: BeverageType;
  onChange: (type: BeverageType) => void;
}

const BeveragePicker = ({ value, onChange }: BeveragePickerProps) => (
  <OptionGroup
    options={OPTIONS}
    value={value}
    onChange={onChange}
    className="flex-row gap-2 mb-4"
    buttonClassName="flex-1 py-2.5 rounded-2xl"
    textClassName="text-[10px] font-black"
    renderIcon={({ value: type }, selected) => {
      const { icon: Icon, accent } = BEVERAGES[type];
      return (
        <Icon
          size={18}
          color={selected ? COLORS.white : accent}
          strokeWidth={2.4}
        />
      );
    }}
  />
);

export default BeveragePicker;
