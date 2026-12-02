import { Cloud, CloudRain, Snowflake, Sun } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { COLORS } from "@/constants";
import { TempUnit, WeatherState } from "@/types";
import { celsiusToFahrenheit } from "@/utils/hydration";

const pickIcon = (condition: string, tempC: number) => {
  const key = condition.toLowerCase();
  if (/rain|drizzle|thunder/.test(key)) return CloudRain;
  if (key.includes("snow")) return Snowflake;
  if (/cloud|mist|fog|haze/.test(key)) return Cloud;
  return tempC >= 24 ? Sun : Cloud;
};

interface WeatherCardProps {
  weather: WeatherState | null;
  unit: TempUnit;
}

/** Quiet ambient context: "24°C · Chennai". */
const WeatherCard = ({ weather, unit }: WeatherCardProps) => {
  if (!weather) return null;

  const { tempC, condition, city } = weather;
  const temp = Math.round(unit === "F" ? celsiusToFahrenheit(tempC) : tempC);
  const Icon = pickIcon(condition, tempC);

  return (
    <View className="flex-row items-center justify-center mt-4">
      <Icon size={13} color={COLORS.primary} />
      <Text className="text-sky-900/50 text-xs font-medium ml-1.5">
        {temp}°{unit}
        {city ? ` · ${city}` : ""}
      </Text>
    </View>
  );
};

export default WeatherCard;
