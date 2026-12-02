import { ML_PER_KG } from "@/constants";
import { HydrationLog, UserProfile } from "@/types";

export const sumLogs = (logs: HydrationLog[]): number =>
  logs.reduce((total, log) => total + log.amount, 0);

/** Estimated baseline: 33 ml per kg, scaled by daily activity. */
export const calculateDailyReference = (
  profile: Pick<UserProfile, "weight" | "activityLevel">,
): number => Math.round(profile.weight * ML_PER_KG * profile.activityLevel);

/** Whole bottles filled today. */
export const calculateCompletedBottles = (intake: number, reference: number): number =>
  reference > 0 ? Math.floor(intake / reference) : 0;

/** Fill level of the current bottle (0–1). An exact multiple shows a full bottle. */
export const calculateProgress = (intake: number, reference: number): number => {
  if (reference <= 0 || intake <= 0) return 0;
  const remainder = intake % reference;
  return remainder === 0 ? 1 : remainder / reference;
};

/** 750 → "750 ml", 1200 → "1.2 L", 1250 → "1.25 L". */
export const formatVolume = (ml: number): string => {
  if (ml < 1000) return `${Math.round(ml)} ml`;
  const litres = (ml / 1000).toFixed(2).replace(/\.?0+$/, "");
  return `${litres} L`;
};

export const celsiusToFahrenheit = (c: number): number => (c * 9) / 5 + 32;
