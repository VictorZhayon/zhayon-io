import { useState } from "react";

export type SeasonId =
  | "default"
  | "christmas"
  | "new-year"
  | "birthday"
  | "lent"
  | "easter"
  | "independence";

/**
 * Meeus/Jones/Butcher Gregorian Computus algorithm.
 * Returns Easter Sunday for any given Gregorian year in local time.
 */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/**
 * Determines the active seasonal theme purely from a calendar date.
 * - New Year: Jan 1 – Jan 5
 * - Birthday: March 13 (takes precedence if falling during Lent)
 * - Lent: Ash Wednesday (Easter - 46 days) through Holy Saturday (Easter - 1 day)
 * - Easter: Easter Sunday through Easter Octave (Easter + 6 days)
 * - Independence Day (Nigeria): October 1
 * - Christmas / Advent: December 1 – December 31
 */
export function getSeasonForDate(date: Date = new Date()): SeasonId {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed (0 = Jan, 11 = Dec)
  const day = date.getDate();

  // New Year (Jan 1 – Jan 5)
  if (month === 0 && day >= 1 && day <= 5) {
    return "new-year";
  }

  // Birthday (March 13) — prioritized even during Lent
  if (month === 2 && day === 13) {
    return "birthday";
  }

  // Nigerian Independence Day (October 1)
  if (month === 9 && day === 1) {
    return "independence";
  }

  // Christmas / Advent (December 1 – December 31)
  if (month === 11) {
    return "christmas";
  }

  // Movable liturgical calendar around Easter Sunday
  const todayMidnight = new Date(year, month, day).getTime();
  const easterMidnight = getEasterSunday(year).getTime();
  const diffDays = Math.round((todayMidnight - easterMidnight) / (1000 * 60 * 60 * 24));

  // Easter Sunday through Easter Octave (7 days)
  if (diffDays >= 0 && diffDays <= 6) {
    return "easter";
  }

  // Lent: Ash Wednesday (Easter - 46 days) through Holy Saturday (Easter - 1 day)
  if (diffDays >= -46 && diffDays <= -1) {
    return "lent";
  }

  return "default";
}

/**
 * Returns the active season based on the visitor's current local date.
 */
export function getActiveSeason(): SeasonId {
  return getSeasonForDate(new Date());
}

/**
 * Applies the active season attribute to `<html>`.
 */
export function applySeasonToDocument(season: SeasonId): void {
  if (typeof document === "undefined") return;
  if (season === "default") {
    document.documentElement.removeAttribute("data-season");
  } else {
    document.documentElement.setAttribute("data-season", season);
  }
}

/**
 * Hook returning the current calendar-driven seasonal theme.
 */
export function useActiveSeason(): SeasonId {
  const [season] = useState<SeasonId>(() => getActiveSeason());
  return season;
}
