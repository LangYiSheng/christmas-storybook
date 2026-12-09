import type { BgmMode } from '../types';

export type SfxName =
  | 'snow_step'
  | 'snowball_throw'
  | 'snowball_hit'
  | 'lamp_jingle'
  | 'paper_open'
  | 'cat_purr'
  | 'dog_bark'
  | 'fire_stoke'
  | 'glass_wipe'
  | 'cocoa_plop'
  | 'oven_ding'
  | 'oven_burn'
  | 'spike_beep'
  | 'spike_confetti'
  | 'flashbang'
  | 'dragon_cheer'
  | 'creeper_hiss'
  | 'meeting_bell'
  | 'repo_beep'
  | 'peak_wind'
  | 'aim_shot'
  | 'aim_headshot'
  | 'globe_chime'
  | 'gift_drop'
  | 'gift_score'
  | 'firework_launch'
  | 'firework_burst'
  | 'ornament_unlock'
  | 'ui_click';

interface MusicboxStep {
  note: number | null;
  dur?: number;
  harmony?: number;
  arp?: number;
  bass?: number;
  sparkle?: number;
  vel?: number;
}

interface JazzBassNote {
  beat: number;
  freq: number;
  dur: number;
  vel: number;
}

interface JazzBar {
  bass: JazzBassNote[];
  chord: number[];
  melody: Array<{ beat: number; freq: number; dur: number; vel: number }>;
}

// Note frequencies in Hz (warm F major / D minor winter storybook palette)
const N = {
  C2: 65.41,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  Fs2: 92.5,
  G2: 98.0,
  Ab2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Db3: 138.59,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Db4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Db5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Ab5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  F6: 1396.91,
  G6: 1567.98,
  A6: 1760.0,
  B6: 1975.53,
  C7: 2093.0,
  D7: 2349.32,
} as const;

// 32-bar 6/8 warm celesta music-box holiday suite in F major (192 eighth-note steps):
// Bars 1-24: Tender "Silent Night" lullaby with warm 3rds/6ths & harp-like arpeggio bed
// Bars 25-32: Joyful music-box "We Wish You a Merry Christmas" interlude resolving back to Fmaj9
const MUSICBOX_SEQUENCE: MusicboxStep[] = [
  // --- Silent Night (Bars 1-24) ---
  // Bar 1 (F): Si-lent night
  { note: N.C5, harmony: N.A4, bass: N.F3, dur: 1.5, vel: 0.92 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: N.D5, harmony: N.Bb4, dur: 0.72, vel: 0.8 },
  { note: N.C5, harmony: N.A4, dur: 1.1, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 2 (F)
  { note: N.A4, harmony: N.F4, bass: N.F3, dur: 1.95, vel: 0.88 },
  { note: null, arp: N.C4, vel: 0.42 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: null, arp: N.C5, sparkle: N.F5, vel: 0.5 },
  { note: null, arp: N.A4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.4 },
  // Bar 3 (F): Ho-ly night
  { note: N.C5, harmony: N.A4, bass: N.F3, dur: 1.5, vel: 0.9 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: N.D5, harmony: N.Bb4, dur: 0.72, vel: 0.78 },
  { note: N.C5, harmony: N.A4, dur: 1.1, vel: 0.84 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 4 (Dm7 warmth)
  { note: N.A4, harmony: N.F4, bass: N.D3, dur: 1.95, vel: 0.86 },
  { note: null, arp: N.A3, vel: 0.42 },
  { note: null, arp: N.D4, vel: 0.46 },
  { note: null, arp: N.F4, sparkle: N.C6, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.4 },
  // Bar 5 (C7): All is
  { note: N.G5, harmony: N.Bb4, bass: N.C3, dur: 1.55, vel: 0.94 },
  { note: null, arp: N.G4, vel: 0.45 },
  { note: null, arp: N.C5, vel: 0.5 },
  { note: null, arp: N.E5, vel: 0.46 },
  { note: N.G5, harmony: N.Bb4, dur: 0.95, vel: 0.85 },
  { note: null, arp: N.C5, vel: 0.42 },
  // Bar 6 (C7): calm
  { note: N.E5, harmony: N.Bb4, bass: N.C3, dur: 1.95, vel: 0.9 },
  { note: null, arp: N.G4, vel: 0.42 },
  { note: null, arp: N.C5, vel: 0.48 },
  { note: null, arp: N.G5, sparkle: N.C6, vel: 0.46 },
  { note: null, arp: N.E5, vel: 0.42 },
  { note: null, arp: N.C5, vel: 0.4 },
  // Bar 7 (F): All is
  { note: N.F5, harmony: N.A4, bass: N.F3, dur: 1.55, vel: 0.94 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.46 },
  { note: N.F5, harmony: N.A4, dur: 0.95, vel: 0.86 },
  { note: null, arp: N.C5, vel: 0.42 },
  // Bar 8 (F): bright
  { note: N.C5, harmony: N.A4, bass: N.F3, dur: 1.95, vel: 0.9 },
  { note: null, arp: N.F4, vel: 0.42 },
  { note: null, arp: N.A4, vel: 0.48 },
  { note: null, arp: N.F5, sparkle: N.A5, vel: 0.48 },
  { note: null, arp: N.C5, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.4 },
  // Bar 9 (Bbmaj7): Round yon
  { note: N.D5, harmony: N.Bb4, bass: N.Bb2, dur: 1.55, vel: 0.92 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: null, arp: N.Bb4, vel: 0.48 },
  { note: null, arp: N.D5, vel: 0.44 },
  { note: N.D5, harmony: N.Bb4, dur: 0.95, vel: 0.85 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 10 (Bb): vir-gin mo-
  { note: N.F5, harmony: N.D5, bass: N.Bb2, dur: 1.45, vel: 0.94 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: null, arp: N.Bb4, vel: 0.48 },
  { note: N.E5, harmony: N.C5, dur: 0.72, vel: 0.82 },
  { note: N.D5, harmony: N.Bb4, dur: 1.05, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 11 (F): -ther and
  { note: N.C5, harmony: N.A4, bass: N.F3, dur: 1.45, vel: 0.9 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: N.D5, harmony: N.Bb4, dur: 0.72, vel: 0.8 },
  { note: N.C5, harmony: N.A4, dur: 1.05, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 12 (F): child
  { note: N.A4, harmony: N.F4, bass: N.F3, dur: 1.95, vel: 0.86 },
  { note: null, arp: N.C4, vel: 0.42 },
  { note: null, arp: N.F4, vel: 0.46 },
  { note: null, arp: N.C5, sparkle: N.F5, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.42 },
  { note: null, arp: N.F4, vel: 0.4 },
  // Bar 13 (Bbmaj7): Ho-ly
  { note: N.D5, harmony: N.Bb4, bass: N.Bb2, dur: 1.55, vel: 0.92 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.48 },
  { note: null, arp: N.Bb4, vel: 0.46 },
  { note: N.D5, harmony: N.Bb4, dur: 0.95, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 14 (Gm7 -> Bb): in-fant so
  { note: N.F5, harmony: N.D5, bass: N.G2, dur: 1.45, vel: 0.94 },
  { note: null, arp: N.G4, vel: 0.44 },
  { note: null, arp: N.Bb4, vel: 0.48 },
  { note: N.E5, harmony: N.C5, dur: 0.72, vel: 0.82 },
  { note: N.D5, harmony: N.Bb4, dur: 1.05, vel: 0.86 },
  { note: null, arp: N.G4, vel: 0.42 },
  // Bar 15 (F/C): ten-der and
  { note: N.C5, harmony: N.A4, bass: N.C3, dur: 1.45, vel: 0.9 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.48 },
  { note: N.D5, harmony: N.Bb4, dur: 0.72, vel: 0.8 },
  { note: N.C5, harmony: N.A4, dur: 1.05, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  // Bar 16 (Dm7): mild
  { note: N.A4, harmony: N.F4, bass: N.D3, dur: 1.95, vel: 0.88 },
  { note: null, arp: N.A3, vel: 0.42 },
  { note: null, arp: N.D4, vel: 0.46 },
  { note: null, arp: N.C5, sparkle: N.A5, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.42 },
  { note: null, arp: N.F4, vel: 0.4 },
  // Bar 17 (C7): Sleep in
  { note: N.G5, harmony: N.E5, bass: N.C3, dur: 1.55, vel: 0.95 },
  { note: null, arp: N.G4, vel: 0.45 },
  { note: null, arp: N.Bb4, vel: 0.5 },
  { note: null, arp: N.C5, vel: 0.46 },
  { note: N.G5, harmony: N.E5, dur: 0.95, vel: 0.88 },
  { note: null, arp: N.Bb4, vel: 0.44 },
  // Bar 18 (C7): hea-ven-ly
  { note: N.Bb5, harmony: N.E5, bass: N.C3, dur: 1.38, vel: 0.9 },
  { note: null, arp: N.G4, vel: 0.44 },
  { note: null, arp: N.C5, vel: 0.48 },
  { note: N.G5, harmony: N.Bb4, dur: 0.74, vel: 0.84 },
  { note: N.E5, harmony: N.Bb4, dur: 1.05, vel: 0.86 },
  { note: null, arp: N.C5, vel: 0.42 },
  // Bar 19 (F): peace
  { note: N.F5, harmony: N.A4, bass: N.F3, dur: 1.95, vel: 0.94 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.5 },
  { note: null, arp: N.C5, vel: 0.48 },
  { note: null, arp: N.F5, vel: 0.44 },
  // Bar 20 (Fmaj7 warm glow)
  { note: N.A5, harmony: N.C5, bass: N.F3, dur: 2.0, sparkle: N.C6, vel: 0.9 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.48 },
  { note: null, arp: N.E5, vel: 0.48 },
  { note: null, arp: N.C5, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.42 },
  // Bar 21 (F/C): Sleep in
  { note: N.F5, harmony: N.A4, bass: N.C3, dur: 1.4, vel: 0.9 },
  { note: null, arp: N.F4, vel: 0.42 },
  { note: null, arp: N.A4, vel: 0.45 },
  { note: N.C5, harmony: N.A4, dur: 0.74, vel: 0.8 },
  { note: N.A4, harmony: N.F4, dur: 1.08, vel: 0.84 },
  { note: null, arp: N.F4, vel: 0.4 },
  // Bar 22 (C7): hea-ven-ly
  { note: N.C5, harmony: N.E4, bass: N.C3, dur: 1.4, vel: 0.88 },
  { note: null, arp: N.G4, vel: 0.42 },
  { note: null, arp: N.Bb4, vel: 0.44 },
  { note: N.Bb4, harmony: N.E4, dur: 0.74, vel: 0.8 },
  { note: N.G4, harmony: N.E4, dur: 1.08, vel: 0.82 },
  { note: null, arp: N.E4, vel: 0.38 },
  // Bar 23 (F): peace
  { note: N.F4, harmony: N.A4, bass: N.F2, dur: 2.15, vel: 0.9 },
  { note: null, arp: N.C4, vel: 0.42 },
  { note: null, arp: N.F4, vel: 0.46 },
  { note: null, arp: N.A4, sparkle: N.F5, vel: 0.5 },
  { note: null, arp: N.C5, vel: 0.44 },
  { note: null, arp: N.A4, vel: 0.4 },
  // Bar 24 (Fmaj9 breath -> pickup into We Wish You a Merry Christmas)
  { note: null, arp: N.F4, bass: N.F3, vel: 0.46 },
  { note: null, arp: N.A4, vel: 0.44 },
  { note: null, arp: N.E5, vel: 0.44 },
  { note: null, arp: N.C5, vel: 0.4 },
  { note: N.C5, dur: 0.85, vel: 0.8 },
  { note: null },

  // --- We Wish You a Merry Christmas Music-Box Interlude (Bars 25-32) ---
  // Bar 25 (F): wish you a Mer-ry
  { note: N.F5, harmony: N.A4, bass: N.F3, dur: 1.05, vel: 0.92 },
  { note: null, arp: N.C5, vel: 0.44 },
  { note: N.F5, dur: 0.68, vel: 0.82 },
  { note: N.G5, dur: 0.68, vel: 0.84 },
  { note: N.F5, harmony: N.A4, dur: 0.68, vel: 0.82 },
  { note: N.E5, dur: 0.68, vel: 0.78 },
  // Bar 26 (Bb): Christ-mas, we
  { note: N.D5, harmony: N.Bb4, bass: N.Bb2, dur: 1.08, vel: 0.9 },
  { note: null, arp: N.F4, vel: 0.44 },
  { note: N.D5, harmony: N.F4, dur: 1.02, vel: 0.84 },
  { note: null, arp: N.Bb4, vel: 0.42 },
  { note: N.D5, dur: 0.92, vel: 0.82 },
  { note: null },
  // Bar 27 (Gm7): wish you a Mer-ry
  { note: N.G5, harmony: N.Bb4, bass: N.G2, dur: 1.05, vel: 0.92 },
  { note: null, arp: N.D5, vel: 0.44 },
  { note: N.G5, dur: 0.68, vel: 0.84 },
  { note: N.A5, dur: 0.68, vel: 0.86 },
  { note: N.G5, harmony: N.Bb4, dur: 0.68, vel: 0.84 },
  { note: N.F5, dur: 0.68, vel: 0.8 },
  // Bar 28 (C7): Christ-mas, we
  { note: N.E5, harmony: N.Bb4, bass: N.C3, dur: 1.08, vel: 0.9 },
  { note: null, arp: N.G4, vel: 0.44 },
  { note: N.C5, harmony: N.G4, dur: 1.02, vel: 0.84 },
  { note: null, arp: N.Bb4, vel: 0.42 },
  { note: N.C5, dur: 0.92, vel: 0.82 },
  { note: null },
  // Bar 29 (F/A): wish you a Mer-ry
  { note: N.A5, harmony: N.C5, bass: N.A2, dur: 1.05, vel: 0.9 },
  { note: null, arp: N.F5, vel: 0.44 },
  { note: N.A5, dur: 0.68, vel: 0.84 },
  { note: N.Bb5, dur: 0.68, vel: 0.84 },
  { note: N.A5, harmony: N.C5, dur: 0.68, vel: 0.82 },
  { note: N.G5, dur: 0.68, vel: 0.8 },
  // Bar 30 (Dm -> Bb): Christ-mas and a
  { note: N.F5, harmony: N.A4, bass: N.D3, dur: 1.08, vel: 0.9 },
  { note: null, arp: N.A4, vel: 0.44 },
  { note: N.D5, harmony: N.Bb4, bass: N.Bb2, dur: 1.02, vel: 0.86 },
  { note: null, arp: N.F4, vel: 0.42 },
  { note: N.C5, dur: 0.68, vel: 0.8 },
  { note: N.C5, dur: 0.68, vel: 0.82 },
  // Bar 31 (Gm7 -> C7): Hap-py New
  { note: N.D5, harmony: N.Bb4, bass: N.G2, dur: 1.08, vel: 0.88 },
  { note: null, arp: N.G4, vel: 0.44 },
  { note: N.G5, harmony: N.Bb4, bass: N.C3, dur: 1.08, vel: 0.9 },
  { note: null, arp: N.C5, vel: 0.44 },
  { note: N.E5, harmony: N.Bb4, dur: 1.08, vel: 0.88 },
  { note: null, arp: N.C5, vel: 0.42 },
  // Bar 32 (Fmaj9): Year! (gentle cadence leading smoothly back to Bar 1)
  { note: N.F5, harmony: N.A4, bass: N.F3, dur: 2.05, sparkle: N.C6, vel: 0.94 },
  { note: null, arp: N.C4, vel: 0.44 },
  { note: null, arp: N.F4, vel: 0.48 },
  { note: null, arp: N.A4, vel: 0.5 },
  { note: null, arp: N.E5, vel: 0.46 },
  { note: null, arp: N.C5, vel: 0.42 },
];

// 16-bar velvety lo-fi winter Rhodes jazz progression in F major:
// Warm 7th/9th/13th voicings reharmonizing a laid-back swung "Jingle Bells" winter lounge motif
const JAZZ_BARS: JazzBar[] = [
  // Bar 1: Fmaj9 — "Jin-gle bells"
  {
    bass: [
      { beat: 0, freq: N.F2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.C3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.E2, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.F3, N.A3, N.C4, N.E4, N.G4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.A4, dur: 1.05, vel: 0.76 },
    ],
  },
  // Bar 2: Dm9 — "Jin-gle bells"
  {
    bass: [
      { beat: 0, freq: N.D2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.A2, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.C3, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.D3, N.F3, N.A3, N.C4, N.E4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.A4, dur: 1.05, vel: 0.75 },
    ],
  },
  // Bar 3: Gm9 — "Jin-gle all the..."
  {
    bass: [
      { beat: 0, freq: N.G2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.D3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.Db3, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.G3, N.Bb3, N.D4, N.F4, N.A4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.7 },
      { beat: 2, freq: N.C5, dur: 0.62, vel: 0.76 },
      { beat: 4, freq: N.F4, dur: 0.85, vel: 0.72 },
      { beat: 7, freq: N.G4, dur: 0.4, vel: 0.66 },
    ],
  },
  // Bar 4: C13 -> cozy Rhodes turnaround "...way!"
  {
    bass: [
      { beat: 0, freq: N.C2, dur: 1.05, vel: 0.11 },
      { beat: 4, freq: N.G2, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.Bb2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.C3, N.E3, N.Bb3, N.D4, N.A4],
    melody: [
      { beat: 0, freq: N.A4, dur: 1.25, vel: 0.76 },
      { beat: 5, freq: N.G4, dur: 0.48, vel: 0.58 },
      { beat: 7, freq: N.F4, dur: 0.42, vel: 0.55 },
    ],
  },
  // Bar 5: Bbmaj9 — "Oh what fun it"
  {
    bass: [
      { beat: 0, freq: N.Bb2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.F3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.A2, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.Bb2, N.F3, N.A3, N.C4, N.D4],
    melody: [
      { beat: 0, freq: N.Bb4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.Bb4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.Bb4, dur: 0.82, vel: 0.74 },
      { beat: 7, freq: N.Bb4, dur: 0.4, vel: 0.64 },
    ],
  },
  // Bar 6: F/A (warm 4-3 suspension) — "is to ride in a"
  {
    bass: [
      { beat: 0, freq: N.A2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.E3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.Ab2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.A2, N.C3, N.F3, N.A3, N.C4],
    melody: [
      { beat: 0, freq: N.Bb4, dur: 0.55, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.7 },
      { beat: 4, freq: N.A4, dur: 0.55, vel: 0.68 },
      { beat: 6, freq: N.A4, dur: 0.36, vel: 0.64 },
      { beat: 7, freq: N.A4, dur: 0.36, vel: 0.64 },
    ],
  },
  // Bar 7: G9 — "one-horse o-pen"
  {
    bass: [
      { beat: 0, freq: N.G2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.D3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.F2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.G3, N.B3, N.D4, N.F4, N.A4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.G4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.G4, dur: 0.58, vel: 0.68 },
      { beat: 6, freq: N.A4, dur: 0.62, vel: 0.72 },
    ],
  },
  // Bar 8: C13sus4 -> C7 — "sleigh!"
  {
    bass: [
      { beat: 0, freq: N.C2, dur: 1.05, vel: 0.11 },
      { beat: 4, freq: N.G2, dur: 0.7, vel: 0.095 },
      { beat: 6, freq: N.E2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.C3, N.F3, N.Bb3, N.D4, N.A4],
    melody: [
      { beat: 0, freq: N.G4, dur: 1.05, vel: 0.74 },
      { beat: 4, freq: N.C5, dur: 1.15, vel: 0.76 },
    ],
  },
  // Bar 9: Fmaj9 — second phrase "Jin-gle bells"
  {
    bass: [
      { beat: 0, freq: N.F2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.C3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.E2, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.F3, N.A3, N.C4, N.E4, N.G4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.A4, dur: 1.05, vel: 0.76 },
    ],
  },
  // Bar 10: Dm9 — "Jin-gle bells"
  {
    bass: [
      { beat: 0, freq: N.D2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.A2, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.C3, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.D3, N.F3, N.A3, N.C4, N.E4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.A4, dur: 1.05, vel: 0.75 },
    ],
  },
  // Bar 11: Bbmaj9 — "Jin-gle all the..."
  {
    bass: [
      { beat: 0, freq: N.Bb2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.F3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.A2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.Bb2, N.D3, N.F3, N.A3, N.C4],
    melody: [
      { beat: 0, freq: N.A4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.C5, dur: 0.62, vel: 0.76 },
      { beat: 4, freq: N.F4, dur: 0.85, vel: 0.72 },
      { beat: 7, freq: N.G4, dur: 0.4, vel: 0.66 },
    ],
  },
  // Bar 12: Am7 -> warm chromatic sigh "...way!"
  {
    bass: [
      { beat: 0, freq: N.A2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.Ab2, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.G2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.A3, N.C4, N.E4, N.G4],
    melody: [
      { beat: 0, freq: N.A4, dur: 1.15, vel: 0.76 },
      { beat: 4, freq: N.E5, dur: 0.55, vel: 0.64 },
      { beat: 6, freq: N.D5, dur: 0.55, vel: 0.62 },
    ],
  },
  // Bar 13: Gm9 — "Oh what fun it"
  {
    bass: [
      { beat: 0, freq: N.G2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.D3, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.F2, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.G3, N.Bb3, N.D4, N.F4, N.A4],
    melody: [
      { beat: 0, freq: N.Bb4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.Bb4, dur: 0.58, vel: 0.68 },
      { beat: 4, freq: N.Bb4, dur: 0.82, vel: 0.74 },
      { beat: 7, freq: N.Bb4, dur: 0.4, vel: 0.64 },
    ],
  },
  // Bar 14: C13 — "is to ride in a"
  {
    bass: [
      { beat: 0, freq: N.C2, dur: 1.0, vel: 0.11 },
      { beat: 4, freq: N.G2, dur: 0.7, vel: 0.09 },
      { beat: 6, freq: N.A2, dur: 0.48, vel: 0.085 },
    ],
    chord: [N.C3, N.E3, N.Bb3, N.D4, N.A4],
    melody: [
      { beat: 0, freq: N.Bb4, dur: 0.58, vel: 0.72 },
      { beat: 2, freq: N.A4, dur: 0.58, vel: 0.7 },
      { beat: 4, freq: N.A4, dur: 0.75, vel: 0.68 },
      { beat: 7, freq: N.A4, dur: 0.4, vel: 0.64 },
    ],
  },
  // Bar 15: Dm9 -> Gm9 — "one-horse o-pen"
  {
    bass: [
      { beat: 0, freq: N.D2, dur: 0.95, vel: 0.11 },
      { beat: 4, freq: N.G2, dur: 0.7, vel: 0.095 },
      { beat: 6, freq: N.C2, dur: 0.55, vel: 0.09 },
    ],
    chord: [N.D3, N.F3, N.A3, N.C4, N.E4],
    melody: [
      { beat: 0, freq: N.C5, dur: 0.58, vel: 0.76 },
      { beat: 2, freq: N.C5, dur: 0.58, vel: 0.72 },
      { beat: 4, freq: N.Bb4, dur: 0.58, vel: 0.72 },
      { beat: 6, freq: N.G4, dur: 0.62, vel: 0.7 },
    ],
  },
  // Bar 16: Fmaj9 cozy resolution — "sleigh!" + snowy descending Rhodes flourish
  {
    bass: [
      { beat: 0, freq: N.F2, dur: 1.15, vel: 0.11 },
      { beat: 4, freq: N.C3, dur: 0.68, vel: 0.09 },
      { beat: 6, freq: N.G2, dur: 0.48, vel: 0.08 },
    ],
    chord: [N.F3, N.A3, N.C4, N.E4, N.G4],
    melody: [
      { beat: 0, freq: N.F4, dur: 1.25, vel: 0.76 },
      { beat: 3, freq: N.E5, dur: 0.52, vel: 0.56 },
      { beat: 5, freq: N.C5, dur: 0.52, vel: 0.54 },
      { beat: 7, freq: N.A4, dur: 0.48, vel: 0.52 },
    ],
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Perceptual logarithmic interpolation for filter cutoff frequencies. */
function expLerp(a: number, b: number, t: number): number {
  const safeA = Math.max(1, a);
  const safeB = Math.max(1, b);
  return safeA * Math.pow(safeB / safeA, clamp(t, 0, 1));
}

/** Trapezoidal smooth weight peaking at 1 inside [peakStart, peakEnd]. */
function zoneWeight(
  p: number,
  fadeInStart: number,
  peakStart: number,
  peakEnd: number,
  fadeOutEnd: number
): number {
  const up = fadeInStart === peakStart ? 1 : smoothstep(fadeInStart, peakStart, p);
  const down = peakEnd === fadeOutEnd ? 1 : 1 - smoothstep(peakEnd, fadeOutEnd, p);
  return clamp(up * down, 0, 1);
}

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export class SpatialAudioEngine {
  private static readonly INDOOR_DOOR_THRESHOLD = 0.24;
  private static readonly OUTDOOR_DOOR_RESET = 0.18;
  private static readonly DOOR_CHIME_COOLDOWN_SEC = 8.0;

  private ctx: AudioContext | null = null;
  private unlocked = false;
  private muted = false;
  private bgmMode: BgmMode = 'musicbox';
  private scrollProgress = 0;

  // Cabin doorway crossing state (hysteresis + throttle to prevent spam)
  private doorStateInitialized = false;
  private wasOutdoors = true;
  private lastDoorChimeTime = -999;

  // Core routing nodes
  private masterGain: GainNode | null = null;
  private musicModeGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicDryGain: GainNode | null = null;
  private musicReverbWetGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private sfxGain: GainNode | null = null;
  private sfxReverbSend: GainNode | null = null;

  // Spatial ambient bus nodes
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private fireGain: GainNode | null = null;
  private kitchenGain: GainNode | null = null;
  private gamingGain: GainNode | null = null;

  // Reusable noise buffers
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;

  // Procedural music & crackle scheduler state
  private schedulerTimer: number | null = null;
  private modeFadeTimer: number | null = null;
  private nextNoteTime = 0;
  private musicboxStep = 0;
  private musicboxCycle = 0;
  private jazzStep = 0;
  private jazzCycle = 0;
  private currentFireLevel = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext || (window as WebkitWindow).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.buildAudioGraph(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      this.unlocked = true;
      // Set initial spatial levels cleanly before smoothly fading masterGain in
      this.applySpatialMix(true);
      this.applyMuteState(false);
      this.startScheduler();
    } catch {
      // Gracefully ignore restricted audio environments
    }
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx !== null && this.ctx.state !== 'closed';
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.applyMuteState(false);
  }

  public toggleMute(): boolean {
    if (!this.unlocked) {
      this.muted = false;
      this.unlock();
      return this.muted;
    }
    this.muted = !this.muted;
    if (!this.muted && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.applyMuteState(false);
    return this.muted;
  }

  public setBgmMode(mode: BgmMode): void {
    if (this.bgmMode === mode) return;
    const prevMode = this.bgmMode;
    this.bgmMode = mode;

    if (this.modeFadeTimer !== null) {
      window.clearTimeout(this.modeFadeTimer);
      this.modeFadeTimer = null;
    }

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    this.musicboxStep = 0;
    this.jazzStep = 0;

    if (!this.musicModeGain) {
      this.nextNoteTime = now + 0.1;
      return;
    }

    if (mode === 'ambient') {
      // Silky fade-out of lingering notes into pure cabin ambience
      this.musicModeGain.gain.setTargetAtTime(0.0001, now, 0.16);
      this.nextNoteTime = now + 0.12;
      return;
    }

    if (prevMode === 'ambient') {
      this.musicModeGain.gain.setTargetAtTime(1.0, now, 0.085);
      this.nextNoteTime = now + 0.09;
      return;
    }

    // Smooth brief dip & rise when crossfading between Music Box and Lo-Fi Jazz
    this.musicModeGain.gain.setTargetAtTime(0.14, now, 0.042);
    this.nextNoteTime = now + 0.16;
    this.modeFadeTimer = window.setTimeout(() => {
      this.modeFadeTimer = null;
      if (this.ctx && this.musicModeGain && this.bgmMode !== 'ambient') {
        this.musicModeGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.085);
      }
    }, 140);
  }

  public updateScrollProgress(progress: number): void {
    const next = clamp(progress, 0, 1);
    this.scrollProgress = next;

    if (!this.doorStateInitialized) {
      this.doorStateInitialized = true;
      this.wasOutdoors = next < SpatialAudioEngine.INDOOR_DOOR_THRESHOLD;
    } else if (this.wasOutdoors && next >= SpatialAudioEngine.INDOOR_DOOR_THRESHOLD) {
      this.wasOutdoors = false;
      this.triggerIndoorArrivalChime();
    } else if (!this.wasOutdoors && next <= SpatialAudioEngine.OUTDOOR_DOOR_RESET) {
      this.wasOutdoors = true;
    }

    this.applySpatialMix(false);
  }

  // =========================================================================
  // Audio Graph Construction
  // =========================================================================

  private buildAudioGraph(ctx: AudioContext): void {
    // Master safety compressor -> destination
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.2;
    compressor.connect(ctx.destination);

    // Start near-silent so unlock() smoothly fades masterGain in with zero clicks
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(compressor);

    // Pre-generate procedural noise buffers & algorithmic warm reverb IR
    this.whiteNoiseBuffer = this.createWhiteNoiseBuffer(ctx, 2.5);
    this.pinkNoiseBuffer = this.createPinkNoiseBuffer(ctx, 4.0);
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this.createWarmReverbImpulse(ctx, 2.3, 2.6);

    // Music mode crossfade gain -> Music spatial bus -> Lowpass -> Dry + Dreamy Reverb
    this.musicModeGain = ctx.createGain();
    this.musicModeGain.gain.value = this.bgmMode === 'ambient' ? 0.0001 : 1.0;

    this.musicBusGain = ctx.createGain();
    this.musicBusGain.gain.value = 0.58;

    this.musicFilter = ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 460;
    this.musicFilter.Q.value = 0.65;

    this.musicDryGain = ctx.createGain();
    this.musicDryGain.gain.value = 0.82;

    this.musicReverbWetGain = ctx.createGain();
    this.musicReverbWetGain.gain.value = 0.22;

    this.musicModeGain.connect(this.musicBusGain);
    this.musicBusGain.connect(this.musicFilter);
    this.musicFilter.connect(this.musicDryGain);
    this.musicDryGain.connect(this.masterGain);
    this.musicFilter.connect(this.reverbNode);
    this.reverbNode.connect(this.musicReverbWetGain);
    this.musicReverbWetGain.connect(this.masterGain);

    // SFX bus (crisp direct + subtle sparkle reverb send)
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 0.9;
    this.sfxGain.connect(this.masterGain);

    this.sfxReverbSend = ctx.createGain();
    this.sfxReverbSend.gain.value = 0.34;
    this.sfxReverbSend.connect(this.reverbNode);

    // Build continuous spatial ambient layers
    this.buildWindLayer(ctx);
    this.buildFireplaceLayer(ctx);
    this.buildKitchenLayer(ctx);
    this.buildGamingLayer(ctx);
  }

  private buildWindLayer(ctx: AudioContext): void {
    if (!this.pinkNoiseBuffer || !this.masterGain) return;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 1.65;

    // Slow organic wind sway LFO
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 135;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Secondary airy shimmer high shelf
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 1280;
    airFilter.Q.value = 1.2;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.22;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;

    src.connect(filter);
    filter.connect(windGain);
    src.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(windGain);
    windGain.connect(this.masterGain);

    src.start();
    lfo.start();

    this.windFilter = filter;
    this.windGain = windGain;
  }

  private buildFireplaceLayer(ctx: AudioContext): void {
    if (!this.pinkNoiseBuffer || !this.masterGain) return;

    const fireGain = ctx.createGain();
    fireGain.gain.value = 0.0001;
    fireGain.connect(this.masterGain);

    // Warm low hearth rumble
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.pinkNoiseBuffer;
    rumbleSrc.loop = true;

    const rumbleLp = ctx.createBiquadFilter();
    rumbleLp.type = 'lowpass';
    rumbleLp.frequency.value = 155;
    rumbleLp.Q.value = 0.8;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.65;

    // Gentle hearth air flicker modulation
    const flickerLfo = ctx.createOscillator();
    flickerLfo.type = 'sine';
    flickerLfo.frequency.value = 0.42;
    const flickerDepth = ctx.createGain();
    flickerDepth.gain.value = 32;
    flickerLfo.connect(flickerDepth);
    flickerDepth.connect(rumbleLp.frequency);

    rumbleSrc.connect(rumbleLp);
    rumbleLp.connect(rumbleGain);
    rumbleGain.connect(fireGain);

    // Subtle soft crackle bed buffer
    const crackleBuf = this.createCrackleBuffer(ctx, 3.5);
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = crackleBuf;
    crackleSrc.loop = true;

    const crackleBp = ctx.createBiquadFilter();
    crackleBp.type = 'bandpass';
    crackleBp.frequency.value = 2250;
    crackleBp.Q.value = 1.1;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.48;

    crackleSrc.connect(crackleBp);
    crackleBp.connect(crackleGain);
    crackleGain.connect(fireGain);

    rumbleSrc.start();
    flickerLfo.start();
    crackleSrc.start();

    this.fireGain = fireGain;
  }

  private buildKitchenLayer(ctx: AudioContext): void {
    if (!this.pinkNoiseBuffer || !this.masterGain) return;

    const kitchenGain = ctx.createGain();
    kitchenGain.gain.value = 0.0001;
    kitchenGain.connect(this.masterGain);

    // Cozy simmering kettle steam whisper
    const steamSrc = ctx.createBufferSource();
    steamSrc.buffer = this.pinkNoiseBuffer;
    steamSrc.loop = true;

    const steamBp = ctx.createBiquadFilter();
    steamBp.type = 'bandpass';
    steamBp.frequency.value = 1750;
    steamBp.Q.value = 2.4;

    const steamGain = ctx.createGain();
    steamGain.gain.value = 0.2;

    steamSrc.connect(steamBp);
    steamBp.connect(steamGain);
    steamGain.connect(kitchenGain);

    // Soft warm oven/kettle low harmonic hum
    const humOsc = ctx.createOscillator();
    humOsc.type = 'triangle';
    humOsc.frequency.value = 130.81; // C3 soft consonant hum
    const humLp = ctx.createBiquadFilter();
    humLp.type = 'lowpass';
    humLp.frequency.value = 260;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.14;

    humOsc.connect(humLp);
    humLp.connect(humGain);
    humGain.connect(kitchenGain);

    steamSrc.start();
    humOsc.start();

    this.kitchenGain = kitchenGain;
  }

  private buildGamingLayer(ctx: AudioContext): void {
    if (!this.masterGain) return;

    const gamingGain = ctx.createGain();
    gamingGain.gain.value = 0.0001;
    gamingGain.connect(this.masterGain);

    // Warm lo-fi synth pad hum tuned to F2 + C3 (harmonizes with all BGM)
    const padLp = ctx.createBiquadFilter();
    padLp.type = 'lowpass';
    padLp.frequency.value = 340;
    padLp.Q.value = 1.4;

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = N.F2;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = N.C3 * 1.002; // gentle warm detune

    const padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.value = 0.18;
    const padLfoDepth = ctx.createGain();
    padLfoDepth.gain.value = 95;
    padLfo.connect(padLfoDepth);
    padLfoDepth.connect(padLp.frequency);

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.36;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.24;

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    osc1Gain.connect(padLp);
    osc2Gain.connect(padLp);
    padLp.connect(gamingGain);

    osc1.start();
    osc2.start();
    padLfo.start();

    this.gamingGain = gamingGain;
  }

  // =========================================================================
  // Procedural Buffer Generators
  // =========================================================================

  private createWhiteNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    // Crossfade last 1024 samples into start for seamless looping
    const fadeLen = Math.min(1024, Math.floor(length / 8));
    for (let i = 0; i < fadeLen; i++) {
      const t = i / fadeLen;
      data[length - fadeLen + i] = lerp(data[length - fadeLen + i], data[i], t);
    }
    return buf;
  }

  private createCrackleBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const r = Math.random();
      if (r > 0.99935) {
        // Tiny warm wood snap impulse
        const amp = 0.25 + Math.random() * 0.55;
        const decay = 40 + Math.floor(Math.random() * 80);
        for (let k = 0; k < decay && i + k < length; k++) {
          data[i + k] += (Math.random() * 2 - 1) * amp * Math.exp(-k / 18);
        }
      } else {
        data[i] += (Math.random() * 2 - 1) * 0.008;
      }
    }
    return buf;
  }

  private createWarmReverbImpulse(
    ctx: AudioContext,
    duration: number,
    decayRate: number
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decayRate);
        const white = Math.random() * 2 - 1;
        // One-pole lowpass softens the reverb tail into warm winter acoustics
        lp = lp * 0.78 + white * 0.22;
        channel[i] = lp * env * 0.65;
      }
    }
    return impulse;
  }

  // =========================================================================
  // Spatial Crossfading, Indoor Arrival Chime & Mute Control
  // =========================================================================

  private applyMuteState(immediate: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.muted ? 0.0001 : 0.85;
    const tau = immediate ? 0.012 : 0.038;
    this.masterGain.gain.setTargetAtTime(target, now, tau);
  }

  private triggerIndoorArrivalChime(): void {
    const ctx = this.ctx;
    if (!this.unlocked || this.muted || !ctx || ctx.state !== 'running' || !this.sfxGain) {
      return;
    }
    const now = ctx.currentTime;
    if (now - this.lastDoorChimeTime < SpatialAudioEngine.DOOR_CHIME_COOLDOWN_SEC) {
      return;
    }
    this.lastDoorChimeTime = now;

    // Gentle warm cabin-door welcome chime (soft Fmaj9 bell arpeggio + cozy hearth sigh)
    this.sfxNoiseBurst(now, 0.36, 'lowpass', 240, 0.8, 0.038, 520);
    const welcomeNotes: Array<[number, number, number]> = [
      [N.C5, 0.02, 0.04],
      [N.F5, 0.1, 0.046],
      [N.A5, 0.185, 0.044],
      [N.E6, 0.275, 0.024],
    ];
    for (const [freq, delay, vol] of welcomeNotes) {
      this.sfxBell(now + delay, freq, 1.05, vol, true);
    }
  }

  private applySpatialMix(immediate: boolean): void {
    if (!this.ctx) return;
    const p = this.scrollProgress;
    const now = this.ctx.currentTime;
    const tau = immediate ? 0.015 : 0.15;

    // 5 smooth spatial zones matching the panoramic scroll:
    // 0.00..0.24 Opening & Outdoors (wind + muffled cabin music ~450Hz)
    // 0.24..0.56 Living Room (warm wind-to-hearth bloom + open crisp music 8400Hz)
    // 0.56..0.72 Kitchen (softer fire + kettle/hearth hum + bright music)
    // 0.72..0.88 Gaming Room (subtle warm lo-fi synth hum + crisp music)
    // 0.88..1.00 Balcony (crisp starry outdoor breeze + dreamy reverb warmth)

    const outdoorsW = zoneWeight(p, 0.0, 0.0, 0.21, 0.33);
    const livingW = zoneWeight(p, 0.22, 0.32, 0.54, 0.64);
    const kitchenW = zoneWeight(p, 0.52, 0.58, 0.71, 0.78);
    const gamingW = zoneWeight(p, 0.7, 0.75, 0.86, 0.92);
    const balconyW = zoneWeight(p, 0.85, 0.91, 1.0, 1.0);

    // Winter wind: strong outdoors, softly muffled behind frosted cabin panes indoors, crisp on balcony
    const windLevel = 0.006 + outdoorsW * 0.16 + balconyW * 0.132;
    const windFreq = expLerp(360, 690, balconyW);

    // Fireplace: blooms warmly right across the cabin doorway (~0.24) into full hearth crackle
    const fireLevel = livingW * 0.265 + kitchenW * 0.065;
    this.currentFireLevel = fireLevel;

    // Kitchen kettle/hearth hum
    const kitchenLevel = kitchenW * 0.15;

    // Gaming room warm lo-fi synth hum
    const gamingLevel = gamingW * 0.11;

    // Music filter: perceptual logarithmic sweep from frosted outdoor window (~450Hz)
    // into open candlelit cabin acoustics (~8400Hz), then dreamy starry balcony (~5600Hz)
    const indoorsOpen = smoothstep(0.22, 0.34, p);
    const baseFilterFreq = expLerp(450, 8400, indoorsOpen);
    const musicFilterFreq = expLerp(baseFilterFreq, 5600, balconyW);

    // Music dry/wet balance: subtle cozy room indoors, dreamy starry reverb on balcony
    const musicBusLevel = lerp(0.54, 0.88, indoorsOpen) * lerp(1, 0.88, balconyW);
    const dryLevel = lerp(0.84, 0.66, balconyW);
    const wetLevel = 0.18 + outdoorsW * 0.06 + balconyW * 0.44;

    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(windLevel, now, tau);
    }
    if (this.windFilter) {
      this.windFilter.frequency.setTargetAtTime(windFreq, now, tau);
    }
    if (this.fireGain) {
      this.fireGain.gain.setTargetAtTime(fireLevel, now, tau);
    }
    if (this.kitchenGain) {
      this.kitchenGain.gain.setTargetAtTime(kitchenLevel, now, tau);
    }
    if (this.gamingGain) {
      this.gamingGain.gain.setTargetAtTime(gamingLevel, now, tau);
    }
    if (this.musicFilter) {
      this.musicFilter.frequency.setTargetAtTime(musicFilterFreq, now, tau);
    }
    if (this.musicBusGain) {
      this.musicBusGain.gain.setTargetAtTime(musicBusLevel, now, tau);
    }
    if (this.musicDryGain) {
      this.musicDryGain.gain.setTargetAtTime(dryLevel, now, tau);
    }
    if (this.musicReverbWetGain) {
      this.musicReverbWetGain.gain.setTargetAtTime(wetLevel, now, tau);
    }
  }

  // =========================================================================
  // Procedural Festive Melody Scheduler & Organic Hearth Pops
  // =========================================================================

  private startScheduler(): void {
    if (this.schedulerTimer !== null || !this.ctx) return;
    this.nextNoteTime = this.ctx.currentTime + 0.12;

    this.schedulerTimer = window.setInterval(() => {
      this.schedulerTick();
    }, 55);
  }

  private schedulerTick(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Occasional organic fireplace ember pop when in/near living room
    if (!this.muted && this.currentFireLevel > 0.035 && Math.random() < this.currentFireLevel * 0.55) {
      this.scheduleHearthPop(now + Math.random() * 0.05, this.currentFireLevel);
    }

    if (this.bgmMode === 'ambient') {
      // Keep nextNoteTime synced so switching back starts smoothly
      this.nextNoteTime = now + 0.08;
      return;
    }

    // Prevent catch-up burst if tab was backgrounded
    if (this.nextNoteTime < now - 0.3) {
      this.nextNoteTime = now + 0.05;
    }

    const lookahead = 0.16;
    while (this.nextNoteTime < now + lookahead) {
      if (this.bgmMode === 'musicbox') {
        this.scheduleMusicboxStep(this.nextNoteTime);
        // Gentle winter waltz pulse (~0.275s per eighth note)
        this.nextNoteTime += 0.275;
      } else if (this.bgmMode === 'jazz') {
        const isSwungLong = this.jazzStep % 2 === 0;
        this.scheduleJazzStep(this.nextNoteTime);
        // Cozy soft swing (~88 BPM): long-short eighth ratio ~ 58:42
        this.nextNoteTime += isSwungLong ? 0.39 : 0.29;
      }
    }
  }

  private scheduleHearthPop(time: number, fireLevel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.whiteNoiseBuffer || !this.masterGain) return;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600 + Math.random() * 2400, time);
    bp.Q.value = 3.2;

    const gain = ctx.createGain();
    const peak = Math.max(0.0002, (0.03 + Math.random() * 0.06) * fireLevel * 2.2);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.022 + Math.random() * 0.015);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);

    const offset = Math.random() * 1.5;
    src.start(time, offset, 0.05);
  }

  private connectToMusicOut(node: AudioNode, pan = 0): void {
    const ctx = this.ctx;
    const dest = this.musicModeGain ?? this.musicBusGain;
    if (!ctx || !dest) return;

    if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -0.6, 0.6);
      node.connect(panner);
      panner.connect(dest);
      return;
    }

    node.connect(dest);
  }

  private scheduleMusicboxStep(time: number): void {
    const step = MUSICBOX_SEQUENCE[this.musicboxStep];
    const vel = step.vel ?? 0.8;
    const dur = step.dur ?? 1.35;

    if (step.note !== null) {
      this.playCelestaNote(step.note, time, dur, 0.082 * vel, 0.1);
    }

    if (step.harmony !== undefined) {
      // Soft harmonic 3rd/6th companion note slightly spread for hand-wound warmth
      this.playCelestaNote(step.harmony, time + 0.01, dur * 0.92, 0.042 * vel, -0.14);
    }

    if (step.arp !== undefined) {
      // Quiet harp-like inner waltz arpeggio filling sustained melody notes
      this.playCelestaNote(step.arp, time, 0.95, 0.034 * vel, -0.18, true);
    }

    if (step.bass !== undefined) {
      this.playWarmMusicboxBass(step.bass, time, 1.75, 0.068);
    }

    if (step.sparkle !== undefined && this.musicboxCycle % 2 === 1) {
      // Whisper-soft fairy celesta shimmer on alternate passes (pure warm sine, never shrill)
      this.playCelestaNote(step.sparkle, time + 0.04, 1.25, 0.024, 0.24, true);
    }

    this.musicboxStep = (this.musicboxStep + 1) % MUSICBOX_SEQUENCE.length;
    if (this.musicboxStep === 0) {
      this.musicboxCycle += 1;
    }
  }

  private playCelestaNote(
    freq: number,
    time: number,
    duration: number,
    volume: number,
    pan = 0,
    softOnly = false
  ): void {
    const ctx = this.ctx;
    if (!ctx || (!this.musicModeGain && !this.musicBusGain)) return;

    const voiceOut = ctx.createGain();
    voiceOut.gain.value = 1;
    this.connectToMusicOut(voiceOut, pan);

    // Fundamental pure celesta sine
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    const env1 = ctx.createGain();
    env1.gain.setValueAtTime(0.0001, time);
    env1.gain.linearRampToValueAtTime(Math.max(0.0002, volume), time + 0.008);
    env1.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(env1);
    env1.connect(voiceOut);
    osc1.start(time);
    osc1.stop(time + duration + 0.05);

    // Warm 2nd harmonic glow (gently rolled back on higher register to stay velvety)
    const harmonicScale = freq > 760 ? 0.11 : 0.18;
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const env2 = ctx.createGain();
    env2.gain.setValueAtTime(0.0001, time);
    env2.gain.linearRampToValueAtTime(
      Math.max(0.0002, volume * harmonicScale),
      time + 0.006
    );
    env2.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.48);

    osc2.connect(env2);
    env2.connect(voiceOut);
    osc2.start(time);
    osc2.stop(time + duration * 0.52 + 0.05);

    // Subtle music-box tine ping only on warm mid-register lead notes (never shrill)
    if (!softOnly && freq < 760) {
      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(freq * 3, time);

      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, time);
      tineEnv.gain.linearRampToValueAtTime(Math.max(0.0002, volume * 0.055), time + 0.003);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.044);

      tine.connect(tineEnv);
      tineEnv.connect(voiceOut);
      tine.start(time);
      tine.stop(time + 0.065);
    }
  }

  private playWarmMusicboxBass(
    freq: number,
    time: number,
    duration: number,
    volume: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || (!this.musicModeGain && !this.musicBusGain)) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 2.4, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, volume), time + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(lp);
    lp.connect(env);
    this.connectToMusicOut(env, 0);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private scheduleJazzStep(time: number): void {
    const barIdx = Math.floor(this.jazzStep / 8) % JAZZ_BARS.length;
    const beatInBar = this.jazzStep % 8;
    const bar = JAZZ_BARS[barIdx];

    // Walking upright bass
    for (const b of bar.bass) {
      if (b.beat === beatInBar) {
        this.playUprightBass(b.freq, time, b.dur, b.vel);
      }
    }

    // Velvety rolled Rhodes 7th/9th chord voicings on beat 0 and syncopated beat 5
    if (beatInBar === 0) {
      bar.chord.forEach((f, idx) => {
        const spreadPan = -0.18 + idx * 0.085;
        this.playRhodesNote(f, time + idx * 0.02, 1.65, 0.036, false, spreadPan);
      });
    } else if (beatInBar === 5) {
      bar.chord.slice(1).forEach((f, idx) => {
        const spreadPan = -0.12 + idx * 0.08;
        this.playRhodesNote(f, time + idx * 0.014, 0.72, 0.022, false, spreadPan);
      });
    }

    // Warm swung right-hand winter lounge Rhodes melody
    for (const m of bar.melody) {
      if (m.beat === beatInBar) {
        this.playRhodesNote(m.freq, time, m.dur, 0.068 * m.vel, true, 0.14);
        // On alternate cycles, add a whisper-soft upper color tone on long phrase landings
        if (this.jazzCycle % 2 === 1 && m.dur >= 1.0 && m.freq < N.C5) {
          this.playRhodesNote(m.freq * 2, time + 0.045, m.dur * 0.75, 0.018 * m.vel, false, 0.22);
        }
      }
    }

    // Silky brushed wire-drum swing pulse
    if (beatInBar % 2 === 0 || beatInBar === 3 || beatInBar === 7) {
      const accent = beatInBar === 2 || beatInBar === 6 ? 0.018 : 0.009;
      this.playSoftBrush(time, accent);
    }

    this.jazzStep = (this.jazzStep + 1) % (JAZZ_BARS.length * 8);
    if (this.jazzStep === 0) {
      this.jazzCycle += 1;
    }
  }

  private playRhodesNote(
    freq: number,
    time: number,
    duration: number,
    volume: number,
    isMelody = false,
    pan = 0
  ): void {
    const ctx = this.ctx;
    if (!ctx || (!this.musicModeGain && !this.musicBusGain)) return;

    const oscMain = ctx.createOscillator();
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, time);

    const oscWarm = ctx.createOscillator();
    oscWarm.type = 'triangle';
    oscWarm.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    const startCutoff = isMelody ? Math.min(freq * 3.4, 2350) : Math.min(freq * 2.5, 1550);
    const endCutoff = Math.max(freq * 1.25, 280);
    lp.frequency.setValueAtTime(startCutoff, time);
    lp.frequency.exponentialRampToValueAtTime(endCutoff, time + duration);

    const env = ctx.createGain();
    const safeVol = Math.max(0.0002, volume);
    const attack = isMelody ? 0.012 : 0.022;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(safeVol, time + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, safeVol * 0.46), time + duration * 0.48);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const mixWarm = ctx.createGain();
    mixWarm.gain.value = isMelody ? 0.28 : 0.22;

    oscMain.connect(lp);
    oscWarm.connect(mixWarm);
    mixWarm.connect(lp);
    lp.connect(env);
    this.connectToMusicOut(env, pan);

    oscMain.start(time);
    oscWarm.start(time);
    oscMain.stop(time + duration + 0.06);
    oscWarm.stop(time + duration + 0.06);

    // Vintage Fender Rhodes mellow bell tine on melody attack
    if (isMelody && freq < 720) {
      const tine = ctx.createOscillator();
      tine.type = 'sine';
      tine.frequency.setValueAtTime(freq * 3, time);

      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, time);
      tineEnv.gain.linearRampToValueAtTime(Math.max(0.0002, safeVol * 0.06), time + 0.004);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.048);

      tine.connect(tineEnv);
      this.connectToMusicOut(tineEnv, pan);
      tine.start(time);
      tine.stop(time + 0.07);
    }
  }

  private playUprightBass(
    freq: number,
    time: number,
    duration: number,
    volume: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || (!this.musicModeGain && !this.musicBusGain)) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.008, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.038);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(380, time);
    lp.frequency.exponentialRampToValueAtTime(150, time + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, volume), time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(lp);
    lp.connect(env);
    this.connectToMusicOut(env, -0.05);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private playSoftBrush(time: number, volume: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.whiteNoiseBuffer || (!this.musicModeGain && !this.musicBusGain)) return;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4200, time);
    bp.Q.value = 1.25;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, volume), time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);

    src.connect(bp);
    bp.connect(env);
    this.connectToMusicOut(env, 0.16);

    src.start(time, Math.random() * 1.5, 0.095);
  }

  // =========================================================================
  // Synthesized Sound Effects (All 29 SfxName variants)
  // =========================================================================

  public playSfx(sfx: SfxName): void {
    if (this.muted) return;
    if (!this.ctx) {
      this.unlock();
    }
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    switch (sfx) {
      case 'snow_step':
        this.sfxNoiseBurst(now, 0.1, 'bandpass', 1200, 1.5, 0.12, 1800);
        this.sfxTone(now, 'sine', 110, 58, 0.075, 0.09);
        break;

      case 'snowball_throw':
        this.sfxNoiseBurst(now, 0.17, 'bandpass', 520, 2.0, 0.14, 1550);
        this.sfxTone(now, 'sine', 340, 620, 0.12, 0.05);
        break;

      case 'snowball_hit':
        this.sfxTone(now, 'sine', 175, 58, 0.1, 0.18);
        this.sfxNoiseBurst(now, 0.14, 'bandpass', 1450, 1.2, 0.16, 800);
        break;

      case 'lamp_jingle':
        this.sfxBell(now, N.A6, 0.55, 0.085, true);
        this.sfxBell(now + 0.055, N.D7, 0.6, 0.075, true);
        this.sfxBell(now + 0.11, 3135.96, 0.65, 0.055, true);
        break;

      case 'paper_open':
        this.sfxNoiseBurst(now, 0.11, 'bandpass', 1700, 1.8, 0.11, 2800);
        this.sfxNoiseBurst(now + 0.07, 0.13, 'bandpass', 2500, 2.0, 0.09, 1500);
        break;

      case 'cat_purr':
        this.sfxCatPurr(now);
        break;

      case 'dog_bark':
        this.sfxDogBark(now, 1.0);
        this.sfxDogBark(now + 0.145, 1.12);
        break;

      case 'fire_stoke':
        this.sfxNoiseBurst(now, 0.38, 'lowpass', 220, 1.0, 0.2, 760);
        this.sfxNoiseBurst(now + 0.05, 0.04, 'bandpass', 2400, 3.0, 0.14);
        this.sfxNoiseBurst(now + 0.13, 0.035, 'bandpass', 3100, 3.2, 0.12);
        this.sfxNoiseBurst(now + 0.22, 0.04, 'bandpass', 2100, 2.8, 0.11);
        break;

      case 'glass_wipe':
        this.sfxNoiseBurst(now, 0.11, 'bandpass', 2100, 3.6, 0.065, 2600);
        this.sfxTone(now, 'sine', 1580, 1860, 0.09, 0.018);
        break;

      case 'cocoa_plop':
        this.sfxTone(now, 'sine', 230, 680, 0.085, 0.14);
        this.sfxTone(now + 0.055, 'sine', 520, 790, 0.06, 0.065);
        this.sfxNoiseBurst(now + 0.03, 0.045, 'bandpass', 1200, 2.2, 0.05);
        break;

      case 'oven_ding':
        this.sfxBell(now, N.G6, 0.95, 0.14, true);
        this.sfxBell(now, N.G6 * 2.01, 0.65, 0.055, true);
        this.sfxTone(now, 'sine', N.G6 * 2.75, N.G6 * 2.75, 0.28, 0.03);
        break;

      case 'oven_burn':
        this.sfxNoiseBurst(now, 0.36, 'highpass', 2600, 1.0, 0.12, 3400);
        this.sfxTone(now + 0.08, 'triangle', N.Eb4, N.Eb4 * 0.98, 0.18, 0.1);
        this.sfxTone(now + 0.25, 'triangle', N.D4, N.D4 * 0.98, 0.18, 0.095);
        this.sfxTone(now + 0.42, 'triangle', N.Db4, N.C4 * 0.95, 0.34, 0.09);
        break;

      case 'spike_beep':
        this.sfxTone(now, 'sine', 2480, 2480, 0.085, 0.11);
        this.sfxTone(now, 'triangle', 1240, 1240, 0.075, 0.045);
        break;

      case 'spike_confetti':
        this.sfxNoiseBurst(now, 0.11, 'bandpass', 1100, 0.9, 0.18, 2900);
        this.sfxTone(now, 'sine', 260, 90, 0.08, 0.16);
        [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((freq, i) => {
          this.sfxBell(now + 0.04 + i * 0.055, freq, 0.55, 0.085, true);
        });
        break;

      case 'flashbang':
        // Gentle comedic creamy-white flash ping — soft, funny, never painful!
        this.sfxTone(now, 'sine', 165, 65, 0.14, 0.11);
        this.sfxNoiseBurst(now, 0.24, 'lowpass', 1400, 0.8, 0.09, 320);
        this.sfxFlashPing(now + 0.02);
        break;

      case 'dragon_cheer': {
        // Festive emerald celebration chime in warm D/F# sparkle
        const notes = [N.D4, N.Fs4, N.A4, N.D5, N.A5];
        notes.forEach((f, idx) => {
          this.sfxBell(now + idx * 0.065, f, 0.72, 0.1, true);
        });
        this.sfxTone(now + 0.22, 'triangle', N.D5, N.D5, 0.5, 0.07);
        break;
      }

      case 'creeper_hiss':
        this.sfxNoiseBurst(now, 0.58, 'bandpass', 2400, 2.6, 0.15, 3900);
        this.sfxTone(now + 0.52, 'sine', 190, 70, 0.12, 0.11);
        break;

      case 'meeting_bell':
        this.sfxBell(now, N.B5, 0.5, 0.11, true);
        this.sfxBell(now + 0.14, N.G5, 0.7, 0.1, true);
        break;

      case 'repo_beep':
        this.sfxRetroBlip(now, 880, 0.045, 0.075);
        this.sfxRetroBlip(now + 0.055, 1320, 0.045, 0.075);
        this.sfxRetroBlip(now + 0.11, 1760, 0.08, 0.08);
        break;

      case 'peak_wind':
        this.sfxNoiseBurst(now, 0.68, 'bandpass', 360, 2.2, 0.18, 1180);
        this.sfxBell(now + 0.18, N.E6, 0.75, 0.05, true);
        this.sfxBell(now + 0.28, N.B6, 0.8, 0.04, true);
        break;

      case 'aim_shot':
        this.sfxTone(now, 'sine', 210, 58, 0.065, 0.18);
        this.sfxNoiseBurst(now, 0.055, 'bandpass', 1950, 1.4, 0.16, 900);
        break;

      case 'aim_headshot':
        this.sfxTone(now, 'sine', 220, 75, 0.06, 0.16);
        this.sfxBell(now, N.D6, 0.32, 0.15, false);
        this.sfxBell(now + 0.015, N.D6 * 1.98, 0.24, 0.1, false);
        this.sfxNoiseBurst(now, 0.045, 'highpass', 3200, 1.0, 0.13);
        break;

      case 'globe_chime':
        [N.C6, N.E6, N.G6, N.B6, N.D7].forEach((freq, i) => {
          this.sfxBell(now + i * 0.06, freq, 0.9, 0.07, true);
        });
        break;

      case 'gift_drop':
        this.sfxTone(now, 'triangle', 760, 340, 0.15, 0.11);
        this.sfxNoiseBurst(now, 0.08, 'bandpass', 1500, 1.8, 0.05, 800);
        break;

      case 'gift_score':
        this.sfxBell(now, N.F5, 0.28, 0.11, true);
        this.sfxBell(now + 0.065, N.A5, 0.32, 0.11, true);
        this.sfxBell(now + 0.13, N.C6, 0.55, 0.13, true);
        break;

      case 'firework_launch':
        this.sfxTone(now, 'sine', 420, 1340, 0.42, 0.055);
        this.sfxNoiseBurst(now, 0.44, 'bandpass', 900, 2.4, 0.09, 2400);
        break;

      case 'firework_burst':
        this.sfxFireworkBurst(now);
        break;

      case 'ornament_unlock': {
        // Magical ascending 4-note celesta chime in F major!
        const chime = [N.F5, N.A5, N.C6, N.F6];
        chime.forEach((f, idx) => {
          this.sfxBell(now + idx * 0.09, f, 1.15, 0.12, true);
        });
        this.sfxBell(now + 0.32, N.A6, 1.25, 0.065, true);
        break;
      }

      case 'ui_click':
        this.sfxTone(now, 'triangle', 640, 420, 0.035, 0.085);
        break;
    }
  }

  // =========================================================================
  // SFX Synthesis Helpers
  // =========================================================================

  private sfxTone(
    time: number,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), time);
    if (startFreq !== endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        time + duration
      );
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + Math.min(0.008, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(env);
    env.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + duration + 0.04);
  }

  private sfxBell(
    time: number,
    freq: number,
    duration: number,
    volume: number,
    withReverb: boolean
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const env2 = ctx.createGain();
    env2.gain.setValueAtTime(0.0001, time);
    env2.gain.linearRampToValueAtTime(volume * 0.28, time + 0.004);
    env2.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.5);

    osc1.connect(env);
    osc2.connect(env2);
    env.connect(this.sfxGain);
    env2.connect(this.sfxGain);

    if (withReverb && this.sfxReverbSend) {
      env.connect(this.sfxReverbSend);
    }

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration * 0.55 + 0.05);
  }

  private sfxNoiseBurst(
    time: number,
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    q: number,
    volume: number,
    endFreq?: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.whiteNoiseBuffer || !this.sfxGain) return;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(40, startFreq), time);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFreq),
        time + duration
      );
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + Math.min(0.015, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    const offset = Math.random() * 1.2;
    src.start(time, offset, duration + 0.05);
  }

  private sfxCatPurr(time: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const dur = 0.78;
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(52, time);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(104, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, time);

    // 26 Hz purr rattle amplitude modulation
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(0.65, time);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26, time);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.35, time);
    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.22, time + 0.16);
    env.gain.setValueAtTime(0.2, time + dur * 0.62);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(modGain);
    modGain.connect(env);
    env.connect(this.sfxGain);

    osc1.start(time);
    osc2.start(time);
    lfo.start(time);
    osc1.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
    lfo.stop(time + dur + 0.05);
  }

  private sfxDogBark(time: number, pitchScale: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const dur = 0.115;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520 * pitchScale, time);
    osc.frequency.exponentialRampToValueAtTime(265 * pitchScale, time + dur);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(860 * pitchScale, time);
    formant.frequency.exponentialRampToValueAtTime(540 * pitchScale, time + dur);
    formant.Q.value = 2.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.18, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(formant);
    formant.connect(env);
    env.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  private sfxFlashPing(time: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    // Very soft, smooth comedic high sine fade (comfortable volume!)
    const dur = 1.25;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2580, time);
    osc.frequency.exponentialRampToValueAtTime(2440, time + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.042, time + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(env);
    env.connect(this.sfxGain);
    if (this.sfxReverbSend) {
      env.connect(this.sfxReverbSend);
    }

    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  private sfxRetroBlip(
    time: number,
    freq: number,
    duration: number,
    volume: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2800, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(lp);
    lp.connect(env);
    env.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + duration + 0.03);
  }

  private sfxFireworkBurst(time: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    // Warm distant sky boom
    this.sfxTone(time, 'sine', 125, 36, 0.24, 0.2);

    // Filtered crackle bloom
    this.sfxNoiseBurst(time, 0.34, 'bandpass', 1650, 0.95, 0.16, 620);

    // Sparkling ember shimmer chimes routed into dreamy balcony reverb
    const shimmerNotes = [N.C6, N.E6, N.G6, N.A6, N.C7];
    for (let i = 0; i < 4; i++) {
      const f = shimmerNotes[Math.floor(Math.random() * shimmerNotes.length)];
      const offset = 0.03 + i * 0.055 + Math.random() * 0.035;
      this.sfxBell(time + offset, f, 0.65, 0.045, true);
    }
  }
}

export const spatialAudio = new SpatialAudioEngine();
