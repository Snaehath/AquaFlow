# AquaFlow 💧

**AquaFlow** is a calm, pressure-free hydration companion built with React Native and Expo. One-tap logging, a living water bottle, gentle waking-hour reminders, and fully on-device storage.

> *"AquaFlow doesn't manage your hydration. It helps you remember it, record it, and stay aware of it."*

**Website & privacy policy:** https://snaehath.github.io/AquaFlow/

---

## ✨ Features

- **Living water bottle**: two layered waves rendered on the UI thread (Reanimated + SVG), with liquid colour that morphs to match the last drink.
- **One-tap logging**: tap the bottle (250 ml) or one of four customizable presets (hold to edit). Use **+ Custom** for any amount and drink type, and every log can be undone.
- **Awareness, not pressure**: a daily reference of 33 ml/kg × activity level, never a quota. Bottles keep filling with no streaks or targets.
- **Waking-hours reminders**: every 90 min, 2 h, 3 h, or off, and only between 8 AM and 10 PM. They are scheduled locally.
- **Ambient weather (optional)**: the local temperature in °C or °F, shown only when location is allowed and an API key is configured.
- **History**: Today and This Week totals, a weekly rhythm chart, a breakdown of today's drinks, and a timeline you can edit.
- **Private by design**: no accounts, analytics or ads, and all data is stored on-device with MMKV.

---

## 🚀 Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Expo SDK 54** + **Expo Router** | Runtime, toolchain, file-based navigation |
| **NativeWind v5** (Tailwind CSS v4) | Styling |
| **Zustand** + **react-native-mmkv** | State with synchronous, versioned persistence |
| **Reanimated 4** + **react-native-svg** | Bottle physics and UI animation |
| **Expo Notifications / Location / Haptics** | Reminders, ambient weather, tactile feedback |
| **Lucide React Native** | Icons |

---

## 📁 Project Structure

```
aquaFlow/
├── app/
│   ├── _layout.tsx            # Root stack, splash, permissions, day rollover on foreground
│   ├── index.tsx              # Dashboard
│   ├── history.tsx            # Weekly rhythm, drinks breakdown, timeline
│   └── settings.tsx           # Profile, reminders, display, data & privacy
├── components/
│   ├── hydration/             # WaterBottle, ProgressSection, QuickAdd, CustomLogModal,
│   │                          # BeveragePicker, HydrationHeader, WeatherCard
│   └── ui/                    # BottomSheet, Card, OptionButton, ScreenHeader, Toast, RippleBurst
├── constants/index.ts         # Palette, beverages, defaults, reminder options
├── hooks/useHydration.ts      # Derived daily stats (intake, progress, bottles)
├── services/                  # Notifications, location, weather, MMKV adapter
├── store/                     # hydrationStore (persisted), weatherStore, toastStore
├── utils/                     # date, hydration maths, haptics
├── index.html + site/         # Landing page & privacy policy (GitHub Pages)
└── types.ts
```

**State model.** `hydrationStore` persists today's `logs`, per-day `weeklyHistory`, `profile`, and preferences. Today's total is always derived from `logs`, never stored separately. When the date changes, `checkDayReset()` (run on launch, on foreground, and before each log) moves the day's total into history.

---

## 🛠️ Getting Started

Prerequisites: Node.js 18+, plus Android Studio or Xcode for development builds.

```bash
git clone https://github.com/Snaehath/AquaFlow.git
cd AquaFlow
npm install
```

Optional: to enable weather, create a `.env` file:

```env
EXPO_PUBLIC_WEATHER_API_KEY=your_openweather_api_key
```

> `EXPO_PUBLIC_*` values are bundled into the app. Use a free-tier key restricted to the Current Weather endpoint.

AquaFlow uses native modules (MMKV, Reanimated), so run it with a **development build**:

```bash
npm run android     # or: npm run ios
npm run check       # lint + type-check
```

---

## 🔒 Privacy

All hydration data stays on the device. If location is allowed, approximate coordinates (rounded to about 1 km) are sent to OpenWeather to fetch the temperature, and they are never stored. Read the full [Privacy Policy](https://snaehath.github.io/AquaFlow/#privacy).
