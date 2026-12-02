import React, { useState } from "react";
import { Alert, ScrollView, View } from "react-native";

import CustomLogModal from "@/components/hydration/CustomLogModal";
import HydrationHeader from "@/components/hydration/HydrationHeader";
import ProgressSection from "@/components/hydration/ProgressSection";
import QuickAdd from "@/components/hydration/QuickAdd";
import WeatherCard from "@/components/hydration/WeatherCard";
import Screen from "@/components/ui/Screen";
import StarBurst from "@/components/ui/StarBurst";
import { DEFAULT_LOG_ML } from "@/constants";
import { useBottleCelebration } from "@/hooks/useBottleCelebration";
import { useHydration } from "@/hooks/useHydration";
import { useLogDrink } from "@/hooks/useLogDrink";
import { useHydrationStore } from "@/store/hydrationStore";
import { useWeatherStore } from "@/store/weatherStore";
import { hapticWarning } from "@/utils/haptics";

const Dashboard = () => {
  const {
    intake,
    progress,
    dailyReference,
    completedBottles,
    lastBeverageType,
    profile,
  } = useHydration();
  const weather = useWeatherStore((s) => s.weather);
  const resetIntake = useHydrationStore((s) => s.resetIntake);
  const { logDrink, undo } = useLogDrink();
  const celebrating = useBottleCelebration(completedBottles, () => undo());
  const [showCustomLog, setShowCustomLog] = useState(false);

  const confirmReset = () => {
    hapticWarning();
    Alert.alert("Reset today?", "Today's drinks will be cleared.", [
      { text: "Cancel", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: resetIntake },
    ]);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <HydrationHeader />
          <ProgressSection
            intake={intake}
            progress={progress}
            dailyReference={dailyReference}
            completedBottles={completedBottles}
            lastBeverageType={lastBeverageType}
            onTapBottle={() => logDrink(DEFAULT_LOG_ML, "water")}
            onReset={confirmReset}
          />
          <WeatherCard weather={weather} unit={profile.tempUnit} />
        </View>

        <QuickAdd
          onAdd={logDrink}
          onOpenCustom={() => setShowCustomLog(true)}
        />
      </ScrollView>

      <CustomLogModal
        visible={showCustomLog}
        onClose={() => setShowCustomLog(false)}
        onConfirm={logDrink}
      />

      {celebrating && <StarBurst />}
    </Screen>
  );
};

export default Dashboard;
