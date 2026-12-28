/**
 * Lightweight generative Web Audio ambient studio sound engine.
 * - Zero external audio assets (no broken URLs, no CORS, instant playback)
 * - Warm, calm low-passed pad inspired by minimal architectural design studios
 * - Only initializes/starts on explicit user interaction (browser autoplay-safe)
 */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let lfoOsc: OscillatorNode | null = null;
let padOscs: OscillatorNode[] = [];
let chordTimer: ReturnType<typeof setInterval> | null = null;
let isRunning = false;

// Gentle, warm harmonic voicings (Dmaj9 -> Bm9 -> Gmaj7 -> A6sus4)
const CHORDS: number[][] = [
  [146.83, 220.0, 277.18, 329.63], // Dmaj9-ish
  [123.47, 185.0, 220.0, 293.66],  // Bm7
  [146.83, 196.0, 246.94, 329.63], // Gmaj9-ish
  [110.0, 164.81, 220.0, 293.66],  // A6sus4
];

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  return ctx;
}

function playSoftChime(audioCtx: AudioContext, destination: AudioNode) {
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const chimeGain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(587.33, now); // D5
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.14); // A5
  chimeGain.gain.setValueAtTime(0.0001, now);
  chimeGain.gain.linearRampToValueAtTime(0.06, now + 0.025);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
  osc.connect(chimeGain);
  chimeGain.connect(destination);
  osc.start(now);
  osc.stop(now + 0.7);
}

export function startStudioSound(): boolean {
  const audioCtx = ensureAudioContext();
  if (!audioCtx) return false;

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  if (isRunning && masterGain) {
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.45);
    return true;
  }

  const now = audioCtx.currentTime;

  // Master gain & gentle low-pass warmth
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.connect(audioCtx.destination);
  masterGain = master;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, now);
  filter.Q.setValueAtTime(0.9, now);
  filter.connect(master);

  // Subtle breathing LFO gently opening & closing the filter
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.08, now); // ~12s cycle
  lfoGain.gain.setValueAtTime(140, now);
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start(now);
  lfoOsc = lfo;

  // 4 soft detuned harmonic voices
  let chordIdx = 0;
  const startFreqs = CHORDS[0];
  padOscs = startFreqs.map((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const voiceGain = audioCtx.createGain();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((idx - 1.5) * 4.5, now);
    voiceGain.gain.setValueAtTime(idx === 0 ? 0.28 : 0.16, now);
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start(now);
    return osc;
  });

  // Slow ambient chord morphing every 9 seconds
  chordTimer = setInterval(() => {
    if (!ctx || !isRunning || padOscs.length === 0) return;
    chordIdx = (chordIdx + 1) % CHORDS.length;
    const nextChord = CHORDS[chordIdx];
    const t = ctx.currentTime;
    padOscs.forEach((osc, i) => {
      if (nextChord[i]) {
        osc.frequency.setTargetAtTime(nextChord[i], t, 2.2);
      }
    });
  }, 9000);

  isRunning = true;

  // Delicate welcome chime + smooth pad fade-in
  playSoftChime(audioCtx, audioCtx.destination);
  master.gain.setTargetAtTime(0.14, now, 0.7);
  return true;
}

export function stopStudioSound(): void {
  if (!ctx || !masterGain || !isRunning) return;
  const t = ctx.currentTime;
  masterGain.gain.cancelScheduledValues(t);
  masterGain.gain.setTargetAtTime(0.0001, t, 0.28);

  if (chordTimer) {
    clearInterval(chordTimer);
    chordTimer = null;
  }

  const oscsToStop = [...padOscs];
  const lfoToStop = lfoOsc;
  padOscs = [];
  lfoOsc = null;
  isRunning = false;

  setTimeout(() => {
    oscsToStop.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {}
    });
    if (lfoToStop) {
      try {
        lfoToStop.stop();
        lfoToStop.disconnect();
      } catch {}
    }
    if (masterGain && !isRunning) {
      try {
        masterGain.disconnect();
      } catch {}
      masterGain = null;
    }
  }, 950);
}
