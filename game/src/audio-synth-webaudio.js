// audio-synth-webaudio.js — all sound is synthesized with WebAudio:
// card whooshes, hits, blocks, coins, victory/defeat stings and a gentle
// sea-shanty arpeggio loop. No audio files, no network.

let ctx = null;
let musicTimer = null;
export let soundOn = true;
export let musicOn = false;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!soundOn) return;
  const ac = audio();
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, delay = 0) {
  if (!soundOn) return;
  const ac = audio();
  const t = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  playCard: () => { noiseBurst(0.12, 0.06); tone(520, 0.12, 'triangle', 0.06, 780); },
  hit: () => { noiseBurst(0.15, 0.14); tone(160, 0.18, 'square', 0.08, 70); },
  block: () => tone(240, 0.15, 'triangle', 0.1, 180),
  hurt: () => tone(300, 0.25, 'sawtooth', 0.09, 110),
  coin: () => { tone(990, 0.09, 'sine', 0.08); tone(1320, 0.14, 'sine', 0.08, null, 0.07); },
  potion: () => tone(400, 0.2, 'sine', 0.09, 900),
  select: () => tone(660, 0.07, 'triangle', 0.05),
  endTurn: () => tone(392, 0.16, 'triangle', 0.08, 330),
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.18)),
  relic: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.3, 'sine', 0.09, null, i * 0.1)),
};

const SHANTY = [262, 330, 392, 330, 294, 370, 440, 370, 262, 330, 392, 523, 494, 440, 392, 330];
export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) {
    let step = 0;
    const playStep = () => {
      if (!musicOn) return;
      tone(SHANTY[step % SHANTY.length], 0.42, 'triangle', 0.045);
      if (step % 4 === 0) tone(SHANTY[step % SHANTY.length] / 2, 0.9, 'sine', 0.05);
      step += 1;
    };
    playStep();
    musicTimer = setInterval(playStep, 430);
  } else if (musicTimer) {
    clearInterval(musicTimer); musicTimer = null;
  }
  return musicOn;
}

export function toggleSound() { soundOn = !soundOn; return soundOn; }
