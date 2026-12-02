import {
  Coffee,
  Droplets,
  GlassWater,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { BeverageType, QuickPreset, UserProfile } from "@/types";

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------
export const COLORS = {
  canvas: "#f0f9ff",
  primary: "#0ea5e9",
  primaryDeep: "#0284c7",
  border: "#e0f2fe",
  ink: "#082f49",
  inkSoft: "#075985",
  placeholder: "#93c5fd",
  muted: "#94a3b8",
  danger: "#ef4444",
  white: "#ffffff",
  /** Cel-shading outline colour (Tailwind sky-900) used across the anime style. */
  line: "#0c4a6e",
  /** Flat cel highlight / sparkle colours. */
  sun: "#fde68a",
  cloud: "#bae6fd",
} as const;

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------
export const DEFAULT_PROFILE: UserProfile = {
  weight: 70,
  activityLevel: 1,
  tempUnit: "C",
};

export const WEIGHT_MIN_KG = 20;
export const WEIGHT_MAX_KG = 300;
export const ML_PER_KG = 33;

// ---------------------------------------------------------------------------
// Logging
// ---------------------------------------------------------------------------
export const MAX_SINGLE_LOG_ML = 3000;
export const DEFAULT_LOG_ML = 250;
/** Days of per-day totals kept for the history chart. */
export const HISTORY_RETENTION_DAYS = 14;

export const DEFAULT_QUICK_PRESETS: QuickPreset[] = [
  { id: "preset_1", label: "Glass", amount: 250, type: "water" },
  { id: "preset_2", label: "Coffee", amount: 350, type: "coffee" },
  { id: "preset_3", label: "Bottle", amount: 500, type: "water" },
  { id: "preset_4", label: "Electrolytes", amount: 500, type: "electrolyte" },
];

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------
export const WAKING_START_HOUR = 8; // 8:00 AM
export const WAKING_END_HOUR = 22; // 10:00 PM
export const DEFAULT_REMINDER_INTERVAL = 90;

export const REMINDER_OPTIONS = [
  { label: "Every 90m", value: 90 },
  { label: "Every 2h", value: 120 },
  { label: "Every 3h", value: 180 },
  { label: "Off", value: 0 },
] as const;

export const REMINDER_MESSAGES = [
  {
    title: "💧 A little hydration break",
    body: "Have some water when you're ready.",
  },
  { title: "💧 How about a sip?", body: "Your bottle might be waiting." },
  { title: "💧 Take a moment", body: "A little water sounds nice." },
  { title: "💧 Gentle pause", body: "Take your time and stay refreshed." },
  { title: "💧 Just a reminder", body: "Have a drink when you feel like it." },
  { title: "💧 Quiet refresh", body: "A small sip whenever you'd like." },
] as const;

// ---------------------------------------------------------------------------
// Beverages
// ---------------------------------------------------------------------------
export interface BeverageConfig {
  label: string;
  /** Liquid colour inside the bottle and in charts. */
  color: string;
  /** Icon colour on light surfaces. */
  accent: string;
  /** Flat tile background class (full literal so Tailwind picks it up). */
  tileClass: string;
  icon: LucideIcon;
}

export const BEVERAGE_TYPES: BeverageType[] = [
  "water",
  "coffee",
  "tea",
  "juice",
  "electrolyte",
];

export const BEVERAGES: Record<BeverageType, BeverageConfig> = {
  water: {
    label: "Water",
    color: "#38bdf8",
    accent: "#0ea5e9",
    tileClass: "bg-sky-100",
    icon: Droplets,
  },
  coffee: {
    label: "Coffee",
    color: "#78350f",
    accent: "#d97706",
    tileClass: "bg-amber-100",
    icon: Coffee,
  },
  tea: {
    label: "Tea",
    color: "#4ade80",
    accent: "#059669",
    tileClass: "bg-emerald-100",
    icon: GlassWater,
  },
  juice: {
    label: "Juice",
    color: "#fb923c",
    accent: "#ea580c",
    tileClass: "bg-orange-100",
    icon: Sparkles,
  },
  electrolyte: {
    label: "Electrolytes",
    color: "#22d3ee",
    accent: "#0891b2",
    tileClass: "bg-cyan-100",
    icon: Zap,
  },
};

export const getBeverage = (type: BeverageType): BeverageConfig =>
  BEVERAGES[type] ?? BEVERAGES.water;
