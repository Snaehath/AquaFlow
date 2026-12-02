import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  DEFAULT_PROFILE,
  DEFAULT_QUICK_PRESETS,
  DEFAULT_REMINDER_INTERVAL,
  HISTORY_RETENTION_DAYS,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
} from "@/constants";
import { rescheduleAllReminders } from "@/services/NotificationService";
import { mmkvStorage } from "@/services/storage";
import {
  BeverageType,
  DailyHistoryEntry,
  HydrationLog,
  QuickPreset,
  UserProfile,
} from "@/types";
import { getTodayString } from "@/utils/date";
import { sumLogs } from "@/utils/hydration";

interface PersistedState {
  /** Today's drinks, newest first. Today's total is always derived from these. */
  logs: HydrationLog[];
  /** The local date `logs` belong to. */
  lastDate: string;
  /** Totals for previous days. */
  weeklyHistory: DailyHistoryEntry[];
  profile: UserProfile;
  reminderInterval: number;
  hapticsEnabled: boolean;
  quickPresets: QuickPreset[];
}

interface HydrationStore extends PersistedState {
  /** Adds a drink and returns its id (used for precise undo). */
  addIntake: (amount: number, type?: BeverageType) => string;
  removeLog: (id: string) => void;
  resetIntake: () => void;
  /** Rolls today's logs into history when the calendar day has changed. */
  checkDayReset: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  setReminderInterval: (minutes: number) => Promise<void>;
  setHapticsEnabled: (enabled: boolean) => void;
  updateQuickPreset: (index: number, preset: QuickPreset) => void;
  clearAllData: () => void;
}

const LEGACY_PROFILE_KEY = "AQUAFLOW_USER_PROFILE";

const createInitialState = (): PersistedState => ({
  logs: [],
  lastDate: getTodayString(),
  weeklyHistory: [],
  profile: DEFAULT_PROFILE,
  reminderInterval: DEFAULT_REMINDER_INTERVAL,
  hapticsEnabled: true,
  quickPresets: DEFAULT_QUICK_PRESETS,
});

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const clampWeight = (kg: number) =>
  Math.min(WEIGHT_MAX_KG, Math.max(WEIGHT_MIN_KG, kg));

const sanitizeProfile = (raw: Partial<UserProfile> | null | undefined): UserProfile => ({
  weight: typeof raw?.weight === "number" ? clampWeight(raw.weight) : DEFAULT_PROFILE.weight,
  activityLevel:
    raw?.activityLevel === 1.2 || raw?.activityLevel === 1.5 ? raw.activityLevel : 1,
  tempUnit: raw?.tempUnit === "F" ? "F" : "C",
});

export const useHydrationStore = create<HydrationStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      addIntake: (amount, type = "water") => {
        get().checkDayReset();
        const log: HydrationLog = { id: createId(), amount, type, timestamp: Date.now() };
        set((s) => ({ logs: [log, ...s.logs] }));
        return log.id;
      },

      removeLog: (id) => set((s) => ({ logs: s.logs.filter((l) => l.id !== id) })),

      resetIntake: () => set({ logs: [] }),

      checkDayReset: () => {
        const today = getTodayString();
        const { lastDate, logs, weeklyHistory } = get();
        if (lastDate === today) return;

        const volume = sumLogs(logs);
        const history = weeklyHistory.filter((h) => h.date !== lastDate);
        if (volume > 0) history.push({ date: lastDate, volume });
        history.sort((a, b) => a.date.localeCompare(b.date));

        set({
          logs: [],
          lastDate: today,
          weeklyHistory: history.slice(-HISTORY_RETENTION_DAYS),
        });
      },

      updateProfile: (updates) =>
        set((s) => ({ profile: sanitizeProfile({ ...s.profile, ...updates }) })),

      setReminderInterval: async (minutes) => {
        set({ reminderInterval: minutes });
        await rescheduleAllReminders(minutes);
      },

      setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),

      updateQuickPreset: (index, preset) =>
        set((s) => {
          if (index < 0 || index >= s.quickPresets.length) return s;
          const quickPresets = [...s.quickPresets];
          quickPresets[index] = preset;
          return { quickPresets };
        }),

      clearAllData: () => {
        set(createInitialState());
        rescheduleAllReminders(DEFAULT_REMINDER_INTERVAL);
      },
    }),
    {
      name: "hydration-storage",
      version: 1,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (s): PersistedState => ({
        logs: s.logs,
        lastDate: s.lastDate,
        weeklyHistory: s.weeklyHistory,
        profile: s.profile,
        reminderInterval: s.reminderInterval,
        hapticsEnabled: s.hapticsEnabled,
        quickPresets: s.quickPresets,
      }),
      migrate: (persisted, version) => {
        const state = { ...(persisted as Record<string, unknown>) };

        if (version < 1) {
          // v0 stored the profile under its own key and kept redundant totals.
          let legacyProfile: Partial<UserProfile> | null = null;
          try {
            const raw = mmkvStorage.getItem(LEGACY_PROFILE_KEY);
            legacyProfile = raw ? JSON.parse(raw) : null;
          } catch {
            legacyProfile = null;
          }
          state.profile = sanitizeProfile(legacyProfile);
          mmkvStorage.removeItem(LEGACY_PROFILE_KEY);

          delete state.intake;
          delete state.weeklyVolume;
          delete state.lastWeekReset;
          delete state.alwaysNotify;
        }

        return state as unknown as PersistedState;
      },
    },
  ),
);
