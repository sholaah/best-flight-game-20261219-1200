// data-upgrades.js — 90 upgrades: 15 ship systems x 6 tiers. The hotbar
// shows the six systems bound to keys 1-6; every tier is a real stat change.

export const SYSTEMS = [
  { id: 'cable', name: 'Tow Cables', icon: '≋', stat: 'swayDamping' },
  { id: 'winch', name: 'Winch Motors', icon: '◎', stat: 'tiltSpeed' },
  { id: 'deck', name: 'Deck Grip', icon: '▦', stat: 'catchWindow' },
  { id: 'lights', name: 'Runway Lights', icon: '✦', stat: 'nightBonus' },
  { id: 'tank', name: 'Fuel Tanks', icon: '⛽', stat: 'fuelCap' },
  { id: 'hull', name: 'Hull Plating', icon: '⬢', stat: 'hullMax' },
  { id: 'engine', name: 'Engines', icon: '➤', stat: 'thrust' },
  { id: 'radar', name: 'Sky Radar', icon: '◉', stat: 'warnTime' },
  { id: 'crew', name: 'Deck Crew', icon: '⚑', stat: 'turnaround' },
  { id: 'net', name: 'Safety Nets', icon: '⌗', stat: 'missSave' },
  { id: 'gyro', name: 'Gyroscopes', icon: '✜', stat: 'stability' },
  { id: 'radio', name: 'Tower Radio', icon: '♪', stat: 'queueBonus' },
  { id: 'foam', name: 'Foam Cannons', icon: '❋', stat: 'fireGuard' },
  { id: 'solar', name: 'Solar Skin', icon: '☀', stat: 'fuelRegen' },
  { id: 'magnet', name: 'Deck Magnets', icon: '∩', stat: 'magnetPull' },
];

const TIER_NAMES = ['Mk I', 'Mk II', 'Mk III', 'Mk IV', 'Mk V', 'Skyforge'];

// 15 systems x 6 tiers = 90 honest upgrades.
export const UPGRADES = SYSTEMS.flatMap((sys) =>
  TIER_NAMES.map((tier, t) => ({
    id: `${sys.id}-${t + 1}`, system: sys.id, name: `${sys.name} ${tier}`,
    icon: sys.icon, stat: sys.stat, tier: t + 1,
    bonus: +(0.08 * (t + 1) * (1 + t * 0.35)).toFixed(3),
    cost: 400 * (t + 1) * (t + 1),
  })));

export const upgradeCount = () => UPGRADES.length;
export const HOTBAR = SYSTEMS.slice(0, 6);
export const bonusFor = (owned, stat) =>
  UPGRADES.filter((u) => u.stat === stat && owned.has(u.id))
    .reduce((sum, u) => sum + u.bonus, 0);
