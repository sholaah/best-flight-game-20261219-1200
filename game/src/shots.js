// shots.js — staged screenshot scenes (?shot=cover|storm|night|menu).
// Each one poses the real game state — traffic on final, a plane touching
// down, instruments lit — and renders one frozen frame of the game's own
// code. The cover is the one-second read: twist, labels, numbers.

function poseTraffic(game, nextEta, landedFor) {
  const next = game.traffic.next;
  next.state = 'final';
  next.eta = nextEta;
  next.progress = Math.min(1, 1 - nextEta / 9);
  next.idealTilt = -4;
  game.traffic.then.eta = 21;
  const landed = game.traffic.then;
  game.traffic.landed = {
    route: { ...landed.route, id: 'NSR-107' },
    state: 'landed',
  };
  game.traffic.landedFor = landedFor;
}

function poseFlight(game, score, altitude, speed, heading, fuel, hull) {
  Object.assign(game.flight, { score, altitude, speed, heading, fuel, hull });
  game.flight.roll = -0.3;
  game.flight.pitch = 0.12;
  game.island.tilt = -4;
  game.island.sway = 1.6;
  game.owned = new Set(['cable-2', 'winch-1', 'deck-3', 'lights-2', 'tank-1', 'hull-2']);
  game.missions.index = 1;
  game.missions.progress = 2;
  game.feats.earned = new Set(['first', 'feather', 'fullhouse']);
}

export function stageShot(game, name) {
  game.state = 'playing';
  game.time = 42.5;
  if (name === 'cover') {
    // Golden hour, storm announced, feather touchdown, NEXT on final.
    game.weather.index = 0;               // Golden Hour · Tailwind
    game.weather.nextIndex = 12;          // Monsoon Wall coming
    game.weather.untilChange = 12;
    poseFlight(game, 128450, 8420, 286, 127, 78, 92);
    poseTraffic(game, 4.2, 0.55);
    game.verdict = {
      grade: 'FEATHER', points: 3284,
      caption: 'NSR-107 Nusair · 148 pax home · tilt error 0.4°',
    };
    game.verdictAt = game.time - 0.4;
  } else if (name === 'storm') {
    // Cyclone fringe: rain, lightning, island swinging, rough catch.
    game.weather.index = 31;              // Cyclone Fringe · Headwind
    game.weather.nextIndex = 0;
    game.weather.untilChange = 30;
    game.weather.lightning = 0.55;
    poseFlight(game, 86420, 5120, 238, 64, 46, 71);
    game.flight.roll = 0.55;
    game.island.tilt = 9;
    game.island.sway = 6.5;
    poseTraffic(game, 2.6, 0.3);
    game.traffic.next.idealTilt = 8;
    game.verdict = {
      grade: 'ROUGH', points: 1410,
      caption: 'CKR-114 Cakra Air · hull -3.4 · cables singing',
    };
    game.verdictAt = game.time - 0.4;
  } else if (name === 'night') {
    // Starlit calm: runway lights chase, windows glow, night bonus.
    game.weather.index = 24;              // Starlit Calm · Tailwind
    game.weather.nextIndex = 0;
    game.weather.untilChange = 34;
    poseFlight(game, 203910, 11840, 312, 301, 63, 88);
    poseTraffic(game, 5.4, 1.1);
    game.missions.index = 6;              // Night Watch
    game.missions.progress = 3;
    game.verdict = {
      grade: 'GENTLE', points: 4218,
      caption: 'LAR-121 Laras Wings · night bonus +25%',
    };
    game.verdictAt = game.time - 0.4;
  } else {
    // Menu over the living scene: title, rules, traffic already queueing.
    game.state = 'menu';
    game.weather.index = 0;
    game.weather.nextIndex = 12;
    game.weather.untilChange = 40;
    poseFlight(game, 0, 8420, 286, 127, 100, 100);
    poseTraffic(game, 6.5, 2.2);
    game.verdict = null;
  }
  return game;
}
