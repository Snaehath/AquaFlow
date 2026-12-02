import "@/global.css";

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";

import { Toast } from "@/components/ui/Toast";
import { COLORS } from "@/constants";
import { requestLocationPermission } from "@/services/LocationService";
import {
  configureNotifications,
  initNotifications,
  rescheduleAllReminders,
} from "@/services/NotificationService";
import { useHydrationStore } from "@/store/hydrationStore";
import { useWeatherStore } from "@/store/weatherStore";

SplashScreen.preventAutoHideAsync().catch(() => {});
configureNotifications();

const bootstrap = async () => {
  // Permission prompts run one after another — Android can only show one at a time.
  await initNotifications();
  await rescheduleAllReminders(useHydrationStore.getState().reminderInterval);
  await requestLocationPermission();
  await useWeatherStore.getState().refresh();
};

export default function RootLayout() {
  useEffect(() => {
    // The store hydrates synchronously from MMKV, so the UI is ready immediately.
    useHydrationStore.getState().checkDayReset();
    SplashScreen.hideAsync().catch(() => {});
    bootstrap();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      useHydrationStore.getState().checkDayReset();
      useWeatherStore.getState().refresh();
    });
    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.canvas },
        }}
      />
      <Toast />
    </>
  );
}
