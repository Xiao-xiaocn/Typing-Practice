let ctx = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = Boolean(value);
}

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip({ freq, duration, type = 'sine', gain = 0.04, slide = 0 }) {
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audio.currentTime + duration);
  }
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + duration + 0.01);
}

export function playKeySound(isCorrect = true) {
  if (!enabled) return;
  if (isCorrect) {
    blip({ freq: 1250, duration: 0.035, type: 'triangle', gain: 0.025 });
  } else {
    blip({ freq: 170, duration: 0.09, type: 'sawtooth', gain: 0.035, slide: -60 });
  }
}

export function playFinishSound() {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, index) => {
    window.setTimeout(() => {
      blip({ freq, duration: 0.18, type: 'sine', gain: 0.03 });
    }, index * 90);
  });
}
