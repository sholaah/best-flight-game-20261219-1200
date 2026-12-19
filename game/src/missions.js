// missions.js — sortie goals that rotate as you catch planes: passenger
// rushes, cargo runs, storm shifts and precision streaks.

export const MISSIONS = [
  { id: 'rush', name: 'Dawn Rush', goal: 'Catch 5 planes', target: 5, kind: 'catch', reward: 2500 },
  { id: 'gentle', name: 'Feather Hands', goal: '3 gentle catches in a row', target: 3, kind: 'gentleStreak', reward: 4000 },
  { id: 'cargo', name: 'Cargo Chain', goal: 'Land 8,000 kg of cargo', target: 8000, kind: 'cargo', reward: 3500 },
  { id: 'storm', name: 'Storm Shift', goal: 'Catch 3 planes in a storm', target: 3, kind: 'stormCatch', reward: 6000 },
  { id: 'pax', name: 'Archipelago Ferry', goal: 'Bring 600 passengers home', target: 600, kind: 'passengers', reward: 4500 },
  { id: 'clean', name: 'Clean Sheet', goal: 'Catch 6 with no damage', target: 6, kind: 'cleanCatch', reward: 7000 },
  { id: 'night', name: 'Night Watch', goal: 'Catch 4 planes at night', target: 4, kind: 'nightCatch', reward: 5500 },
  { id: 'queue', name: 'Holding Pattern', goal: 'Clear a full NEXT+THEN queue', target: 2, kind: 'queueClear', reward: 3000 },
];

export class MissionTracker {
  constructor() { this.index = 0; this.progress = 0; this.done = 0; }
  get current() { return MISSIONS[this.index % MISSIONS.length]; }
  // Returns reward when the mission completes, else 0.
  report(kind, amount = 1) {
    const m = this.current;
    if (m.kind !== kind) return 0;
    this.progress += amount;
    if (this.progress < m.target) return 0;
    this.index += 1; this.progress = 0; this.done += 1;
    return m.reward;
  }
  resetStreak(kind) {
    if (this.current.kind === kind) this.progress = 0;
  }
}
