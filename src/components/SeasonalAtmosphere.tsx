import { useEffect, useRef } from "react";
import { applySeasonToDocument, useActiveSeason } from "@/lib/seasons";
import { playTactilePop } from "@/lib/sound";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  breezeX: number;
  breezeY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
  crystalline: boolean;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
  prevX: number;
  prevY: number;
}

interface LightMote {
  x: number;
  y: number;
  radius: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  baseAlpha: number;
}

const BIRTHDAY_SCRIBBLES = [
  {
    text: "Happy Birthday, Victor",
    top: "11%",
    left: "3%",
    rotate: "-7deg",
    size: "text-xl sm:text-2xl",
    accent: "star",
    mobile: true,
  },
  {
    text: "The Lord bless you & keep you",
    top: "14%",
    right: "3.5%",
    rotate: "5deg",
    size: "text-lg sm:text-xl",
    accent: "underline",
    mobile: true,
  },
  {
    text: "May your days be filled with wisdom & grace",
    top: "29%",
    left: "2%",
    rotate: "4deg",
    size: "text-base sm:text-lg",
    accent: "none",
    mobile: false,
  },
  {
    text: "March 13 · Grateful for another year",
    top: "33%",
    right: "2.5%",
    rotate: "-6deg",
    size: "text-base sm:text-lg",
    accent: "star",
    mobile: false,
  },
  {
    text: "May the work of your hands be established",
    top: "49%",
    left: "2.5%",
    rotate: "-5deg",
    size: "text-lg sm:text-xl",
    accent: "underline",
    mobile: false,
  },
  {
    text: "Another year of light, clarity & purpose",
    top: "52%",
    right: "3%",
    rotate: "6deg",
    size: "text-base sm:text-lg",
    accent: "none",
    mobile: false,
  },
  {
    text: "May His face shine upon you",
    top: "68%",
    left: "3%",
    rotate: "6deg",
    size: "text-lg sm:text-xl",
    accent: "star",
    mobile: true,
  },
  {
    text: "More grace, more strength, more depth",
    top: "71%",
    right: "2.5%",
    rotate: "-4deg",
    size: "text-base sm:text-lg",
    accent: "underline",
    mobile: false,
  },
  {
    text: "Walk in wisdom & quiet strength",
    top: "85%",
    left: "4%",
    rotate: "-3deg",
    size: "text-base sm:text-lg",
    accent: "none",
    mobile: false,
  },
  {
    text: "Peace, joy & deeper understanding",
    top: "87%",
    right: "4%",
    rotate: "5deg",
    size: "text-lg sm:text-xl",
    accent: "star",
    mobile: true,
  },
];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/**
 * Draws a crisp, delicate 6-pointed snowflake crystal for larger foreground flakes.
 */
function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  strokeStyle: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = Math.max(0.75, radius * 0.22);
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();

    // Small crystalline side barbs
    const barbY = -radius * 0.58;
    const barbLen = radius * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, barbY);
    ctx.lineTo(-barbLen * 0.65, barbY - barbLen * 0.65);
    ctx.moveTo(0, barbY);
    ctx.lineTo(barbLen * 0.65, barbY - barbLen * 0.65);
    ctx.stroke();
  }
  ctx.restore();
}

export function SeasonalAtmosphere() {
  const season = useActiveSeason();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync HTML data-season attribute
  useEffect(() => {
    applySeasonToDocument(season);
  }, [season]);

  // Canvas animation engine:
  // - christmas: ONLY season with snowflakes (evident faint snowfall)
  // - new-year: Refined fine-line fireworks display
  // - easter: Soft rising golden morning-light dust in dawn beams
  // - lent: Calm contemplative drifting ash/incense wisps
  useEffect(() => {
    if (
      season !== "christmas" &&
      season !== "new-year" &&
      season !== "easter" &&
      season !== "lent"
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let isDark = document.documentElement.classList.contains("dark");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId = 0;
    let tick = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // =========================================================================
    // 1. CHRISTMAS SNOWFALL (Snowflakes ONLY for Christmas + Interactive Breeze)
    // =========================================================================
    if (season === "christmas") {
      const makeFlakes = (): Snowflake[] => {
        const count = width < 640 ? 40 : 72;
        return Array.from({ length: count }, () => {
          const radius = rand(1.1, 3.8);
          const crystalline = radius > 2.85 && Math.random() > 0.4;
          const depth = (radius - 1.1) / 2.7;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            radius,
            vy: 0.35 + depth * 0.85 + rand(-0.08, 0.08),
            vx: rand(-0.12, 0.14),
            breezeX: 0,
            breezeY: 0,
            swayAmp: rand(0.18, 0.65),
            swaySpeed: rand(0.008, 0.022),
            phase: Math.random() * Math.PI * 2,
            alpha: rand(0.32, 0.72),
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: rand(-0.012, 0.012),
            crystalline,
          };
        });
      };

      let flakes = makeFlakes();
      const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

      const handlePointerMove = (e: PointerEvent) => {
        if (pointer.active) {
          pointer.vx = Math.max(-18, Math.min(18, e.clientX - pointer.x));
          pointer.vy = Math.max(-18, Math.min(18, e.clientY - pointer.y));
        }
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      };

      const handlePointerLeave = () => {
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
      };

      const handleResize = () => {
        const prevMobile = width < 640;
        resize();
        if (prevMobile !== (width < 640)) {
          flakes = makeFlakes();
        }
      };
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });

      const renderSnow = () => {
        tick += 1;
        ctx.clearRect(0, 0, width, height);

        const rgb = isDark ? "234, 244, 255" : "112, 136, 160";
        const breezeRadius = 145;

        for (const f of flakes) {
          // Gentle pointer breeze pushing nearby flakes softly aside
          if (pointer.active) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < breezeRadius * breezeRadius && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const influence = (1 - dist / breezeRadius) * 0.28;
              f.breezeX += (dx / dist) * influence + pointer.vx * influence * 0.14;
              f.breezeY += (dy / dist) * influence * 0.55 + pointer.vy * influence * 0.08;
            }
          }

          f.breezeX *= 0.94;
          f.breezeY *= 0.94;

          f.y += f.vy + f.breezeY;
          f.x += f.vx + f.breezeX + Math.sin(tick * f.swaySpeed + f.phase) * f.swayAmp;
          f.rotation += f.rotSpeed + f.breezeX * 0.015;

          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
            f.breezeX = 0;
            f.breezeY = 0;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;

          if (f.crystalline) {
            drawCrystalFlake(
              ctx,
              f.x,
              f.y,
              f.radius * 1.4,
              f.rotation,
              `rgba(${rgb}, ${f.alpha * 0.9})`
            );
          } else if (f.radius > 2.3) {
            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.45);
            grad.addColorStop(0, `rgba(${rgb}, ${f.alpha})`);
            grad.addColorStop(0.55, `rgba(${rgb}, ${f.alpha * 0.5})`);
            grad.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius * 1.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${rgb}, ${f.alpha})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        pointer.vx *= 0.82;
        pointer.vy *= 0.82;

        animationId = window.requestAnimationFrame(renderSnow);
      };

      animationId = window.requestAnimationFrame(renderSnow);

      return () => {
        window.cancelAnimationFrame(animationId);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
        themeObserver.disconnect();
      };
    }

    // =========================================================================
    // 2. NEW YEAR FIREWORKS (Fine-line champagne bursts + Click-to-Launch)
    // =========================================================================
    if (season === "new-year") {
      const rockets: FireworkRocket[] = [];
      const sparks: FireworkSpark[] = [];
      let nextLaunchTick = 25;

      const darkPalette = [
        "245, 208, 114", // champagne gold
        "255, 240, 194", // warm ivory
        "198, 214, 248", // midnight silver-blue
        "236, 174, 96",  // burnished amber
      ];
      const lightPalette = [
        "186, 134, 30",  // deep gold
        "148, 102, 24",  // antique bronze
        "78, 104, 168",  // slate indigo
        "196, 118, 42",  // warm copper
      ];

      const spawnRocket = (customX?: number, customTargetY?: number) => {
        const palette = isDark ? darkPalette : lightPalette;
        let startX: number;
        if (typeof customX === "number") {
          startX = customX;
        } else if (width >= 900) {
          const leftSide = Math.random() < 0.5;
          startX = leftSide ? rand(width * 0.06, width * 0.24) : rand(width * 0.76, width * 0.94);
        } else {
          startX = rand(width * 0.12, width * 0.88);
        }

        const targetY =
          typeof customTargetY === "number"
            ? Math.max(height * 0.08, Math.min(height * 0.75, customTargetY))
            : rand(height * 0.14, height * 0.44);

        const travelDist = Math.max(120, height + 8 - targetY);
        const launchSpeed = Math.max(5.5, Math.min(11.5, Math.sqrt(travelDist * 0.095)));

        rockets.push({
          x: startX,
          y: height + 8,
          vx: typeof customX === "number" ? rand(-0.15, 0.15) : rand(-0.45, 0.45),
          vy: -launchSpeed,
          targetY,
          color: palette[Math.floor(Math.random() * palette.length)],
          trail: [],
        });
      };

      const handleCanvasClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (target && target.closest("a, button, input, textarea, [role='button'], [data-interactive]")) {
          return;
        }
        if (rockets.length < 6) {
          playTactilePop();
          spawnRocket(e.clientX, e.clientY);
        }
      };

      const burstRocket = (r: FireworkRocket) => {
        const count = width < 640 ? 26 : 38;
        const isRing = Math.random() < 0.35;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
          const speed = isRing ? rand(2.1, 2.55) : rand(1.1, 3.4);
          sparks.push({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: rand(0.75, 1),
            decay: rand(0.011, 0.019),
            radius: rand(1.0, 2.0),
            color: r.color,
          });
        }
      };

      const handleResize = () => resize();
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("click", handleCanvasClick);

      const renderFireworks = () => {
        tick += 1;
        ctx.clearRect(0, 0, width, height);

        if (tick >= nextLaunchTick && rockets.length < 3) {
          spawnRocket();
          nextLaunchTick = tick + Math.floor(rand(75, 145));
        }

        // Update & draw ascending rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.986;

          // Slender rising light trail
          for (let t = 1; t < r.trail.length; t++) {
            const p0 = r.trail[t - 1];
            const p1 = r.trail[t];
            const ratio = t / r.trail.length;
            ctx.strokeStyle = `rgba(${r.color}, ${ratio * (isDark ? 0.55 : 0.42)})`;
            ctx.lineWidth = ratio * 1.6;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }

          if (r.y <= r.targetY || r.vy > -1.4) {
            burstRocket(r);
            rockets.splice(i, 1);
          }
        }

        // Update & draw blooming chrysanthemum sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.prevX = s.x;
          s.prevY = s.y;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.975;
          s.vy = s.vy * 0.975 + 0.032; // gentle willow gravity
          s.alpha -= s.decay;

          if (s.alpha <= 0.02) {
            sparks.splice(i, 1);
            continue;
          }

          const opacity = s.alpha * (isDark ? 0.72 : 0.56);
          ctx.strokeStyle = `rgba(${s.color}, ${opacity})`;
          ctx.lineWidth = s.radius * 0.85;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.prevX, s.prevY);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          ctx.fillStyle = `rgba(${s.color}, ${opacity})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }

        animationId = window.requestAnimationFrame(renderFireworks);
      };

      animationId = window.requestAnimationFrame(renderFireworks);

      return () => {
        window.cancelAnimationFrame(animationId);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("click", handleCanvasClick);
        themeObserver.disconnect();
      };
    }

    // =========================================================================
    // 3. EASTER & LENT — Subtle Rising Light Dust / Contemplative Incense Wisps
    //    (Slow upward drift only — strictly NOT snowflakes)
    // =========================================================================
    const moteCount = width < 640 ? 14 : 24;
    const motes: LightMote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: season === "easter" ? rand(1.1, 2.5) : rand(1.2, 2.4),
      vy: -rand(0.14, 0.36),
      swayAmp: rand(0.08, 0.25),
      swaySpeed: rand(0.006, 0.014),
      phase: Math.random() * Math.PI * 2,
      baseAlpha: season === "easter" ? rand(0.18, 0.44) : rand(0.12, 0.3),
    }));

    const handleResize = () => resize();
    window.addEventListener("resize", handleResize, { passive: true });

    const renderMotes = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const rgb =
        season === "easter"
          ? isDark
            ? "240, 202, 108"
            : "194, 146, 44"
          : isDark
            ? "178, 134, 214"
            : "118, 78, 148";

      for (const m of motes) {
        m.y += m.vy;
        m.x += Math.sin(tick * m.swaySpeed + m.phase) * m.swayAmp;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }

        const alpha = m.baseAlpha * (0.55 + 0.45 * Math.sin(tick * 0.018 + m.phase));
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 2.2);
        grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(renderMotes);
    };

    animationId = window.requestAnimationFrame(renderMotes);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      themeObserver.disconnect();
    };
  }, [season]);

  if (season === "default") {
    return null;
  }

  return (
    <>
      {/* Christmas: Faint snowflakes drifting across the window + subtle warm corner light glows */}
      {season === "christmas" && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-30"
          />
          {/* Soft warm holiday fairy-light ambient glows in far corners */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div
              className="seasonal-animated absolute top-16 left-4 w-32 h-32 rounded-full blur-3xl opacity-25 dark:opacity-20"
              style={{
                background: "radial-gradient(circle, #f6c453, transparent 70%)",
                animation: "bulbTwinkle 5s ease-in-out infinite",
              }}
            />
            <div
              className="seasonal-animated absolute top-24 right-6 w-36 h-36 rounded-full blur-3xl opacity-20 dark:opacity-15"
              style={{
                background: "radial-gradient(circle, #e04850, transparent 70%)",
                animation: "bulbTwinkle 6.2s ease-in-out 1.5s infinite",
              }}
            />
          </div>
        </>
      )}

      {/* New Year: Fine-line champagne fireworks framing the sky */}
      {season === "new-year" && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0"
        />
      )}

      {/* Birthday (March 13): Handwritten scribbles of wishes & prayers scattered across the screen */}
      {season === "birthday" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        >
          {BIRTHDAY_SCRIBBLES.map((note, idx) => (
            <div
              key={idx}
              className={`${note.mobile ? "block" : "hidden lg:block"} absolute font-serif italic font-light ${note.size} text-amber-900/[0.17] dark:text-amber-200/[0.16] tracking-normal leading-snug max-w-[230px]`}
              style={{
                top: note.top,
                left: note.left,
                right: note.right,
                transform: `rotate(${note.rotate})`,
              }}
            >
              <span className="relative inline-block">
                {note.text}
                {note.accent === "underline" && (
                  <svg
                    viewBox="0 0 140 10"
                    className="w-full h-2.5 -mt-0.5 text-amber-700/25 dark:text-amber-300/25"
                  >
                    <path
                      d="M 2 6 Q 38 1, 72 6 T 138 4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {note.accent === "star" && (
                  <svg
                    viewBox="0 0 16 16"
                    className="inline-block w-3.5 h-3.5 ml-1.5 -mt-2 text-amber-600/35 dark:text-amber-300/30"
                  >
                    <path
                      d="M 8 1 L 9.5 6.5 L 15 8 L 9.5 9.5 L 8 15 L 6.5 9.5 L 1 8 L 6.5 6.5 Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Lent (Ash Wednesday – Holy Saturday): Quiet liturgical cross watermark & contemplative ash wisps */}
      {season === "lent" && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
          >
            {/* Architectural fine-line Cross & Thorn arc watermark in upper-right margin */}
            <svg
              viewBox="0 0 200 280"
              className="hidden md:block absolute top-20 right-[4%] w-40 lg:w-52 h-auto text-purple-900/[0.06] dark:text-purple-200/[0.055]"
            >
              {/* Slender Latin Cross */}
              <line
                x1="100"
                y1="20"
                x2="100"
                y2="260"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line
                x1="40"
                y1="92"
                x2="160"
                y2="92"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Subtle woven crown-of-thorns circle behind intersection */}
              <circle
                cx="100"
                cy="92"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="10 5 4 6"
              />
              <circle
                cx="100"
                cy="92"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeDasharray="6 9"
              />
            </svg>
          </div>
        </>
      )}

      {/* Easter (Christ & Resurrection): Soft golden dawn rays, serene empty cross & rising light dust */}
      {season === "easter" && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
          >
            {/* Soft Resurrection Dawn Sunbeams radiating from top center */}
            <div
              className="seasonal-animated absolute -top-24 left-1/2 -translate-x-1/2 w-[110vw] h-[55vh] opacity-70 dark:opacity-55"
              style={{
                background:
                  "conic-gradient(from 155deg at 50% 0%, transparent 0deg, rgba(232, 188, 86, 0.08) 12deg, transparent 22deg, rgba(232, 188, 86, 0.11) 34deg, transparent 46deg, rgba(232, 188, 86, 0.07) 58deg, transparent 70deg)",
                animation: "dawnPulse 8s ease-in-out infinite",
              }}
            />

            {/* Luminous fine-line Empty Cross watermark in upper-right margin */}
            <svg
              viewBox="0 0 200 280"
              className="hidden md:block absolute top-20 right-[4%] w-40 lg:w-52 h-auto text-amber-700/[0.08] dark:text-amber-300/[0.07]"
            >
              {/* Subtle dawn halo behind empty cross */}
              <circle cx="100" cy="92" r="54" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle
                cx="100"
                cy="92"
                r="66"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.7"
                strokeDasharray="3 7"
              />
              {/* Slender Empty Cross */}
              <line
                x1="100"
                y1="20"
                x2="100"
                y2="260"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <line
                x1="40"
                y1="92"
                x2="160"
                y2="92"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* Independence Day (Oct 1): Subtle artistic waving Nigerian Flag watermark */}
      {season === "independence" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        >
          {/* Subtle softly waving Nigerian Flag tucked quietly in bottom-right backdrop */}
          <svg
            viewBox="0 0 240 150"
            className="absolute bottom-6 right-5 sm:bottom-10 sm:right-10 w-36 sm:w-48 lg:w-56 h-auto opacity-[0.12] dark:opacity-[0.14]"
          >
            <defs>
              <clipPath id="ngFlagWave">
                <path d="M 10 20 Q 70 4, 125 20 T 230 16 L 230 128 Q 175 142, 120 128 T 10 132 Z" />
              </clipPath>
              <linearGradient id="ngClothSheen" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(0,0,0,0.08)" />
                <stop offset="30%" stopColor="rgba(255,255,255,0.18)" />
                <stop offset="65%" stopColor="rgba(0,0,0,0.10)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.10)" />
              </linearGradient>
            </defs>
            <g clipPath="url(#ngFlagWave)">
              <rect x="10" y="0" width="74" height="150" fill="#008751" />
              <rect x="84" y="0" width="73" height="150" fill="#ffffff" />
              <rect x="157" y="0" width="74" height="150" fill="#008751" />
              <rect x="10" y="0" width="220" height="150" fill="url(#ngClothSheen)" />
            </g>
          </svg>
        </div>
      )}
    </>
  );
}
