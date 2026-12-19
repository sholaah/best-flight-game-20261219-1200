// feats.js — 18 feats of the sky archipelago, checked after every catch.

export const FEATS = [
  { id: 'first', name: 'First Touchdown', hint: 'Catch your first plane' },
  { id: 'feather', name: 'Feather', hint: 'A catch under 0.5° of tilt error' },
  { id: 'ten', name: 'Ten on the Deck', hint: 'Catch 10 planes in one sortie' },
  { id: 'stormrider', name: 'Storm Rider', hint: 'Catch a plane in a cyclone fringe' },
  { id: 'nightowl', name: 'Night Owl', hint: 'Catch 5 planes after dark' },
  { id: 'fullhouse', name: 'Full House', hint: 'Catch while NEXT and THEN both wait' },
  { id: 'heavy', name: 'Heavy Hauler', hint: 'Land 4,000 kg in one catch' },
  { id: 'ferry', name: 'Ferry Captain', hint: '1,000 passengers brought home' },
  { id: 'untouched', name: 'Untouched', hint: 'Finish a mission with zero damage' },
  { id: 'lowfuel', name: 'Running on Fumes', hint: 'Catch a plane under 10% fuel' },
  { id: 'comeback', name: 'Comeback', hint: 'Catch right after a missed plane' },
  { id: 'streak5', name: 'Five Straight', hint: 'Five gentle catches in a row' },
  { id: 'allair', name: 'Every Livery', hint: 'Catch planes from 8 airlines' },
  { id: 'high', name: 'Stratosphere', hint: 'Catch above 11,000 ft' },
  { id: 'low', name: 'Wave Skimmer', hint: 'Catch below 2,500 ft' },
  { id: 'fast', name: 'Fast Hands', hint: 'Catch within 4 s of the last one' },
  { id: 'rich', name: 'Sky Tycoon', hint: 'Earn 100,000 in one sortie' },
  { id: 'legend', name: 'Pulau Legend', hint: 'Complete 5 missions' },
];

export class FeatBook {
  constructor() { this.earned = new Set(); this.toast = null; this.toastAt = 0; }
  award(id, now) {
    if (this.earned.has(id)) return false;
    this.earned.add(id);
    this.toast = FEATS.find((f) => f.id === id);
    this.toastAt = now;
    return true;
  }
  get count() { return this.earned.size; }
}
