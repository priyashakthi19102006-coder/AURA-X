import { useEffect, useState } from "react";
import {
  isSoundEnabled,
  playSound,
  setSoundEnabled,
  subscribeToSoundPreference,
} from "../../services/soundManager";

export default function SoundToggle({ compact = false }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isSoundEnabled());
    return subscribeToSoundPreference(setEnabled);
  }, []);

  function toggleSound() {
    const nextEnabled = !enabled;
    setSoundEnabled(nextEnabled);
    setEnabled(nextEnabled);

    if (nextEnabled) {
      playSound("success");
    }
  }

  return (
    <button
      type="button"
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      title={enabled ? "Sound on" : "Sound off"}
      onClick={toggleSound}
      className={`group inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] text-sm font-semibold text-slate-200 shadow-lg shadow-slate-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.1] active:scale-[0.98] ${
        compact ? "h-11 w-11 px-0" : "px-4 py-3"
      }`}
    >
      <span aria-hidden="true" className="text-base">
        {compact ? (enabled ? "ON" : "OFF") : enabled ? "Sound" : "Mute"}
      </span>
      {!compact && (
        <span
          className={`h-2 w-2 rounded-full transition ${
            enabled ? "bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.75)]" : "bg-slate-500"
          }`}
        />
      )}
    </button>
  );
}
