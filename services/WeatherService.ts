export interface WeatherData {
  tempC: number;
  condition: string;
}

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const TIMEOUT_MS = 8000;

/**
 * Current conditions from OpenWeather. Returns null when no key is configured
 * or the request fails — the UI simply hides the weather line rather than
 * showing made-up numbers.
 */
export const getWeatherData = async (
  latitude: number,
  longitude: number,
): Promise<WeatherData | null> => {
  if (!API_KEY) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const url =
      `https://api.openweathermap.org/data/2.5/weather` +
      `?lat=${latitude.toFixed(2)}&lon=${longitude.toFixed(2)}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Weather API returned ${response.status}`);

    const data = await response.json();
    const tempC = data?.main?.temp;
    if (typeof tempC !== "number") throw new Error("Unexpected weather payload");

    return { tempC, condition: data.weather?.[0]?.main ?? "" };
  } catch (error) {
    if (__DEV__) console.warn("Weather fetch failed:", error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
};
