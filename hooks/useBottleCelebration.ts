import { useEffect, useRef, useState } from "react";
import { useToastStore } from "@/store/toastStore";
import { hapticMedium } from "@/utils/haptics";

const CELEBRATION_MS = 2000;

/**
 * Fires a short celebration (haptic + toast) whenever the completed-bottle
 * count goes up. Returns whether the visual burst should be showing.
 */
export const useBottleCelebration = (
  completedBottles: number,
  onUndo: () => void,
) => {
  const showToast = useToastStore((s) => s.showToast);
  const [celebrating, setCelebrating] = useState(false);
  const previous = useRef(completedBottles);

  useEffect(() => {
    const increased = completedBottles > previous.current;
    previous.current = completedBottles;
    if (!increased) return;

    hapticMedium();
    setCelebrating(true);
    showToast({
      title: "Bottle filled 💧",
      variant: "success",
      duration: 2500,
      action: { label: "Undo", onPress: onUndo },
    });

    const timer = setTimeout(() => setCelebrating(false), CELEBRATION_MS);
    return () => clearTimeout(timer);
    // Only a change in bottle count should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedBottles, showToast]);

  return celebrating;
};
