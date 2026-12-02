import { create } from "zustand";

export type ToastVariant = "default" | "success" | "destructive";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  action?: { label: string; onPress: () => void };
  duration?: number;
}

interface ToastStore {
  toast: (ToastOptions & { id: number }) | null;
  showToast: (options: ToastOptions) => void;
  dismissToast: () => void;
}

const DEFAULT_DURATION_MS = 4000;
let timer: ReturnType<typeof setTimeout> | null = null;
let nextId = 1;

const clearTimer = () => {
  if (timer) clearTimeout(timer);
  timer = null;
};

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  showToast: (options) => {
    clearTimer();
    set({ toast: { ...options, id: nextId++ } });
    timer = setTimeout(() => set({ toast: null }), options.duration ?? DEFAULT_DURATION_MS);
  },
  dismissToast: () => {
    clearTimer();
    set({ toast: null });
  },
}));
