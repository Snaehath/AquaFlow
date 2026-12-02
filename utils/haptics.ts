import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useHydrationStore } from "@/store/hydrationStore";
import { BeverageType } from "@/types";

const { ImpactFeedbackStyle: Impact, NotificationFeedbackType: Notify } = Haptics;

// Read the persisted preference directly so it is always correct after a restart.
const isEnabled = () =>
  Platform.OS !== "web" && useHydrationStore.getState().hapticsEnabled;

const impact = (style: Haptics.ImpactFeedbackStyle) => {
  if (!isEnabled()) return;
  Haptics.impactAsync(style).catch(() => {
    /* device without a haptic engine */
  });
};

const impactAfter = (style: Haptics.ImpactFeedbackStyle, delayMs: number) =>
  setTimeout(() => impact(style), delayMs);

export const hapticLight = () => impact(Impact.Light);
export const hapticMedium = () => impact(Impact.Medium);
export const hapticHeavy = () => impact(Impact.Heavy);

export const hapticWarning = () => {
  if (!isEnabled()) return;
  Haptics.notificationAsync(Notify.Warning).catch(() => {});
};

/** A small tactile signature per drink. */
export const hapticBeverage = (type: BeverageType) => {
  switch (type) {
    case "coffee":
      impact(Impact.Light);
      impactAfter(Impact.Light, 75);
      break;
    case "electrolyte":
      impact(Impact.Heavy);
      impactAfter(Impact.Medium, 90);
      break;
    case "juice":
      impact(Impact.Medium);
      break;
    default:
      impact(Impact.Light);
  }
};
