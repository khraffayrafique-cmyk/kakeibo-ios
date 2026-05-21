import { useState } from 'react';

const STORAGE_KEY = 'kakeibo_cycle_start_day';

export const useCycleSettings = () => {
  const [cycleStartDay, setCycleStartDayState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? parseInt(stored, 10) : 1;
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= 28 ? parsed : 1;
  });

  const setCycleStartDay = (day) => {
    localStorage.setItem(STORAGE_KEY, String(day));
    setCycleStartDayState(day);
  };

  return { cycleStartDay, setCycleStartDay };
};

// Given a cycle anchor (year, month, startDay), return the inclusive [start, end) range
export const getCycleRange = (year, month, startDay) => {
  const start = new Date(year, month, startDay);
  const end = new Date(year, month + 1, startDay); // exclusive — JS handles month overflow
  return { start, end };
};

// Human-readable label for the cycle period
export const getCycleLabel = (year, month, cycleStartDay, MONTHS) => {
  if (cycleStartDay === 1) return `${MONTHS[month]} ${year}`;

  const { start, end: endExclusive } = getCycleRange(year, month, cycleStartDay);
  const end = new Date(endExclusive.getTime() - 86400000); // last day (inclusive)

  const startStr = `${MONTHS[start.getMonth()].slice(0, 3)} ${start.getDate()}`;
  const endStr   = `${MONTHS[end.getMonth()].slice(0, 3)} ${end.getDate()}, ${end.getFullYear()}`;
  return `${startStr} – ${endStr}`;
};

// Determine the cycle month/year for "today" given a cycleStartDay
export const getCurrentCycle = (cycleStartDay) => {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth();
  const year = now.getFullYear();

  if (day >= cycleStartDay) return { month, year };

  // Still in previous month's cycle
  return month === 0
    ? { month: 11, year: year - 1 }
    : { month: month - 1, year };
};
