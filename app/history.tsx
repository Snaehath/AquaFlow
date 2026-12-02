import { Trash2 } from "lucide-react-native";
import React, { useState } from "react";
import { DimensionValue, FlatList, Text, View } from "react-native";

import { Card, SectionLabel } from "@/components/ui/Card";
import CelPressable, { CEL_EDGE } from "@/components/ui/CelPressable";
import Screen from "@/components/ui/Screen";
import Sparkle from "@/components/ui/Sparkle";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { BEVERAGE_TYPES, COLORS, getBeverage } from "@/constants";
import { useHydrationStore } from "@/store/hydrationStore";
import { HydrationLog } from "@/types";
import { formatTime, getCurrentWeek } from "@/utils/date";
import { hapticLight } from "@/utils/haptics";
import { formatVolume, sumLogs } from "@/utils/hydration";

const COLLAPSED_COUNT = 4;
const MIN_CHART_SCALE_ML = 2000;

const LogRow = ({
  log,
  onRemove,
}: {
  log: HydrationLog;
  onRemove: (id: string) => void;
}) => {
  const beverage = getBeverage(log.type);
  const Icon = beverage.icon;
  return (
    <View
      className={`bg-white p-3.5 rounded-3xl mb-3 flex-row items-center justify-between mx-6 ${CEL_EDGE}`}
    >
      <View className="flex-row items-center flex-1 pr-2">
        <View
          className={`w-11 h-11 rounded-2xl mr-3 items-center justify-center border-2 border-sky-900 ${beverage.tileClass}`}
        >
          <Icon size={19} color={beverage.accent} strokeWidth={2.6} />
        </View>
        <View className="flex-1">
          <Text className="text-sky-950 font-black text-sm">
            {log.amount} ml {beverage.label}
          </Text>
          <Text className="text-sky-500 text-[11px] font-bold mt-0.5">
            {formatTime(log.timestamp)}
          </Text>
        </View>
      </View>
      <CelPressable
        onPress={() => {
          hapticLight();
          onRemove(log.id);
        }}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${log.amount} ml ${beverage.label}`}
        hitSlop={8}
        className="w-9 h-9 bg-red-50 rounded-xl items-center justify-center"
      >
        <Trash2 size={14} color={COLORS.danger} strokeWidth={2.6} />
      </CelPressable>
    </View>
  );
};

const History = () => {
  const logs = useHydrationStore((s) => s.logs);
  const weeklyHistory = useHydrationStore((s) => s.weeklyHistory);
  const removeLog = useHydrationStore((s) => s.removeLog);
  const [expanded, setExpanded] = useState(false);

  const stats = (() => {
    const todayTotal = sumLogs(logs);
    const byDate = new Map(weeklyHistory.map((h) => [h.date, h.volume]));

    const week = getCurrentWeek().map((day) => ({
      ...day,
      volume: day.isToday ? todayTotal : (byDate.get(day.dateKey) ?? 0),
    }));
    const weekTotal = week.reduce((sum, d) => sum + d.volume, 0);
    const daysSoFar = week.findIndex((d) => d.isToday) + 1 || 7;
    const chartMax = Math.max(MIN_CHART_SCALE_ML, ...week.map((d) => d.volume));

    const breakdown = BEVERAGE_TYPES.map((type) => ({
      type,
      volume: sumLogs(logs.filter((l) => l.type === type)),
    })).filter((b) => b.volume > 0);

    return {
      todayTotal,
      week,
      weekTotal,
      chartMax,
      dailyAverage: Math.round(weekTotal / daysSoFar),
      breakdown,
    };
  })();

  const renderItem = ({ item }: { item: HydrationLog }) => (
    <LogRow log={item} onRemove={removeLog} />
  );

  const header = (
    <View>
      {/* Summary */}
      <View className="px-6 py-2">
        <Card className="p-5 flex-row justify-between items-center">
          <View className="flex-1">
            <SectionLabel className="mb-1">Today</SectionLabel>
            <Text className="text-sky-950 text-2xl font-black">
              {formatVolume(stats.todayTotal)}
            </Text>
          </View>
          <View className="w-0.5 h-10 bg-sky-900/15 mx-4 rounded-full" />
          <View className="flex-1">
            <SectionLabel className="mb-1">This week</SectionLabel>
            <Text className="text-sky-950 text-2xl font-black">
              {formatVolume(stats.weekTotal)}
            </Text>
          </View>
        </Card>
      </View>

      {/* Weekly rhythm */}
      <View className="px-6 my-3">
        <Card className="p-5">
          <View className="flex-row justify-between items-center mb-3 px-1">
            <SectionLabel>Week</SectionLabel>
            <Text className="text-sky-600/70 text-xs font-semibold">
              ~{formatVolume(stats.dailyAverage)} a day
            </Text>
          </View>

          <View
            className="h-24 flex-row justify-between items-end px-2 mt-3"
            accessible
            accessibilityLabel={stats.week
              .filter((d) => !d.isFuture)
              .map((d) => `${d.dateKey}: ${d.volume} ml`)
              .join(", ")}
          >
            {stats.week.map((day) => {
              const pct = Math.max(
                6,
                Math.min(100, (day.volume / stats.chartMax) * 100),
              );
              return (
                <View key={day.dateKey} className="items-center flex-1">
                  <View className="h-16 w-full items-center justify-end">
                    <View className="w-3.5 h-full bg-sky-50 rounded-full justify-end overflow-hidden border-2 border-sky-900">
                      <View
                        style={{ height: `${pct}%` as DimensionValue }}
                        className={`w-full rounded-full ${
                          day.isToday
                            ? "bg-sky-400"
                            : day.isFuture
                              ? "bg-transparent"
                              : "bg-sky-200"
                        }`}
                      />
                    </View>
                  </View>
                  <Text
                    className={`text-[10px] mt-2 ${
                      day.isToday
                        ? "text-sky-700 font-black"
                        : "text-sky-900/40 font-semibold"
                    }`}
                  >
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>
      </View>

      {/* Drinks breakdown */}
      {stats.breakdown.length > 0 && (
        <View className="px-6 mb-4">
          <Card className="p-5">
            <SectionLabel className="mb-3 px-1">Drinks</SectionLabel>
            <View className="h-4 w-full bg-sky-50 rounded-full flex-row overflow-hidden mb-3 border-2 border-sky-900">
              {stats.breakdown.map(({ type, volume }) => (
                <View
                  key={type}
                  style={{
                    width:
                      `${(volume / stats.todayTotal) * 100}%` as DimensionValue,
                    backgroundColor: getBeverage(type).color,
                  }}
                  className="h-full"
                />
              ))}
            </View>
            <View className="flex-row flex-wrap gap-2">
              {stats.breakdown.map(({ type, volume }) => {
                const beverage = getBeverage(type);
                return (
                  <View
                    key={type}
                    className="flex-row items-center bg-white px-2.5 py-1 rounded-xl border-2 border-sky-900"
                  >
                    <View
                      style={{ backgroundColor: beverage.color }}
                      className="w-2.5 h-2.5 rounded-full mr-1.5 border border-sky-900"
                    />
                    <Text className="text-sky-950 font-black text-xs">
                      {beverage.label}{" "}
                      <Text className="text-sky-400 text-[10px]">
                        ({Math.round((volume / stats.todayTotal) * 100)}%)
                      </Text>
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>
        </View>
      )}

      <SectionLabel className="mt-2 mb-3 ml-8">Today</SectionLabel>
    </View>
  );

  const footer =
    logs.length > COLLAPSED_COUNT ? (
      <CelPressable
        onPress={() => setExpanded((e) => !e)}
        accessibilityRole="button"
        className="bg-white p-3.5 rounded-2xl items-center justify-center mt-1 mb-10 mx-6"
      >
        <Text className="text-sky-900 font-black text-xs">
          {expanded ? "Show less" : `Show all ${logs.length}`}
        </Text>
      </CelPressable>
    ) : (
      <View className="h-10" />
    );

  const empty = (
    <View className="items-center justify-center py-12 px-8">
      <Sparkle size={22} />
      <Text className="text-sky-900/50 font-black text-sm mt-2">
        Nothing yet today
      </Text>
    </View>
  );

  return (
    <Screen>
      <ScreenHeader title="History" />
      <FlatList
        data={expanded ? logs : logs.slice(0, COLLAPSED_COUNT)}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ListFooterComponent={logs.length > 0 ? footer : null}
        ListEmptyComponent={empty}
      />
    </Screen>
  );
};

export default History;
