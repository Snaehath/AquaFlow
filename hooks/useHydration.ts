import { useHydrationStore } from "@/store/hydrationStore";
import { BeverageType } from "@/types";
import {
  calculateCompletedBottles,
  calculateDailyReference,
  calculateProgress,
  sumLogs,
} from "@/utils/hydration";

/** Derived, read-only view of today's hydration. */
export const useHydration = () => {
  const logs = useHydrationStore((s) => s.logs);
  const profile = useHydrationStore((s) => s.profile);

  const intake = sumLogs(logs);
  const dailyReference = calculateDailyReference(profile);
  return {
    logs,
    profile,
    intake,
    dailyReference,
    progress: calculateProgress(intake, dailyReference),
    completedBottles: calculateCompletedBottles(intake, dailyReference),
    lastBeverageType: (logs[0]?.type ?? "water") as BeverageType,
  };
};
