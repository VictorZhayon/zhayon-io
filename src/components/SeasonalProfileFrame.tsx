import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useActiveSeason } from "@/lib/seasons";
import { playCelebrationChord } from "@/lib/sound";

interface SeasonalProfileFrameProps {
  children: React.ReactNode;
}

const HAT_SPARKLES = Array.from({ length: 12 }, (_, idx) => {
  const angle = (Math.PI * 2 * idx) / 12 + (idx % 2 === 0 ? 0.12 : -0.12);
  const dist = 34 + (idx % 3) * 14;
  return {
    id: idx,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist - 14,
    size: idx % 2 === 0 ? 7 : 5,
  };
});

/**
 * Wraps the circular profile portrait with bespoke, season-specific SVG craftsmanship.
 * - Christmas: Layered pine wreath with holly berries, gold accents & crimson ribbon bow
 * - Birthday: Clickable editorial party hat that bursts golden sparkles
 * - Lent: Minimalist fine-line crown-of-thorns ring & liturgical cross emblem
 * - Easter: Radiant resurrection dawn halo & slender golden empty cross
 * - Independence: Emerald-white ring accent & subtle waving Nigerian flag lapel pin
 * - New Year: Champagne-gold halo ring with delicate starburst glints
 */
export function SeasonalProfileFrame({ children }: SeasonalProfileFrameProps) {
  const season = useActiveSeason();
  const [burstKey, setBurstKey] = useState(0);
  const [hatWiggle, setHatWiggle] = useState(false);

  const handleHatPop = (e: React.MouseEvent) => {
    e.stopPropagation();
    playCelebrationChord();
    setBurstKey((k) => k + 1);
    setHatWiggle(true);
    window.setTimeout(() => setHatWiggle(false), 450);
  };

  if (season === "default") {
    return <>{children}</>;
  }

  // Generate 24 pine needle clusters around the wreath ring for Christmas
  const wreathClusters = Array.from({ length: 24 }, (_, idx) => idx * 15);
  // Generate 16 thorn sprigs for Lent
  const thornNodes = Array.from({ length: 16 }, (_, idx) => idx * 22.5);

  const topClearance =
    season === "birthday"
      ? "mt-6 sm:mt-8"
      : season === "christmas"
        ? "mt-3 sm:mt-4 mb-3"
        : season === "lent" || season === "easter"
          ? "mt-2"
          : "";

  return (
    <div className={`relative inline-block ${topClearance}`}>
      {/* Easter soft radiant dawn backdrop behind avatar */}
      {season === "easter" && (
        <div
          aria-hidden="true"
          className="seasonal-animated pointer-events-none absolute -inset-4 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(232, 188, 86, 0.24) 0%, rgba(232, 188, 86, 0.08) 55%, transparent 74%)",
            animation: "dawnPulse 6s ease-in-out infinite",
          }}
        />
      )}

      {/* Lent quiet violet halo behind avatar */}
      {season === "lent" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(132, 82, 174, 0.18) 0%, rgba(132, 82, 174, 0.04) 60%, transparent 75%)",
          }}
        />
      )}

      {/* Circular profile photo itself */}
      {children}

      {/* CHRISTMAS WREATH */}
      {season === "christmas" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -inset-[11%] w-[122%] h-[122%] overflow-visible drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
        >
          {/* Outer & inner evergreen bough fronds */}
          {wreathClusters.map((angle, i) => {
            const isAlt = i % 2 === 0;
            return (
              <g key={angle} transform={`rotate(${angle} 120 120)`}>
                {/* Deep pine needle frond */}
                <path
                  d="M 116 18 C 120 8, 128 8, 134 15 C 128 21, 121 23, 116 18 Z"
                  fill={isAlt ? "#14452f" : "#1c5b3e"}
                  stroke="#0d2e1f"
                  strokeWidth="0.6"
                />
                {/* Lighter spruce highlight needle */}
                <path
                  d="M 111 23 C 117 14, 125 14, 131 21 C 124 26, 117 27, 111 23 Z"
                  fill={isAlt ? "#236b49" : "#2b7c54"}
                  opacity="0.92"
                />
                {/* Delicate pine sprigs fanning outward */}
                <path
                  d="M 122 15 L 129 9 M 120 17 L 125 10 M 117 20 L 113 13"
                  stroke="#368f63"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
            );
          })}

          {/* Subtle golden filament weaving through the wreath */}
          <circle
            cx="120"
            cy="120"
            r="102"
            fill="none"
            stroke="#d8b058"
            strokeWidth="1"
            strokeDasharray="6 14"
            opacity="0.65"
          />

          {/* Holly berry clusters & warm gold ornaments around the wreath */}
          {[22, 68, 112, 248, 292, 338].map((angle) => (
            <g key={`berry-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <circle cx="118" cy="18" r="2.7" fill="#b8242e" />
              <circle cx="123" cy="20.5" r="2.5" fill="#9c1b24" />
              <circle cx="119.5" cy="23" r="2.3" fill="#cf313c" />
              <circle cx="117.3" cy="17.2" r="0.7" fill="#ffb8be" opacity="0.75" />
            </g>
          ))}

          {/* Tiny warm gold fairy pearls on wreath */}
          {[0, 45, 90, 135, 225, 270, 315].map((angle) => (
            <g key={`gold-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <circle cx="120" cy="16" r="2.2" fill="#e5be64" />
              <circle cx="119.4" cy="15.3" r="0.7" fill="#fff4d6" />
            </g>
          ))}

          {/* Refined Crimson Velvet Bow at Bottom Center */}
          <g transform="translate(120, 222)">
            {/* Ribbon tails */}
            <path
              d="M -3 3 L -15 24 L -7 21 L -1 7 Z"
              fill="#941b25"
              stroke="#6b1018"
              strokeWidth="0.6"
            />
            <path
              d="M 3 3 L 15 24 L 7 21 L 1 7 Z"
              fill="#a8202b"
              stroke="#6b1018"
              strokeWidth="0.6"
            />
            {/* Left & right bow loops */}
            <path
              d="M 0 0 C -14 -12, -26 -4, -22 6 C -18 14, -6 9, 0 2 Z"
              fill="#b82530"
              stroke="#78131c"
              strokeWidth="0.7"
            />
            <path
              d="M 0 0 C 14 -12, 26 -4, 22 6 C 18 14, 6 9, 0 2 Z"
              fill="#c72b37"
              stroke="#78131c"
              strokeWidth="0.7"
            />
            {/* Inner shadow folds */}
            <path
              d="M -4 1 C -11 -4, -17 -1, -15 4"
              fill="none"
              stroke="#7c141d"
              strokeWidth="1"
              opacity="0.6"
            />
            <path
              d="M 4 1 C 11 -4, 17 -1, 15 4"
              fill="none"
              stroke="#7c141d"
              strokeWidth="1"
              opacity="0.6"
            />
            {/* Center velvet knot with tiny gold trim */}
            <rect
              x="-4.5"
              y="-4"
              width="9"
              height="8.5"
              rx="3"
              fill="#9e1c26"
              stroke="#e5be64"
              strokeWidth="0.7"
            />
          </g>
        </svg>
      )}

      {/* BIRTHDAY PARTY HAT (Clickable — bursts golden sparkles!) */}
      {season === "birthday" && (
        <>
          <svg
            onClick={handleHatPop}
            role="button"
            aria-label="Pop birthday hat sparkles"
            viewBox="0 0 120 110"
            className="seasonal-animated pointer-events-auto cursor-pointer absolute -top-[34%] left-[44%] -translate-x-1/2 w-[54%] h-auto overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)] hover:brightness-110 transition-all"
            style={{
              transformOrigin: "50% 90%",
              transform: hatWiggle
                ? "translateX(-50%) rotate(22deg) scale(1.08)"
                : "translateX(-50%) rotate(12deg)",
              transition: "transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
          <defs>
            <linearGradient id="bdayHatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2a2245" />
              <stop offset="55%" stopColor="#3c2a5a" />
              <stop offset="100%" stopColor="#1e1834" />
            </linearGradient>
            <linearGradient id="bdayGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f6d88b" />
              <stop offset="50%" stopColor="#dfa642" />
              <stop offset="100%" stopColor="#b87e24" />
            </linearGradient>
            <clipPath id="hatConeClip">
              <path d="M 60 18 L 22 95 Q 60 105 98 95 Z" />
            </clipPath>
          </defs>

          {/* Hat cone body */}
          <path
            d="M 60 18 L 22 95 Q 60 105 98 95 Z"
            fill="url(#bdayHatGrad)"
            stroke="#e8bc62"
            strokeWidth="1.2"
          />

          {/* Diagonal golden editorial stripes clipped to cone */}
          <g clipPath="url(#hatConeClip)" opacity="0.88">
            <path d="M 15 45 L 105 22" stroke="url(#bdayGold)" strokeWidth="5.5" />
            <path d="M 15 68 L 105 45" stroke="url(#bdayGold)" strokeWidth="5.5" />
            <path d="M 15 91 L 105 68" stroke="url(#bdayGold)" strokeWidth="5.5" />
            <circle cx="48" cy="54" r="2.2" fill="#f9e6b2" />
            <circle cx="71" cy="70" r="2.4" fill="#f9e6b2" />
            <circle cx="42" cy="82" r="2" fill="#f9e6b2" />
          </g>

          {/* Scalloped gold trim along the base rim */}
          <path
            d="M 21 94 Q 30 101 38 97 Q 48 103 60 99 Q 72 103 82 97 Q 90 101 99 94"
            fill="none"
            stroke="url(#bdayGold)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Golden pom-pom at peak */}
          <circle cx="60" cy="14" r="8.5" fill="url(#bdayGold)" />
          <circle cx="57.5" cy="11.5" r="2.5" fill="#fff5d6" opacity="0.7" />

          {/* Tiny minimalist hand-drawn stars around the hat */}
          <path
            d="M 14 34 L 16 39 L 21 41 L 16 43 L 14 48 L 12 43 L 7 41 L 12 39 Z"
            fill="#ecc166"
            opacity="0.85"
          />
          <path
            d="M 102 28 L 103.5 32 L 107.5 33.5 L 103.5 35 L 102 39 L 100.5 35 L 96.5 33.5 L 100.5 32 Z"
            fill="#ecc166"
            opacity="0.75"
          />
        </svg>

        {/* Golden Sparkle Burst when hat is tapped */}
        <AnimatePresence>
          {burstKey > 0 && (
            <div
              key={burstKey}
              aria-hidden="true"
              className="pointer-events-none absolute -top-[24%] left-[46%] z-20"
            >
              {HAT_SPARKLES.map((s) => (
                <motion.svg
                  key={s.id}
                  viewBox="0 0 16 16"
                  width={s.size}
                  height={s.size}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                  animate={{ x: s.dx, y: s.dy, opacity: 0, scale: 1.15, rotate: 90 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                  className="absolute text-amber-400"
                >
                  <path
                    d="M 8 1 L 9.5 6.5 L 15 8 L 9.5 9.5 L 8 15 L 6.5 9.5 L 1 8 L 6.5 6.5 Z"
                    fill="currentColor"
                  />
                </motion.svg>
              ))}
            </div>
          )}
        </AnimatePresence>
        </>
      )}

      {/* LENT — Crown of Thorns hairline ring & minimalist Cross */}
      {season === "lent" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -inset-[8%] w-[116%] h-[116%] overflow-visible"
        >
          {/* Intertwined thorn-vine arcs */}
          <circle
            cx="120"
            cy="120"
            r="104"
            fill="none"
            stroke="currentColor"
            className="text-purple-700/45 dark:text-purple-300/35"
            strokeWidth="1.4"
          />
          <circle
            cx="120"
            cy="120"
            r="106.5"
            fill="none"
            stroke="currentColor"
            className="text-stone-600/40 dark:text-stone-400/30"
            strokeWidth="1"
            strokeDasharray="12 6 4 8"
          />
          {thornNodes.map((angle, i) => (
            <g key={`thorn-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <path
                d={i % 2 === 0 ? "M 119 16 L 125 9" : "M 121 15 L 115 9"}
                stroke="currentColor"
                className="text-stone-600/55 dark:text-purple-200/40"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Minimalist architectural Latin Cross resting gently at top crown */}
          <g transform="translate(120, 4)">
            <circle
              cx="0"
              cy="12"
              r="11"
              className="fill-background stroke-purple-700/40 dark:stroke-purple-300/35"
              strokeWidth="1"
            />
            <path
              d="M 0 5 V 19 M -4.5 9.5 H 4.5"
              stroke="currentColor"
              className="text-purple-800 dark:text-purple-200"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )}

      {/* EASTER — Radiant Golden Dawn Halo & Slender Empty Cross */}
      {season === "easter" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -inset-[9%] w-[118%] h-[118%] overflow-visible"
        >
          {/* Delicate radiant dawn rays around upper semicircle */}
          {[-60, -40, -20, 0, 20, 40, 60].map((angle) => (
            <g key={`ray-${angle}`} transform={`rotate(${angle} 120 120)`}>
              <line
                x1="120"
                y1="10"
                x2="120"
                y2={angle === 0 ? "-6" : "0"}
                stroke="#d9a843"
                strokeWidth={angle === 0 ? "1.3" : "0.9"}
                strokeLinecap="round"
                opacity={angle === 0 ? "0.7" : "0.42"}
              />
            </g>
          ))}

          {/* Golden halo hairline rings */}
          <circle
            cx="120"
            cy="120"
            r="103"
            fill="none"
            stroke="#d9a843"
            strokeWidth="1.35"
            opacity="0.6"
          />
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="#e8c36e"
            strokeWidth="0.7"
            strokeDasharray="3 7"
            opacity="0.45"
          />

          {/* Luminous Empty Cross emblem at crown */}
          <g transform="translate(120, 5)">
            <circle
              cx="0"
              cy="12"
              r="11.5"
              className="fill-background"
              stroke="#d9a843"
              strokeWidth="1.15"
            />
            <path
              d="M 0 4.5 V 19.5 M -5 9.5 H 5"
              stroke="#d49e32"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )}

      {/* INDEPENDENCE DAY (OCT 1) — Subtle Emerald Ring + Waving Nigerian Flag Pin */}
      {season === "independence" && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            className="pointer-events-none absolute -inset-[4%] w-[108%] h-[108%] overflow-visible"
          >
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="none"
              stroke="#008751"
              strokeWidth="1.5"
              opacity="0.45"
            />
          </svg>

          {/* Subtle Nigerian Flag Lapel Pin tucked at bottom-right rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 right-1 sm:bottom-2 sm:right-2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-background border border-emerald-600/40 shadow-md flex items-center justify-center"
          >
            <svg viewBox="0 0 30 20" className="w-5 h-3.5 rounded-[2px] overflow-hidden shadow-xs">
              <rect x="0" y="0" width="10" height="20" fill="#008751" />
              <rect x="10" y="0" width="10" height="20" fill="#ffffff" />
              <rect x="20" y="0" width="10" height="20" fill="#008751" />
            </svg>
          </div>
        </>
      )}

      {/* NEW YEAR — Subtle Champagne Gold Halo & Starburst Glints */}
      {season === "new-year" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -inset-[6%] w-[112%] h-[112%] overflow-visible"
        >
          <circle
            cx="120"
            cy="120"
            r="109"
            fill="none"
            stroke="#e0b65c"
            strokeWidth="1.15"
            opacity="0.48"
          />
          {/* Delicate 4-point champagne starburst glints */}
          <path
            d="M 196 34 L 198.5 41 L 205.5 43.5 L 198.5 46 L 196 53 L 193.5 46 L 186.5 43.5 L 193.5 41 Z"
            fill="#ecc46c"
            opacity="0.88"
          />
          <path
            d="M 38 48 L 39.5 52.5 L 44 54 L 39.5 55.5 L 38 60 L 36.5 55.5 L 32 54 L 36.5 52.5 Z"
            fill="#f5dc9b"
            opacity="0.72"
          />
        </svg>
      )}
    </div>
  );
}
