import { useRef } from "react";
import { getBeverage } from "@/constants";
import { useHydrationStore } from "@/store/hydrationStore";
import { useToastStore } from "@/store/toastStore";
import { BeverageType } from "@/types";
import { hapticBeverage, hapticWarning } from "@/utils/haptics";

/**
 * Logging with the standard feedback: beverage haptic, a short toast,
 * and a precise one-tap undo of the entry that was just added.
 */
export const useLogDrink = () => {
  const addIntake = useHydrationStore((s) => s.addIntake);
  const removeLog = useHydrationStore((s) => s.removeLog);
  const showToast = useToastStore((s) => s.showToast);
  const lastLogId = useRef<string | null>(null);

  const undo = (id: string | null = lastLogId.current) => {
    if (!id) return;
    removeLog(id);
    hapticWarning();
  };

  const logDrink = (amount: number, type: BeverageType = "water") => {
    const id = addIntake(amount, type);
    lastLogId.current = id;
    hapticBeverage(type);
    showToast({
      title: `+${amount} ml ${getBeverage(type).label.toLowerCase()}`,
      variant: "success",
      duration: 3000,
      action: { label: "Undo", onPress: () => undo(id) },
    });
  };

  return { logDrink, undo };
};
