import { useRouter } from "expo-router";
import {
  ExternalLink,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { Card, SectionLabel, SettingRow } from "@/components/ui/Card";
import CelPressable from "@/components/ui/CelPressable";
import CelToggle from "@/components/ui/CelToggle";
import OptionGroup, { Option } from "@/components/ui/OptionGroup";
import Screen from "@/components/ui/Screen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import {
  COLORS,
  REMINDER_OPTIONS,
  WAKING_END_HOUR,
  WAKING_START_HOUR,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
} from "@/constants";
import { useHydrationStore } from "@/store/hydrationStore";
import { ActivityLevel, TempUnit } from "@/types";
import { hapticLight, hapticMedium, hapticWarning } from "@/utils/haptics";
import { calculateDailyReference, formatVolume } from "@/utils/hydration";

const PRIVACY_POLICY_URL = "https://snaehath.github.io/AquaFlow/#privacy";

const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
  { label: "Sedentary", value: 1 },
  { label: "Active", value: 1.2 },
  { label: "Athletic", value: 1.5 },
];

const UNIT_OPTIONS: Option<TempUnit>[] = [
  { label: "°C", value: "C" },
  { label: "°F", value: "F" },
];

const formatHour = (h: number) =>
  `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`;
const parseWeight = (text: string) => parseFloat(text.replace(",", "."));

const StepButton = ({
  icon: Icon,
  label,
  onPress,
}: {
  icon: typeof Plus;
  label: string;
  onPress: () => void;
}) => (
  <CelPressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    className="w-9 h-9 bg-white rounded-xl items-center justify-center"
  >
    <Icon size={15} color={COLORS.line} strokeWidth={3} />
  </CelPressable>
);

const LinkRow = ({
  icon: Icon,
  label,
  onPress,
  danger = false,
  trailing,
}: {
  icon: typeof Plus;
  label: string;
  onPress: () => void;
  danger?: boolean;
  trailing: React.ReactNode;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole={danger ? "button" : "link"}
    className={`p-4 flex-row items-center justify-between ${
      danger
        ? "active:bg-red-50"
        : "border-b-2 border-dashed border-sky-100 active:bg-sky-50"
    }`}
  >
    <View className="flex-row items-center">
      <Icon
        size={17}
        color={danger ? COLORS.danger : COLORS.line}
        strokeWidth={2.6}
      />
      <Text
        className={`font-black text-sm ml-2.5 ${danger ? "text-red-500" : "text-sky-950"}`}
      >
        {label}
      </Text>
    </View>
    {trailing}
  </Pressable>
);

const Settings = () => {
  const router = useRouter();
  const profile = useHydrationStore((s) => s.profile);
  const updateProfile = useHydrationStore((s) => s.updateProfile);
  const reminderInterval = useHydrationStore((s) => s.reminderInterval);
  const setReminderInterval = useHydrationStore((s) => s.setReminderInterval);
  const hapticsEnabled = useHydrationStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useHydrationStore((s) => s.setHapticsEnabled);
  const clearAllData = useHydrationStore((s) => s.clearAllData);

  // The text field mirrors the stored weight but allows partial input while typing.
  const [weightText, setWeightText] = useState(String(profile.weight));
  useEffect(() => setWeightText(String(profile.weight)), [profile.weight]);

  const stepWeight = (delta: number) => {
    hapticLight();
    updateProfile({ weight: Math.round(profile.weight) + delta });
  };

  const onWeightChange = (text: string) => {
    setWeightText(text);
    const value = parseWeight(text);
    if (value >= WEIGHT_MIN_KG && value <= WEIGHT_MAX_KG)
      updateProfile({ weight: value });
  };

  const onWeightBlur = () => {
    const value = parseWeight(weightText);
    if (Number.isFinite(value)) updateProfile({ weight: value });
    else setWeightText(String(profile.weight));
  };

  const confirmErase = () => {
    hapticWarning();
    Alert.alert(
      "Erase all data?",
      "Your drinks, history and settings will be removed. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Erase",
          style: "destructive",
          onPress: () => {
            clearAllData();
            if (router.canGoBack()) router.back();
            else router.replace("/");
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <ScreenHeader title="Settings" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 8,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SectionLabel className="mb-2 ml-2">You</SectionLabel>
        <Card className="mb-6 overflow-hidden">
          <SettingRow title="Weight" divider>
            <View className="flex-row items-center gap-1">
              <StepButton
                icon={Minus}
                label="Decrease weight"
                onPress={() => stepWeight(-1)}
              />
              <View className="flex-row items-center px-3">
                <TextInput
                  value={weightText}
                  onChangeText={onWeightChange}
                  onBlur={onWeightBlur}
                  keyboardType="decimal-pad"
                  maxLength={5}
                  accessibilityLabel="Weight in kilograms"
                  style={{
                    color: COLORS.ink,
                    fontWeight: "800",
                    fontSize: 18,
                    textAlign: "center",
                    padding: 0,
                    minWidth: 40,
                  }}
                />
                <Text className="text-sky-500 font-black text-xs ml-1">kg</Text>
              </View>
              <StepButton
                icon={Plus}
                label="Increase weight"
                onPress={() => stepWeight(1)}
              />
            </View>
          </SettingRow>

          <View className="p-4 border-b-2 border-dashed border-sky-100">
            <Text className="text-sky-950 font-black text-sm mb-2.5">
              Activity
            </Text>
            <OptionGroup
              options={ACTIVITY_OPTIONS}
              value={profile.activityLevel}
              onChange={(activityLevel) => updateProfile({ activityLevel })}
              buttonClassName="flex-1 py-2 rounded-xl"
            />
          </View>

          <View className="px-4 py-3 bg-sky-100 flex-row items-center">
            <Info size={14} color={COLORS.line} strokeWidth={2.6} />
            <Text className="text-sky-900 text-xs font-black ml-2">
              Your daily guide: ~
              {formatVolume(calculateDailyReference(profile))}
            </Text>
          </View>
        </Card>

        <SectionLabel className="mb-2 ml-2">Reminders</SectionLabel>
        <Card className="mb-6 p-4">
          <OptionGroup
            options={REMINDER_OPTIONS}
            value={reminderInterval}
            onChange={setReminderInterval}
            className="flex-row gap-2 mb-3"
          />
          <Text className="text-sky-500 text-[11px] font-bold leading-4">
            Only between {formatHour(WAKING_START_HOUR)} and{" "}
            {formatHour(WAKING_END_HOUR)}
          </Text>
        </Card>

        <SectionLabel className="mb-2 ml-2">Preferences</SectionLabel>
        <Card className="mb-6 overflow-hidden">
          <SettingRow title="Temperature" divider>
            <OptionGroup
              options={UNIT_OPTIONS}
              value={profile.tempUnit}
              onChange={(tempUnit) => updateProfile({ tempUnit })}
              className="flex-row gap-1.5"
              buttonClassName="px-3 py-1.5 rounded-xl"
            />
          </SettingRow>

          <SettingRow title="Vibration">
            <CelToggle
              value={hapticsEnabled}
              onValueChange={(enabled) => {
                setHapticsEnabled(enabled);
                hapticMedium();
              }}
              accessibilityLabel="Vibration"
            />
          </SettingRow>
        </Card>

        <SectionLabel className="mb-2 ml-2">Data</SectionLabel>
        <Card className="mb-8 overflow-hidden">
          <LinkRow
            icon={ShieldCheck}
            label="Privacy policy"
            onPress={() => {
              hapticLight();
              Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
            }}
            trailing={
              <ExternalLink size={14} color={COLORS.line} strokeWidth={2.6} />
            }
          />
          <LinkRow
            icon={Trash2}
            label="Erase all data"
            danger
            onPress={confirmErase}
            trailing={null}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
};

export default Settings;
