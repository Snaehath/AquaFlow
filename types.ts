export type BeverageType = "water" | "coffee" | "tea" | "juice" | "electrolyte";
export type ActivityLevel = 1 | 1.2 | 1.5;
export type TempUnit = "C" | "F";

export interface HydrationLog {
  id: string;
  amount: number;
  type: BeverageType;
  timestamp: number;
}

export interface UserProfile {
  weight: number;
  activityLevel: ActivityLevel;
  tempUnit: TempUnit;
}

export interface QuickPreset {
  id: string;
  label: string;
  amount: number;
  type: BeverageType;
}

export interface DailyHistoryEntry {
  /** Local calendar date, YYYY-MM-DD */
  date: string;
  volume: number;
}

export interface WeatherState {
  tempC: number;
  condition: string;
  city: string | null;
}
