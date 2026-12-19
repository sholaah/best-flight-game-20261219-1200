// data-routes.js — the Nusantara sky archipelago: airlines, captains, routes.
// Counts on the cover are computed from these tables, never typed by hand.

export const AIRLINES = [
  { code: 'NSR', name: 'Nusair', color: '#ff7847', tail: '#c73e1d' },
  { code: 'CKR', name: 'Cakra Air', color: '#ffd166', tail: '#b8860b' },
  { code: 'LAR', name: 'Laras Wings', color: '#4cc9f0', tail: '#1d6fb8' },
  { code: 'BNG', name: 'Bengawan Air', color: '#80ed99', tail: '#1e7a46' },
  { code: 'TRK', name: 'Tarakan Sky', color: '#f72585', tail: '#8e0e4e' },
  { code: 'SMA', name: 'Semeru Air', color: '#e0aaff', tail: '#5a189a' },
  { code: 'KLM', name: 'Kala Laut', color: '#48cae4', tail: '#023e8a' },
  { code: 'RJA', name: 'Raja Ampat Air', color: '#ffb703', tail: '#9a5b00' },
  { code: 'MLK', name: 'Maluku Link', color: '#90e0a8', tail: '#14532d' },
  { code: 'BWI', name: 'Banyuwangi Air', color: '#ff9e7d', tail: '#7f1d1d' },
  { code: 'PLM', name: 'Palembang Sky', color: '#a2d2ff', tail: '#1e3a8a' },
  { code: 'DRW', name: 'Derawan Wings', color: '#ffc8dd', tail: '#831843' },
];

export const CAPTAINS = [
  'Capt. Laras Prameswari', 'Capt. Bimo Aditama', 'Capt. Sinta Wulandari',
  'Capt. Raka Mahesa', 'Capt. Dewi Anggraini', 'Capt. Fajar Nugroho',
  'Capt. Intan Permata', 'Capt. Galang Saputra', 'Capt. Maya Kirana',
  'Capt. Yoga Pratama', 'Capt. Rani Kusuma', 'Capt. Arka Wirawan',
];

export const ISLANDS = [
  { name: 'Pulau Landas', x: 0.50, y: 0.62 }, { name: 'Bromo Skyport', x: 0.18, y: 0.30 },
  { name: 'Ketep Ridge', x: 0.34, y: 0.22 }, { name: 'Banda Neira', x: 0.78, y: 0.28 },
  { name: 'Derawan Reef', x: 0.66, y: 0.44 }, { name: 'Kelimutu', x: 0.86, y: 0.58 },
  { name: 'Toba Caldera', x: 0.12, y: 0.66 }, { name: 'Raja Ampat', x: 0.92, y: 0.36 },
  { name: 'Ijen Crater', x: 0.28, y: 0.82 }, { name: 'Tambora', x: 0.58, y: 0.86 },
  { name: 'Komodo Bay', x: 0.74, y: 0.78 }, { name: 'Bunaken', x: 0.44, y: 0.40 },
];

const LEGS = ['Dawn', 'Noon', 'Dusk', 'Midnight'];

// 12 airlines x 4 legs = 48 honest routes over the archipelago.
export const ROUTES = AIRLINES.flatMap((air, ai) =>
  LEGS.map((leg, li) => {
    const from = ISLANDS[(ai * 3 + li) % ISLANDS.length];
    const to = ISLANDS[(ai * 5 + li * 2 + 4) % ISLANDS.length];
    return {
      id: `${air.code}-${100 + ai * 7 + li * 13}`,
      airline: air, captain: CAPTAINS[(ai + li) % CAPTAINS.length],
      leg, from: from.name, to: to.name,
      passengers: 42 + ((ai * 31 + li * 17) % 160),
      cargoKg: 300 + ((ai * 977 + li * 613) % 4200),
    };
  }));

export const routeCount = () => ROUTES.length;
export const airlineCount = () => AIRLINES.length;
export const randomRoute = (rng) => ROUTES[Math.floor(rng() * ROUTES.length)];
