import { useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, setSoundEnabled, playTactileClick } from "@/lib/sound";

export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isSoundEnabled());
  }, []);

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    if (next) {
      setTimeout(() => playTactileClick(), 20);
    }
  };

  return (
    <button
      onClick={handleToggle}
      aria-label={enabled ? "Mute tactile audio" : "Enable tactile audio effects"}
      title={enabled ? "Tactile audio: Enabled (click to mute)" : "Tactile audio: Muted (click to enable)"}
      className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-lg border border-border bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground active:scale-95 transition-all duration-200 cursor-pointer"
    >
      {enabled ? (
        <Volume2 size={15} className="text-foreground" />
      ) : (
        <VolumeX size={15} className="opacity-60" />
      )}
    </button>
  );
}
