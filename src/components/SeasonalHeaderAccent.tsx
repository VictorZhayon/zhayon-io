import { useActiveSeason } from "@/lib/seasons";

const CHRISTMAS_BULBS = [
  { x: 35, y: 12, color: "#f6c453", glow: "rgba(246, 196, 83, 0.55)", delay: "0s" },
  { x: 100, y: 18, color: "#e04850", glow: "rgba(224, 72, 80, 0.50)", delay: "0.9s" },
  { x: 165, y: 12, color: "#fff3cf", glow: "rgba(255, 243, 207, 0.55)", delay: "1.7s" },
  { x: 235, y: 12, color: "#2ea86e", glow: "rgba(46, 168, 110, 0.50)", delay: "0.4s" },
  { x: 300, y: 18, color: "#f6c453", glow: "rgba(246, 196, 83, 0.55)", delay: "2.1s" },
  { x: 365, y: 12, color: "#e04850", glow: "rgba(224, 72, 80, 0.50)", delay: "1.2s" },
  { x: 435, y: 12, color: "#fff3cf", glow: "rgba(255, 243, 207, 0.55)", delay: "2.6s" },
  { x: 500, y: 18, color: "#2ea86e", glow: "rgba(46, 168, 110, 0.50)", delay: "0.7s" },
  { x: 565, y: 12, color: "#f6c453", glow: "rgba(246, 196, 83, 0.55)", delay: "1.5s" },
  { x: 635, y: 12, color: "#e04850", glow: "rgba(224, 72, 80, 0.50)", delay: "2.3s" },
  { x: 700, y: 18, color: "#fff3cf", glow: "rgba(255, 243, 207, 0.55)", delay: "0.2s" },
  { x: 765, y: 12, color: "#2ea86e", glow: "rgba(46, 168, 110, 0.50)", delay: "1.8s" },
  { x: 835, y: 12, color: "#f6c453", glow: "rgba(246, 196, 83, 0.55)", delay: "1.0s" },
  { x: 900, y: 18, color: "#e04850", glow: "rgba(224, 72, 80, 0.50)", delay: "2.8s" },
  { x: 965, y: 12, color: "#fff3cf", glow: "rgba(255, 243, 207, 0.55)", delay: "0.5s" },
  { x: 1035, y: 12, color: "#2ea86e", glow: "rgba(46, 168, 110, 0.50)", delay: "2.0s" },
  { x: 1100, y: 18, color: "#f6c453", glow: "rgba(246, 196, 83, 0.55)", delay: "1.3s" },
  { x: 1165, y: 12, color: "#e04850", glow: "rgba(224, 72, 80, 0.50)", delay: "2.4s" },
];

/**
 * Subtle seasonal accent anchored cleanly along the bottom edge of the top Navbar.
 * - Christmas: Delicate draping festoon wire with warm breathing fairy lights
 * - Independence: Minimalist 2.5px Green–White–Green Nigerian flag hairline ribbon
 * - Lent / Easter: Whisper-thin liturgical violet or resurrection-gold hairline
 */
export function SeasonalHeaderAccent() {
  const season = useActiveSeason();

  if (season === "christmas") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-0 right-0 h-8 overflow-hidden select-none"
      >
        <svg
          viewBox="0 0 1200 32"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-8"
        >
          {/* Scalloped dark wire draping gently across the header edge */}
          <path
            d="M 0 1 Q 100 22 200 1 Q 300 22 400 1 Q 500 22 600 1 Q 700 22 800 1 Q 900 22 1000 1 Q 1100 22 1200 1"
            fill="none"
            stroke="currentColor"
            className="text-foreground/25 dark:text-foreground/20"
            strokeWidth="1.2"
          />

          {/* Miniature incandescent bulbs with soft breathing glow */}
          {CHRISTMAS_BULBS.map((bulb, i) => (
            <g
              key={i}
              className="seasonal-animated"
              style={{
                animation: `bulbTwinkle 3.8s ease-in-out ${bulb.delay} infinite`,
              }}
            >
              {/* Socket cap */}
              <rect
                x={bulb.x - 1.6}
                y={bulb.y - 3}
                width="3.2"
                height="3.2"
                rx="0.6"
                fill="currentColor"
                className="text-foreground/45"
              />
              {/* Soft halo glow */}
              <circle cx={bulb.x} cy={bulb.y + 4} r="7.5" fill={bulb.glow} opacity="0.45" />
              {/* Teardrop glass bulb */}
              <ellipse cx={bulb.x} cy={bulb.y + 3.6} rx="2.5" ry="3.7" fill={bulb.color} />
              {/* Specular filament dot */}
              <circle cx={bulb.x - 0.6} cy={bulb.y + 2.4} r="0.8" fill="#ffffff" opacity="0.8" />
            </g>
          ))}
        </svg>
      </div>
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
