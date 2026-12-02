const pad = (n: number) => String(n).padStart(2, "0");

/** Local-time calendar key (YYYY-MM-DD). Never use toISOString() for this: it is UTC. */
export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const getTodayString = (): string => toDateKey(new Date());

export interface WeekDay {
  dateKey: string;
  label: string;
  isToday: boolean;
  isFuture: boolean;
}

const WEEK_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

/** Monday → Sunday of the current local week. */
export const getCurrentWeek = (now: Date = new Date()): WeekDay[] => {
  const todayKey = toDateKey(now);
  const offsetToMonday = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offsetToMonday);

  return WEEK_LABELS.map((label, i) => {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const dateKey = toDateKey(day);
    return {
      dateKey,
      label,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    };
  });
};

export const formatDate = (date: Date): string =>
  date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

export const formatTime = (timestamp: number): string =>
  new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
