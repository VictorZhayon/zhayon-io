import { useState, useEffect, useRef } from "react";
import { personalData } from "@/constants/data";
import profileImg from "@/assets/profile.jpg";
import { Mail, Calendar, ArrowUpRight, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { playTactileClick, playTactileTick } from "@/lib/sound";
import { SeasonalProfileFrame } from "@/components/SeasonalProfileFrame";
import { Magnetic } from "@/components/MagneticButton";

const AVATAR_THOUGHTS = [
  "Probably tuning an agent loop.",
  "Listening to neoclassical & jazz.",
  "Always down for a game of chess.",
  "Obsessed with clear documentation.",
  "Designing for 3 AM idempotency.",
  "Reading philosophy between commits.",
];

export function HeroSection() {
  const [timeString, setTimeString] = useState<string>("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [thoughtIndex, setThoughtIndex] = useState<number>(-1);
  const [showThought, setShowThought] = useState(false);
  const thoughtTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (thoughtTimerRef.current) window.clearTimeout(thoughtTimerRef.current);
    };
  }, []);

  const handleAvatarTap = () => {
    playTactileTick();
    setThoughtIndex((prev) => (prev + 1) % AVATAR_THOUGHTS.length);
    setShowThought(true);
    if (thoughtTimerRef.current) window.clearTimeout(thoughtTimerRef.current);
    thoughtTimerRef.current = window.setTimeout(() => {
      setShowThought(false);
    }, 3400);
  };

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Lagos",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(now);
        setTimeString(formatted);
      } catch {
        setTimeString("");
      }
    };

    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleSayHello = (e: React.MouseEvent) => {
    playTactileTick();
    try {
      navigator.clipboard.writeText(personalData.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // Fallback
    }

    try {
      window.location.href = `mailto:${personalData.email}`;
    } catch {
      // Gracefully handled
    }
  };

  const handleOpenLink = (url: string) => {
    playTactileClick();
    try {
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      window.location.href = url;
    }
  };

  return (
    <section id="about" className="pt-10 sm:pt-16 pb-12 border-b border-border">
      {/* Bigger, Circular Profile Photo with Seasonal Frame + Tap for a Thought */}
      <div className="mb-6 sm:mb-8 flex flex-wrap items-center gap-4 sm:gap-6">
        <SeasonalProfileFrame>
          <motion.button
            type="button"
            onClick={handleAvatarTap}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            aria-label="Tap Victor's portrait for a quick thought"
            title="Tap for a thought"
            className="block relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-52 lg:h-52 xl:w-56 xl:h-56 rounded-full overflow-hidden border-2 border-border/80 shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"
          >
            <img
              src={profileImg}
              alt={personalData.name}
              width={224}
              height={224}
              fetchPriority="high"
              className="w-full h-full object-cover grayscale-[15%] hover:grayscale-0 transition-all duration-300"
              loading="eager"
            />
          </motion.button>
        </SeasonalProfileFrame>

        <AnimatePresence mode="wait">
          {showThought && thoughtIndex >= 0 && (
            <motion.div
              key={thoughtIndex}
              initial={{ opacity: 0, x: -8, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 4, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="relative px-3.5 py-2 rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm text-xs sm:text-[13px] font-serif italic text-foreground/90 shadow-sm max-w-[240px]"
            >
              “{AVATAR_THOUGHTS[thoughtIndex]}”
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Timezone / Location Status Widget (WAT / Nigeria) */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/60 bg-card/40 text-xs font-mono text-muted-foreground mb-4 select-none">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Nigeria · {timeString ? `${timeString} WAT` : "WAT"}</span>
      </div>

      {/* Name & Title */}
      <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.25rem] font-light tracking-tight text-foreground leading-[1.06] mb-3">
        {personalData.name}
      </h1>

      <p className="font-mono text-xs sm:text-sm md:text-[15px] text-muted-foreground uppercase tracking-widest mb-6">
        {personalData.subTitle}
      </p>

      {/* Narrative Story (Utee style) */}
      <div className="space-y-4 text-foreground/80 text-[15px] sm:text-base md:text-[17px] leading-relaxed font-sans mb-8">
        {personalData.bioParagraphs.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {/* Quick Action Links - Optimized for Touch Targets & Magnetic Pull */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-2">
        <Magnetic className="w-full min-[480px]:w-auto">
          <a
            href={`mailto:${personalData.email}`}
            onClick={handleSayHello}
            className="w-full min-[480px]:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer select-none"
          >
            {copiedEmail ? (
              <>
                <Check size={14} className="text-emerald-400" />
                <span>Copied email!</span>
              </>
            ) : (
              <>
                <Mail size={14} />
                <span>Say Hello</span>
              </>
            )}
          </a>
        </Magnetic>

        <Magnetic className="flex-1 min-[480px]:flex-initial">
          <a
            href={personalData.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              handleOpenLink(personalData.bookingUrl);
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-border bg-card/40 hover:bg-card active:scale-[0.98] text-foreground text-xs font-medium transition-all cursor-pointer select-none whitespace-nowrap"
          >
            <Calendar size={13} className="text-muted-foreground" />
            <span>Book a Call</span>
            <ArrowUpRight size={13} className="text-muted-foreground" />
          </a>
        </Magnetic>

        <a
          href="https://github.com/VictorZhayon"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            handleOpenLink("https://github.com/VictorZhayon");
          }}
          className="flex-1 min-[480px]:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-border bg-card/40 hover:bg-card active:scale-[0.98] text-foreground text-xs font-medium transition-all cursor-pointer select-none whitespace-nowrap"
        >
          <span>GitHub</span>
          <ArrowUpRight size={13} className="text-muted-foreground" />
        </a>

        <a
          href="https://www.linkedin.com/in/victor-zion-1b85a440a"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            handleOpenLink("https://www.linkedin.com/in/victor-zion-1b85a440a");
          }}
          className="flex-1 min-[480px]:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-border bg-card/40 hover:bg-card active:scale-[0.98] text-foreground text-xs font-medium transition-all cursor-pointer select-none whitespace-nowrap"
        >
          <span>LinkedIn</span>
          <ArrowUpRight size={13} className="text-muted-foreground" />
        </a>
      </div>
    </section>
  );
}
