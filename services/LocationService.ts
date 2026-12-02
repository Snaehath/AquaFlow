import * as Location from "expo-location";

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string | null;
}

const LAST_KNOWN_MAX_AGE_MS = 30 * 60 * 1000;

/** Asks once; never re-prompts after the user has declined. */
export const requestLocationPermission = async (): Promise<boolean> => {
  try {
    const current = await Location.getForegroundPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const { granted } = await Location.requestForegroundPermissionsAsync();
    return granted;
  } catch {
    return false;
  }
};

/** Coarse position (weather only) — never prompts. Returns null without permission. */
export const getCurrentLocation = async (): Promise<LocationData | null> => {
  try {
    const { granted } = await Location.getForegroundPermissionsAsync();
    if (!granted) return null;

    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));

    const { latitude, longitude } = position.coords;

    let city: string | null = null;
    try {
      const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
      city = address?.city ?? address?.subregion ?? address?.region ?? null;
    } catch {
      // City name is cosmetic; weather still works without it.
    }

    return { latitude, longitude, city };
  } catch (error) {
    if (__DEV__) console.warn("Location unavailable:", error);
    return null;
  }
};
