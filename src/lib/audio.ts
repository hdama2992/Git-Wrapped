// Adaptive lo-fi audio engine — changes mood per slide
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let isPlaying = false;
let loopTimer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let stepIndex = 0;
let crackleNode: AudioBufferSourceNode | null = null;

// Current mood controls which notes/tempo/feel play
export type MusicMood = "intro" | "stats" | "heatmap" | "languages" | "clock" | "vibes" | "guess" | "reveal" | "share";
let currentMood: MusicMood = "intro";

// ── Musical constants ───────────────────────────────────────────────────
const BEAT_DURATION: Record<MusicMood, number> = {
  intro: 60 / 80,      // slow, welcoming
  stats: 60 / 100,     // building energy
  heatmap: 60 / 88,    // steady, contemplative
  languages: 60 / 92,  // curious, exploring
  clock: 60 / 95,      // rhythmic, ticking feel
  vibes: 60 / 110,     // upbeat, bouncy
  guess: 60 / 105,     // suspenseful, playful
  reveal: 60 / 75,     // dramatic, slow
  share: 60 / 85,      // warm, celebratory
};

// Each mood has its own chord progression
const CHORDS: Record<MusicMood, number[][]> = {
  intro: [
    [261.63, 329.63, 392.0, 493.88],   // Cmaj7
    [220.0, 261.63, 329.63, 392.0],    // Am7
  ],
  stats: [
    [261.63, 329.63, 392.0],           // C
    [293.66, 349.23, 440.0],           // Dm
    [349.23, 440.0, 523.25],           // F
    [392.0, 493.88, 587.33],           // G
  ],
  heatmap: [
    [220.0, 261.63, 329.63],           // Am
    [174.61, 220.0, 261.63],           // Fm (moody)
    [261.63, 329.63, 392.0],           // C
    [196.0, 246.94, 293.66],           // G
  ],
  languages: [
    [329.63, 392.0, 493.88],           // Em7-ish
    [261.63, 329.63, 440.0],           // C6
    [293.66, 370.0, 440.0],            // D
    [349.23, 440.0, 523.25],           // F
  ],
  clock: [
    [261.63, 329.63, 392.0],           // C
    [196.0, 246.94, 329.63],           // G/B
    [220.0, 261.63, 329.63],           // Am
    [174.61, 220.0, 261.63],           // F
  ],
  vibes: [
    [349.23, 440.0, 523.25],           // F
    [392.0, 493.88, 587.33],           // G
    [261.63, 329.63, 392.0],           // C
    [220.0, 261.63, 329.63],           // Am
  ],
  guess: [
    [220.0, 261.63, 329.63],           // Am
    [196.0, 246.94, 293.66],           // G
    [174.61, 220.0, 261.63],           // F
    [164.81, 196.0, 246.94],           // E (tension)
  ],
  reveal: [
    [261.63, 329.63, 392.0, 523.25],   // C (big)
    [349.23, 440.0, 523.25, 659.25],   // F (soaring)
  ],
  share: [
    [261.63, 329.63, 392.0, 493.88],   // Cmaj7
    [349.23, 440.0, 523.25],           // F
    [392.0, 493.88, 587.33],           // G
    [261.63, 329.63, 392.0],           // C
  ],
};

// Melody notes per mood (pentatonic fragments)
const MELODIES: Record<MusicMood, number[]> = {
  intro: [523.25, 493.88, 392.0, 329.63, 392.0, 493.88], // gentle descending
  stats: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88], // ascending energy
  heatmap: [440.0, 392.0, 329.63, 392.0, 440.0, 523.25], // wandering
  languages: [659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 523.25], // curious
  clock: [523.25, 523.25, 392.0, 392.0, 440.0, 440.0, 523.25, 392.0], // ticking pattern
  vibes: [659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 783.99, 880.0], // bouncy
  guess: [440.0, 392.0, 349.23, 329.63, 349.23, 392.0, 440.0, 329.63], // suspenseful
  reveal: [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25], // dramatic rise
  share: [659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25, 783.99], // warm uplift
};

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.25;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

// ── Warm pad chord ──────────────────────────────────────────────────────
function playPad(ctx: AudioContext, t: number, freqs: number[], duration: number) {
  freqs.forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc.frequency.value = freq;
    filter.type = "lowpass";
    filter.frequency.value = currentMood === "vibes" ? 900 : currentMood === "reveal" ? 1100 : 600;
    filter.Q.value = 0.3;

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.06, t + duration * 0.2);
    gain.gain.setValueAtTime(0.06, t + duration * 0.75);
    gain.gain.linearRampToValueAtTime(0, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain!);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  });
}

// ── Soft pluck melody ───────────────────────────────────────────────────
function playPluck(ctx: AudioContext, t: number, freq: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sine";
  osc.frequency.value = freq;
  filter.type = "lowpass";

  // Brighter in upbeat moods
  const brightness = ["vibes", "stats", "reveal", "share"].includes(currentMood) ? 3000 : 2000;
  filter.frequency.setValueAtTime(brightness, t);
  filter.frequency.exponentialRampToValueAtTime(400, t + 0.6);
  filter.Q.value = 0.5;

  const vol = currentMood === "reveal" ? 0.18 : 0.13;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain!);
  osc.start(t);
  osc.stop(t + 0.75);
}

// ── Soft kick ───────────────────────────────────────────────────────────
function playSoftKick(ctx: AudioContext, t: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  const punch = currentMood === "vibes" ? 150 : currentMood === "stats" ? 130 : 110;
  osc.frequency.setValueAtTime(punch, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  osc.connect(gain);
  gain.connect(masterGain!);
  osc.start(t);
  osc.stop(t + 0.25);
}

// ── Soft snare (vibes/stats only) ───────────────────────────────────────
function playSoftSnare(ctx: AudioContext, t: number) {
  const bufferSize = ctx.sampleRate * 0.08;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 3000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain!);
  noise.start(t);
  noise.stop(t + 0.1);
}

// ── Ticking sound (clock slide) ─────────────────────────────────────────
function playClockTick(ctx: AudioContext, t: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = 1200;
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  osc.connect(gain);
  gain.connect(masterGain!);
  osc.start(t);
  osc.stop(t + 0.04);
}

// ── Vinyl crackle texture ───────────────────────────────────────────────
function startCrackle(ctx: AudioContext) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() > 0.97 ? (Math.random() * 2 - 1) * 0.3 : (Math.random() * 2 - 1) * 0.005;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 4000;
  filter.Q.value = 0.5;
  const gain = ctx.createGain();
  gain.gain.value = 0.06;
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain!);
  noise.start();
  return noise;
}

// ── Scheduler ───────────────────────────────────────────────────────────
function schedule() {
  const ctx = audioCtx!;
  const lookAhead = 0.15;
  const beat = BEAT_DURATION[currentMood];
  const eighth = beat / 2;
  const chords = CHORDS[currentMood];
  const melody = MELODIES[currentMood];

  while (nextTime < ctx.currentTime + lookAhead) {
    const barStep = stepIndex % 16;
    const chordIndex = Math.floor(stepIndex / 8) % chords.length;

    // Pad chord every 8 steps
    if (barStep % 8 === 0) {
      playPad(ctx, nextTime, chords[chordIndex], beat * 4);
    }

    // Kick pattern — varies by mood
    if (currentMood === "vibes" || currentMood === "stats") {
      // Four-on-the-floor
      if (barStep % 4 === 0) playSoftKick(ctx, nextTime);
      // Snare on 2 and 4
      if (barStep === 4 || barStep === 12) playSoftSnare(ctx, nextTime);
    } else if (currentMood === "guess") {
      // Sparse — only beat 1
      if (barStep === 0) playSoftKick(ctx, nextTime);
    } else if (currentMood === "reveal") {
      // Big slow hits
      if (barStep === 0 || barStep === 12) playSoftKick(ctx, nextTime);
    } else {
      // Default: beats 1 and 3
      if (barStep % 8 === 0) playSoftKick(ctx, nextTime);
    }

    // Clock ticking on clock slide
    if (currentMood === "clock" && barStep % 2 === 0) {
      playClockTick(ctx, nextTime);
    }

    // Melody — syncopated pattern varies by mood
    const melodyPattern = currentMood === "vibes"
      ? [0, 2, 4, 6, 9, 11, 13, 15]   // busy
      : currentMood === "guess"
      ? [0, 5, 8, 13]                   // sparse/tense
      : currentMood === "reveal"
      ? [0, 3, 6, 8, 11, 14]            // flowing
      : currentMood === "intro"
      ? [0, 4, 8, 12]                   // simple
      : [0, 3, 5, 8, 11, 13];           // default

    if (melodyPattern.includes(barStep)) {
      const noteIdx = (stepIndex + barStep) % melody.length;
      playPluck(ctx, nextTime, melody[noteIdx]);
    }

    nextTime += eighth;
    stepIndex++;
  }
}

// ── Public API ──────────────────────────────────────────────────────────

export function startAmbient() {
  if (isPlaying) return;
  const ctx = getCtx();
  if (ctx.state === "suspended") ctx.resume();
  stepIndex = 0;
  nextTime = ctx.currentTime + 0.05;
  crackleNode = startCrackle(ctx);
  loopTimer = setInterval(schedule, 80);
  isPlaying = true;
}

export function stopAmbient() {
  if (loopTimer) { clearInterval(loopTimer); loopTimer = null; }
  if (crackleNode) { try { crackleNode.stop(); } catch {} crackleNode = null; }
  if (masterGain && audioCtx) {
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    setTimeout(() => { if (masterGain) masterGain.gain.value = 0.25; }, 550);
  }
  isPlaying = false;
}

/** Call this when the slide changes to shift the musical mood */
export function setMusicMood(mood: MusicMood) {
  currentMood = mood;
}

// Gentle ascending chime
export function playTransition() {
  const ctx = getCtx();
  if (ctx.state === "suspended") return;
  const t = ctx.currentTime;
  [659.25, 783.99, 880.0].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const noteT = t + i * 0.07;
    gain.gain.setValueAtTime(0, noteT);
    gain.gain.linearRampToValueAtTime(0.12, noteT + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, noteT + 0.3);
    osc.connect(gain);
    gain.connect(masterGain!);
    osc.start(noteT);
    osc.stop(noteT + 0.35);
  });
}

// Warm ascending arpeggio with shimmer
export function playReveal() {
  const ctx = getCtx();
  if (ctx.state === "suspended") return;
  const t = ctx.currentTime;
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const noteT = t + i * 0.1;
    gain.gain.setValueAtTime(0, noteT);
    gain.gain.linearRampToValueAtTime(0.16, noteT + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, noteT + 0.5);
    osc.connect(gain);
    gain.connect(masterGain!);
    osc.start(noteT);
    osc.stop(noteT + 0.55);
  });
  // Final shimmer chord
  const shimT = t + notes.length * 0.1 + 0.05;
  [261.63, 329.63, 392.0, 523.25].forEach((freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, shimT);
    gain.gain.exponentialRampToValueAtTime(0.001, shimT + 1.2);
    osc.connect(gain);
    gain.connect(masterGain!);
    osc.start(shimT);
    osc.stop(shimT + 1.3);
  });
}

// Gentle pluck tick
export function playTick() {
  const ctx = getCtx();
  if (ctx.state === "suspended") return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(700, t);
  osc.frequency.exponentialRampToValueAtTime(550, t + 0.08);
  gain.gain.setValueAtTime(0.1, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  osc.connect(gain);
  gain.connect(masterGain!);
  osc.start(t);
  osc.stop(t + 0.1);
}

export function setVolume(v: number) {
  if (masterGain && audioCtx) {
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(v, audioCtx.currentTime + 0.1);
  }
}

export function getIsPlaying() { return isPlaying; }
