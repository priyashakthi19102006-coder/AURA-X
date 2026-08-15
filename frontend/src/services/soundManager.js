const SOUND_KEY = "auraSoundEnabled";

let audioContext;
const listeners = new Set();

function getAudioContext() {
  if (typeof window === "undefined") {
    return null;
  }

  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  return audioContext;
}

export function isSoundEnabled() {
  if (typeof localStorage === "undefined") {
    return false;
  }

  return localStorage.getItem(SOUND_KEY) === "on";
}

export function setSoundEnabled(enabled) {
  localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  listeners.forEach((listener) => listener(enabled));
}

export function subscribeToSoundPreference(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function playSound(type = "click") {
  if (!isSoundEnabled()) {
    return;
  }

  try {
    const context = getAudioContext();

    if (!context) {
      return;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    const tones = {
      click: [440, 0.035, 0.025],
      navigate: [560, 0.05, 0.03],
      success: [720, 0.09, 0.04],
      warning: [240, 0.1, 0.035],
      error: [180, 0.12, 0.035],
      notification: [660, 0.08, 0.035],
      complete: [880, 0.14, 0.04],
    };
    const [frequency, duration, gainValue] = tones[type] || tones.click;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.01);
  } catch (error) {
    console.warn("AURA X sound skipped", error);
  }
}
