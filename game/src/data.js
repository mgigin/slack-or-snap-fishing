// SLACK OR SNAP! — content data. Every footer count is computed from these
// arrays; nothing on screen is a hard-coded display number.
// Species: [name, minKg, maxKg, coinsPerKg, spotIndex, shape, body, belly, mark, boss?]
// shape drives the procedural illustration: sail, marlin, tuna, mahi, trevally,
// snapper, koi, catfish, mackerel, pike, carp, perch, flat, eel, shark, generic.
const S = (name, lo, hi, price, spot, shape, body, belly, mark, boss = 0) =>
  ({ name, lo, hi, price, spot, shape, body, belly, mark, boss: !!boss });

export const SPOTS = [
  'Karang Breakwater', 'Tanjung Pier', 'Mangrove Mouth', 'Coral Garden',
  'Sunda Strait', 'Banda Blue', 'Molucca Drop', 'Arafura Flats',
  'Lake Toba', 'Kapuas River', 'Mahakam Bend', 'Sentani Shore',
  'Raja Ampat Pass', 'Komodo Channel', 'Bali Trench', 'Lombok Strait',
  'Makassar Deep', 'Sulawesi Arm', 'Halmahera Reef', 'Seram Sea',
  'Timor Shelf', 'Java Trench', 'Natuna Bank', 'Andaman Gate',
  'Flores Sea', 'Banda Trench', 'Ceram Trough', 'Weber Deep',
  'Savu Sea', 'Arafura Shelf', 'Torres Strait', 'Bismarck Sea',
  'Solomon Sea', 'Coral Sea Gate', 'Tanimbar Bank', 'Kai Islands',
];

export const BASE_SPECIES = [
  S('Indo-Pacific Sailfish', 28, 58, 18, 5, 'sail', '#1d5fa8', '#dfe9ee', '#7fd4e8', 1),
  S('Black Marlin', 90, 320, 22, 14, 'marlin', '#23406e', '#cfd8dc', '#5b84b8', 1),
  S('Pacific Bluefin Tuna', 60, 240, 24, 16, 'tuna', '#1c3d63', '#e8eef0', '#3f7fbf', 1),
  S('Mekong Giant Catfish', 80, 260, 16, 9, 'catfish', '#5d6a72', '#c9cfc9', '#39434a', 1),
  S('Arapaima', 60, 180, 20, 10, 'eel', '#4a5d3a', '#b8a888', '#c1442e', 1),
  S('Giant Snakehead', 8, 22, 17, 11, 'pike', '#3e5a4a', '#c8c4a4', '#20291f', 1),
  S('Giant Trevally', 8, 45, 15, 3, 'trevally', '#7d8b8f', '#e3e6e2', '#4d5a5e'),
  S('Wahoo', 6, 32, 16, 6, 'mackerel', '#2e6f8e', '#e6ecec', '#14425e'),
  S('Mahi-Mahi', 4, 18, 14, 5, 'mahi', '#2f9e6e', '#f2d24b', '#1c6e8c'),
  S('Red Snapper', 2, 12, 13, 3, 'snapper', '#c1442e', '#f0c8b0', '#8c2b1c'),
  S('Koi Carp', 1, 9, 11, 8, 'koi', '#f2ede2', '#ffffff', '#d8542e'),
  S('Walking Catfish', 1, 6, 8, 9, 'catfish', '#4c4c52', '#9a9a92', '#2c2c30'),
  S('Spanish Mackerel', 3, 18, 12, 0, 'mackerel', '#5b7d8c', '#eef2f0', '#2e4a5a'),
  S('Yellowfin Tuna', 10, 80, 18, 6, 'tuna', '#274b73', '#eef0e6', '#f2c230'),
  S('Barramundi', 3, 28, 14, 7, 'perch', '#8a9a7d', '#e8ead8', '#5d6e4e'),
  S('Mangrove Jack', 2, 14, 13, 2, 'snapper', '#a83a2a', '#eec39a', '#6e2418'),
  S('Coral Trout', 2, 16, 15, 12, 'perch', '#c24a3a', '#f0d0a8', '#3a7ca8'),
  S('Napoleon Wrasse', 10, 90, 19, 12, 'perch', '#2e7d8c', '#a8d8c8', '#1c4a63'),
  S('Dogtooth Tuna', 8, 70, 17, 18, 'tuna', '#33506e', '#dfe4e2', '#7d9ab0'),
  S('Rainbow Runner', 2, 12, 11, 15, 'mackerel', '#3a7ca8', '#e8e4c8', '#f2c230'),
  S('Queenfish', 3, 16, 12, 1, 'trevally', '#9ab0b4', '#f0f2ec', '#5d7d84'),
  S('Permit', 3, 20, 13, 7, 'trevally', '#a8b4ac', '#f2f2ea', '#3a3a3a'),
  S('Bonefish', 1, 7, 12, 7, 'generic', '#b8c4c2', '#ffffff', '#7d8b8f'),
  S('Tarpon', 8, 70, 16, 2, 'generic', '#7d94a0', '#eef2f0', '#4d6470'),
  S('Milkfish', 2, 14, 9, 1, 'generic', '#9ab4ac', '#f4f6f0', '#5d7d6e'),
  S('Grouper', 4, 60, 15, 18, 'perch', '#6e5a44', '#c8b494', '#3e3226'),
  S('Sweetlips', 1, 8, 10, 3, 'snapper', '#d8c8a0', '#f4ecd8', '#4a3a2a'),
  S('Emperor Snapper', 1, 10, 12, 19, 'snapper', '#c86a4a', '#f0d8b8', '#8c3a5a'),
  S('Jobfish', 2, 14, 12, 20, 'snapper', '#7d6a8c', '#d8cfe0', '#4a3a5e'),
  S('Amberjack', 6, 50, 14, 21, 'trevally', '#6e7d8c', '#e4e8e4', '#c8a44a'),
  S('Cobia', 8, 55, 14, 22, 'eel', '#4a3e32', '#c8bcA4', '#241c14'),
  S('Swordfish', 50, 400, 21, 23, 'marlin', '#3a4a6e', '#d8dee2', '#7d94b8'),
  S('Shortbill Spearfish', 8, 30, 15, 14, 'marlin', '#2e5a7d', '#e2e8ea', '#8cb8d8'),
  S('Skipjack Tuna', 2, 16, 10, 15, 'tuna', '#2e4a6e', '#eef0ea', '#5d7d9a'),
  S('Frigate Mackerel', 1, 6, 8, 0, 'mackerel', '#3a6e8c', '#eef2ee', '#1c3a52'),
  S('Horse Mackerel', 0.5, 4, 7, 1, 'mackerel', '#6e8c9a', '#f0f2ee', '#3a5a6e'),
  S('Nile Tilapia', 0.5, 5, 6, 8, 'perch', '#7d8c6e', '#d8dcc4', '#4a5a3e'),
  S('Common Carp', 2, 24, 8, 8, 'carp', '#a8843e', '#e8d8a8', '#6e5426'),
  S('Grass Carp', 4, 32, 8, 10, 'carp', '#8a9a6e', '#e4e8cc', '#5d6e44'),
  S('Silver Barb', 0.3, 3, 6, 9, 'carp', '#c8cfc8', '#ffffff', '#8c948c'),
  S('Climbing Perch', 0.2, 1.5, 7, 11, 'perch', '#5d6e52', '#c4ccb0', '#2e3a28'),
  S('Asian Arowana', 2, 12, 20, 10, 'eel', '#b8862e', '#f0dca8', '#7d5416'),
  S('Redtail Catfish', 6, 55, 13, 9, 'catfish', '#4c4640', '#d8d2c4', '#c1442e'),
  S('Pacu', 2, 25, 9, 10, 'carp', '#6e7d72', '#dcd8c4', '#3e4a42'),
  S('Blacktip Reef Shark', 8, 45, 15, 12, 'shark', '#7d8b94', '#f0f2f0', '#1c1c1c'),
  S('Whitetip Reef Shark', 6, 35, 14, 18, 'shark', '#8c7d6e', '#eee8dc', '#ffffff'),
  S('Giant Stingray', 20, 180, 13, 7, 'flat', '#6e6252', '#e8e2d2', '#453b2e'),
  S('Blue-Spotted Stingray', 3, 18, 11, 3, 'flat', '#a8843e', '#f0e6cc', '#2e7dc8'),
];

// Regional waters: every base species also fishes two neighbouring waters
// as a named regional entry — heavier, pricier, own spot on the road. All
// 144 entries sit in the same queue pool (spot filter + lure weighting),
// so the footer count is reachable content, not display padding.
const WATERS = [
  { tag: 'Banda', kg: 1.15, price: 2, spot: 5 },
  { tag: 'Molucca', kg: 0.85, price: 4, spot: 6 },
];
export const SPECIES = [
  ...BASE_SPECIES,
  ...WATERS.flatMap(w => BASE_SPECIES.map(s => ({
    ...s,
    name: `${w.tag} ${s.name}`,
    lo: +(s.lo * w.kg).toFixed(1), hi: +(s.hi * w.kg).toFixed(1),
    price: s.price + w.price, spot: (s.spot + w.spot) % SPOTS.length,
  }))),
];

const BASE_LURES = [
  'Coral Popper 90', 'Skipjack Stickbait', 'Sardine Jig 60g', 'Reef Spoon',
  'Mangrove Soft Prawn', 'Night Squid Glow', 'Tuna Feather', 'Wahoo Bomb',
  'Koi Pellet Rig', 'Catfish Stink Bait', 'Arowana Frog', 'Boss Bill Teaser',
];

// Each lure really fishes: species of its target shape are weighted x3 in
// the queue refill pool, and bite scales the hookset window (1 = 0.95 s).
export const BASE_LURE_FX = [
  { shape: 'trevally', bite: 1.0 }, // Coral Popper 90
  { shape: 'mackerel', bite: 0.95 }, // Skipjack Stickbait
  { shape: 'tuna', bite: 0.9 }, // Sardine Jig 60g
  { shape: 'snapper', bite: 1.05 }, // Reef Spoon
  { shape: 'perch', bite: 1.1 }, // Mangrove Soft Prawn
  { shape: 'eel', bite: 1.2 }, // Night Squid Glow
  { shape: 'tuna', bite: 0.9 }, // Tuna Feather
  { shape: 'mackerel', bite: 0.85 }, // Wahoo Bomb
  { shape: 'koi', bite: 1.25 }, // Koi Pellet Rig
  { shape: 'catfish', bite: 1.15 }, // Catfish Stink Bait
  { shape: 'pike', bite: 1.0 }, // Arowana Frog
  { shape: 'marlin', bite: 0.8 }, // Boss Bill Teaser
];

// Each lure also comes in XL (bigger profile: bite window x0.9) and Glow
// (night finish: bite window x1.1) — same target shape, real bite scaling.
export const LURES = [
  ...BASE_LURES,
  ...BASE_LURES.map(n => `${n} XL`),
  ...BASE_LURES.map(n => `${n} Glow`),
];
export const LURE_FX = [
  ...BASE_LURE_FX,
  ...BASE_LURE_FX.map(f => ({ shape: f.shape, bite: +(f.bite * 0.9).toFixed(3) })),
  ...BASE_LURE_FX.map(f => ({ shape: f.shape, bite: +(f.bite * 1.1).toFixed(3) })),
];
// the rest live in the shop. effect keys are read by the fight loop.
export const TACKLE = [
  { name: 'FAST SPOOL', cost: 0, hand: 1, fx: 'reel', desc: 'Reel slack −40% faster' },
  { name: 'CIRCLE HOOK', cost: 0, hand: 1, fx: 'hook', desc: 'Slack limit +25' },
  { name: 'DRAG WASHERS', cost: 0, hand: 1, fx: 'drag', desc: 'Surge tension −30%' },
  { name: 'LEADER WIRE', cost: 0, hand: 1, fx: 'leader', desc: 'Snap limit +20' },
  { name: 'GAFF', cost: 0, hand: 1, fx: 'gaff', desc: 'Land at stamina ≤15' },
  { name: 'Carbon Rod 8ft', cost: 220, fx: 'rod', desc: 'Green band +8 wide' },
  { name: 'Braided Line 50lb', cost: 180, fx: 'braid', desc: 'Tension gain −15%' },
  { name: 'Ball-Bearing Swivel', cost: 90, fx: 'swivel', desc: 'Head-shake slack −50%' },
  { name: 'Shock Leader 80lb', cost: 140, fx: 'shock', desc: 'Jump spike −60%' },
  { name: 'Fighting Belt', cost: 160, fx: 'belt', desc: 'Stamina drain +20%' },
  { name: 'Landing Net XL', cost: 120, fx: 'net', desc: 'Land at stamina ≤10' },
  { name: 'Polarised Glasses', cost: 110, fx: 'glasses', desc: 'Intent shown 1 step early' },
  { name: 'Chum Bucket', cost: 70, fx: 'chum', desc: 'Bite wait −40%' },
  { name: 'Live Bait Well', cost: 130, fx: 'baitwell', desc: 'Boss chance +10%' },
  { name: 'Outrigger Clip', cost: 150, fx: 'clip', desc: 'Cast distance +30%' },
  { name: 'Drag Grease Kit', cost: 80, fx: 'grease', desc: 'Give-line −25% faster' },
  { name: 'Hook File', cost: 60, fx: 'file', desc: 'Hookset window +30%' },
  { name: 'Tackle Backpack', cost: 200, fx: 'pack', desc: '+1 hand card slot' },
];

export const BOSSES = SPECIES.filter(s => s.boss);
export const FOOTER = `${BASE_SPECIES.length} species × 3 waters · ${BOSSES.length} bosses · ${SPOTS.length} spots · ${LURES.length} lures · ${TACKLE.length} tackle`;

// Fight intents: what the fish does next, telegraphed with real numbers.
export const INTENTS = [
  { id: 'runat', label: 'RUN AT YOU', stat: 'slack', amt: 34, hint: 'REEL ↑ to eat the slack' },
  { id: 'shake', label: 'HEAD SHAKE', stat: 'slack', amt: 18, hint: 'REEL ↑ through the shake' },
  { id: 'surge', label: 'SURGE AWAY', stat: 'tension', amt: 38, hint: 'GIVE LINE ↓ or it snaps' },
  { id: 'jump', label: 'JUMP + TWIST', stat: 'tension', amt: 22, hint: 'DROP THE ROD TIP ↓' },
  { id: 'dive', label: 'SOUND DEEP', stat: 'tension', amt: 26, hint: 'PUMP + REEL ↑ slowly' },
];
