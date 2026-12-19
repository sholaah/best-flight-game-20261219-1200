# Pulau Landas — the runway follows you

![make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261219-1200/sholaah/best-flight-game-20261219-1200/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261219-1200/sholaah/best-flight-game-20261219-1200/reward.svg)

An entry for the make.fun [best flight game](https://make.fun/c/best-flight-game-20261219-1200) bounty.

**You fly the plane. The runway follows you. Other planes land on it mid-air.**

You pilot a heavy airliner towing a floating island runway on steel cables
over the Nusantara sky archipelago. Incoming planes queue as NEXT and THEN
and descend onto your deck; you bank, climb, dive and work the throttle to
tilt the island into each pilot's ideal touchdown angle. Feather catches
pay, hard ones bend the hull, storms swing the island on its cables, and
fuel turns every sortie into decisions.

## Play

Open `game/index.html` in desktop Chrome — no build step, no network.

- **← → / A D** bank (tilts the deck) · **↑ ↓ / W S** climb and dive
- **Shift / Ctrl** throttle · **mouse** leans the aircraft · **wheel** throttle
- **1–6** buy hotbar upgrades with score · **M** mute · **P** pause · **R** restart

## What's inside

- 48 routes · 12 airlines · 36 weather patterns · 90 upgrades — all computed
  from real data tables in `game/src/data-*.js`
- 12 named rival captains, 8 rotating missions, 18 feats
- Painterly canvas rendering: sunset archipelago, lit instruments, a runway
  island with waterfalls, palms, a tower and chasing edge lights
- Source split into one-job files: flight model, island runway, traffic,
  weather, missions, feats, audio, input, sky/plane/island painters, HUD

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes `dossier.json` via
`vendor/makefun-game.ts`. Staged screenshot scenes live at
`game/index.html?shot=cover|storm|night|menu`.

MIT licensed. Original art, names and code.
