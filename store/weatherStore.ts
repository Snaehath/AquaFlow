import { create } from "zustand";
import { getCurrentLocation } from "@/services/LocationService";
import { getWeatherData } from "@/services/WeatherService";
import { WeatherState } from "@/types";

const STALE_AFTER_MS = 30 * 60 * 1000;

interface WeatherStore {
  weather: WeatherState | null;
  fetchedAt: number;
  isFetching: boolean;
  /** Fetches weather unless a fresh value exists or a request is in flight. */
  refresh: () => Promise<void>;
}

export const useWeatherStore = create<WeatherStore>((set, get) => ({
  weather: null,
  fetchedAt: 0,
  isFetching: false,

  refresh: async () => {
    const { isFetching, fetchedAt } = get();
    if (isFetching || Date.now() - fetchedAt < STALE_AFTER_MS) return;

    set({ isFetching: true });
    try {
      const location = await getCurrentLocation();
      if (!location) return;

      const data = await getWeatherData(location.latitude, location.longitude);
      if (!data) return;

      set({ weather: { ...data, city: location.city }, fetchedAt: Date.now() });
    } finally {
      set({ isFetching: false });
    }
  },
}));
