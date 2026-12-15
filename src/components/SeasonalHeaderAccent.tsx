import { useActiveSeason } from "@/lib/seasons";

/**
 * Subtle seasonal hairline accent anchored cleanly along the bottom edge of the top Navbar.
 * - Christmas: Whisper-thin warm champagne-gold winter hairline
 * - Independence: Minimalist 2.5px Green–White–Green Nigerian flag hairline ribbon
 * - Lent / Easter: Whisper-thin liturgical violet or resurrection-gold hairline
 */
export function SeasonalHeaderAccent() {
  const season = useActiveSeason();

  if (season === "christmas") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/35 dark:via-amber-200/30 to-transparent"
      />
    );
  }

  if (season === "independence") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2.5px] flex opacity-75"
      >
        <div className="flex-1 bg-[#008751]" />
        <div className="flex-1 bg-white dark:bg-white/90" />
        <div className="flex-1 bg-[#008751]" />
      </div>
    );
  }

  if (season === "lent") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-600/45 dark:via-purple-400/40 to-transparent"
      />
    );
  }

  if (season === "easter") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/50 dark:via-amber-300/45 to-transparent"
      />
    );
  }

  return null;
}
