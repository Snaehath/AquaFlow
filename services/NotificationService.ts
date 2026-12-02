import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import {
  COLORS,
  REMINDER_MESSAGES,
  WAKING_END_HOUR,
  WAKING_START_HOUR,
} from "@/constants";

const CHANNEL_ID = "default";
const isSupported = Platform.OS !== "web";

export const configureNotifications = () => {
  if (!isSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
};

/** Creates the Android channel and asks for permission once (never re-prompts). */
export const initNotifications = async (): Promise<void> => {
  if (!isSupported) return;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Hydration Reminders",
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 150, 150, 150],
        lightColor: COLORS.primary,
        sound: "default",
      });
    }
    const current = await Notifications.getPermissionsAsync();
    if (!current.granted && current.canAskAgain) {
      await Notifications.requestPermissionsAsync();
    }
  } catch (error) {
    if (__DEV__) console.warn("Notification setup failed:", error);
  }
};

// Serialise rescheduling so rapid setting changes can't interleave.
let isRescheduling = false;
let pendingInterval: number | null = null;

/**
 * Replaces all reminders with daily repeating ones every `intervalMinutes`
 * inside waking hours. `0` turns reminders off.
 */
export const rescheduleAllReminders = async (intervalMinutes: number): Promise<void> => {
  if (!isSupported) return;

  if (isRescheduling) {
    pendingInterval = intervalMinutes;
    return;
  }
  isRescheduling = true;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (intervalMinutes <= 0) return;

    const start = WAKING_START_HOUR * 60;
    const end = WAKING_END_HOUR * 60;
    const jobs: Promise<string>[] = [];

    for (let t = start, i = 0; t <= end; t += intervalMinutes, i++) {
      const hour = Math.floor(t / 60);
      const minute = t % 60;
      const message = REMINDER_MESSAGES[i % REMINDER_MESSAGES.length];

      jobs.push(
        Notifications.scheduleNotificationAsync({
          identifier: `aquaflow-reminder-${hour}-${minute}`,
          content: { title: message.title, body: message.body, sound: "default" },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
            channelId: CHANNEL_ID,
          },
        }),
      );
    }

    await Promise.all(jobs);
  } catch (error) {
    if (__DEV__) console.warn("Failed to reschedule reminders:", error);
  } finally {
    isRescheduling = false;
    if (pendingInterval !== null) {
      const next = pendingInterval;
      pendingInterval = null;
      await rescheduleAllReminders(next);
    }
  }
};
