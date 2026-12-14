// SLACK OR SNAP! — every fish runs AT you. Slack piles up: reel it out or
// the hook falls free. Overtighten against a surge and the line snaps.
// One economy path: land the fish, bank floor(kg x price x tight-line tier).
import { SPECIES, BASE_SPECIES, SPOTS, LURES, LURE_FX, TACKLE, BOSSES, FOOTER, INTENTS } from './data.js';
import { drawFish, drawPopper } from './fish.js';

const cv = document.getElementById('game');
const c = cv.getContext('2d');
const W = 1280, H = 800;
const q = new URLSearchParams(location.search);
const SHOT = q.get('shot') || '';
let seed = +(q.get('seed') || 7);
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => n.toLocaleString('en-US');

// ---- day state: receipts are the single source for banked coins ----
const GOAL = 2000;
const bankOf = (kg, price, mult) => Math.floor(kg * price * mult);
let receipts = [
  { name: 'Wahoo', kg: 14.6, price: 16, mult: 1.5 },
  { name: 'Mahi-Mahi', kg: 10.0, price: 14, mult: 1.5 },
  { name: 'Giant Trevally', kg: 11.4, price: 15, mult: 1.8 },
].map(r => ({ ...r, bank: bankOf(r.kg, r.price, r.mult) }));
let earned = receipts.reduce((s, r) => s + r.bank, 0); // 350+210+307 = 867
let wallet = earned;
// Fish log: one entry per landed species (count + best kg). Completing all
// 48 base species pays +25% bank on every later landing (see landFish).
let catchLog = receipts.map(r => ({ name: r.name, count: 1, best: r.kg }));
const logBonus = () => catchLog.length >= BASE_SPECIES.length ? 1.25 : 1;
const sail = SPECIES[0];

const G = {
  phase: 'fight', t: 0, spot: 5, lure: 0, overlay: '',
  fish: sail, kg: 41.2, tension: 52, slack: 68, stamina: 38,
  intent: INTENTS[0], nextIntent: INTENTS[1], thirdIntent: INTENTS[2], intentT: 1.4,
  tightTime: 26, fightTime: 34, msg: '', msgT: 0,
  castT: 0, biteT: 0, bobber: { x: 830, y: 512 },
  queue: [SPECIES[7], SPECIES[1], SPECIES[8]], // NEXT Wahoo, THEN boss Black Marlin, AFTER Mahi-Mahi
  handOn: [1, 1, 1, 1, 1], owned: new Set(TACKLE.filter(t => t.hand).map(t => t.fx)),
  packOff: new Set(), // Tackle Backpack: one owned shop item rides as a 6th hand card
  rival: 612, rivalT: 9, // rival boat banks a fish every ~9 s of fight time
  keys: {}, buttons: [],
};
if (SHOT === 'cast') { G.phase = 'bite'; G.biteT = 0.72; G.bobber = { x: 660, y: 516 }; }
if (SHOT === 'shop') { G.overlay = 'shop'; }
if (SHOT === 'won') {
  G.phase = 'won';
  receipts = [...receipts, { name: sail.name, kg: 41.2, price: 18, mult: 1.8, bank: bankOf(41.2, 18, 1.8) }];
  earned = receipts.reduce((s, r) => s + r.bank, 0); wallet = earned;
  G.tension = 0; G.slack = 12; G.stamina = 0;
}
const fxOn = fx => { const i = TACKLE.findIndex(t => t.fx === fx); return i < 5 ? !!G.handOn[i] : G.owned.has(fx) && !G.packOff.has(fx); };
// Carbon Rod 8ft widens the green tension band by 8 (35-75 -> 31-79).
const greenBand = () => fxOn('rod') ? [31, 79] : [35, 75];
const slackLimit = () => 100 + (fxOn('hook') ? 25 : 0);
const snapLimit = () => 100 + (fxOn('leader') ? 20 : 0);
const tier = () => { const r = G.fightTime ? G.tightTime / G.fightTime : 0; return r >= 0.65 ? { m: 1.8, label: 'TIGHT-LINE' } : r >= 0.4 ? { m: 1.5, label: 'STEADY' } : { m: 1.0, label: 'LOOSE' }; };
const planBank = () => Math.floor(bankOf(G.kg, G.fish.price, tier().m) * logBonus());

// ---- drawing helpers ----
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(x, y, w, h, fill = 'rgba(10,38,56,.88)', stroke = 'rgba(140,220,235,.5)') {
  rr(x, y, w, h, 12); c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 2; c.stroke();
}
function txt(s, x, y, size, col = '#fff', align = 'left', weight = 800, font = 'Arial') {
  c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = col; c.fillText(s, x, y);
}
function txtO(s, x, y, size, col, align = 'center') {
  c.font = `900 ${size}px "Arial Black", Arial`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = size / 6; c.strokeStyle = 'rgba(8,34,52,.9)'; c.lineJoin = 'round';
  c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
}
function chip(s, x, y, bg, col = '#fff', size = 15) {
  c.font = `800 ${size}px Arial`;
  const w = c.measureText(s).width + 22;
  rr(x, y - size * 0.85, w, size * 1.7, size * 0.85); c.fillStyle = bg; c.fill();
  txt(s, x + w / 2, y + 1, size, col, 'center');
  return w;
}
function bar(x, y, w, h, frac, col, bg = 'rgba(255,255,255,.16)') {
  rr(x, y, w, h, h / 2); c.fillStyle = bg; c.fill();
  if (frac > 0) { rr(x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2); c.fillStyle = col; c.fill(); }
}

// ---- scene ----
function scene(t) {
  const sky = c.createLinearGradient(0, 94, 0, 470);
  sky.addColorStop(0, '#146b7d'); sky.addColorStop(0.45, '#2e9db0');
  sky.addColorStop(0.78, '#f2b25c'); sky.addColorStop(1, '#f78d4b');
  c.fillStyle = sky; c.fillRect(0, 94, W, 376);
  // painted brush bands across the sky
  for (let i = 0; i < 9; i++) {
    const y = 112 + i * 40, warm = i / 8;
    c.fillStyle = `rgba(${255},${190 + warm * 40},${120},${0.05 + warm * 0.1})`;
    c.beginPath();
    c.moveTo(0, y);
    for (let x = 0; x <= W; x += 160) c.quadraticCurveTo(x + 80, y - 9 + ((i * 31 + x) % 13), x + 160, y + 2);
    c.lineTo(W, y + 15); c.lineTo(0, y + 15); c.closePath(); c.fill();
  }
  // sun + glow low over the water
  const sun = c.createRadialGradient(520, 438, 8, 520, 438, 190);
  sun.addColorStop(0, 'rgba(255,240,200,.95)'); sun.addColorStop(0.25, 'rgba(255,205,120,.55)'); sun.addColorStop(1, 'rgba(255,180,90,0)');
  c.fillStyle = sun; c.fillRect(300, 220, 460, 260);
  c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(520, 438, 42, 0, 7); c.fill();
  // clouds: shaded belly, warm lit top — painted, not flat ovals
  [[180, 150, 1], [700, 128, 0.8], [1080, 168, 1.15], [420, 196, 0.62]].forEach(([x, y, s]) => {
    c.fillStyle = 'rgba(90,120,150,.45)';
    c.beginPath();
    c.ellipse(x, y + 9 * s, 74 * s, 19 * s, 0, 0, 7); c.ellipse(x - 44 * s, y + 15 * s, 46 * s, 14 * s, 0, 0, 7);
    c.ellipse(x + 48 * s, y + 16 * s, 52 * s, 15 * s, 0, 0, 7); c.fill();
    const cg = c.createLinearGradient(0, y - 24 * s, 0, y + 22 * s);
    cg.addColorStop(0, 'rgba(255,248,232,.96)'); cg.addColorStop(0.6, 'rgba(255,226,190,.9)'); cg.addColorStop(1, 'rgba(246,190,150,.85)');
    c.fillStyle = cg;
    c.beginPath();
    c.ellipse(x, y, 74 * s, 20 * s, 0, 0, 7); c.ellipse(x - 44 * s, y + 7 * s, 46 * s, 15 * s, 0, 0, 7);
    c.ellipse(x + 48 * s, y + 8 * s, 52 * s, 16 * s, 0, 0, 7);
    c.ellipse(x - 8 * s, y - 13 * s, 40 * s, 16 * s, 0, 0, 7); c.fill();
  });
  c.strokeStyle = 'rgba(20,50,66,.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
  [[300, 168], [356, 146], [950, 140]].forEach(([x, y], i) => {
    const f = Math.sin(t * 3 + i * 2) * 3;
    c.beginPath(); c.moveTo(x - 13, y + f); c.quadraticCurveTo(x - 4, y - 7, x, y);
    c.quadraticCurveTo(x + 4, y - 7, x + 13, y + f); c.stroke();
  });
  // islands + palms + distant sailboat
  c.fillStyle = '#175263';
  c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(120, 408, 300, 452); c.quadraticCurveTo(420, 478, 560, 470); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(940, 470); c.quadraticCurveTo(1080, 420, 1280, 458); c.lineTo(1280, 470); c.closePath(); c.fill();
  c.strokeStyle = '#0f3d4c'; c.lineWidth = 5;
  [[150, 436], [1120, 442]].forEach(([x, y]) => {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 34, x + 16, y - 52); c.stroke();
    c.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.42;
      c.beginPath(); c.moveTo(x + 16, y - 52);
      c.quadraticCurveTo(x + 16 + Math.cos(a) * 26, y - 52 + Math.sin(a) * 20 - 8, x + 16 + Math.cos(a) * 44, y - 52 + Math.sin(a) * 30 + 8); c.stroke();
    }
    c.lineWidth = 5;
  });
  c.fillStyle = '#f4ead2';
  c.beginPath(); c.moveTo(1018, 452); c.lineTo(1018, 408); c.lineTo(1046, 452); c.closePath(); c.fill();
  c.fillStyle = '#8c4a2e'; c.fillRect(1004, 452, 56, 7);
  // sea
  const sea = c.createLinearGradient(0, 470, 0, 648);
  sea.addColorStop(0, '#1b8296'); sea.addColorStop(0.4, '#116a80'); sea.addColorStop(1, '#0a4a63');
  c.fillStyle = sea; c.fillRect(0, 470, W, 178);
  c.fillStyle = 'rgba(255,205,120,.5)'; // sun glitter path
  for (let i = 0; i < 26; i++) {
    const y = 478 + i * 6.4, w = 26 + i * 4.6, off = Math.sin(t * 2.2 + i * 1.7) * 14;
    c.fillRect(520 - w / 2 + off, y, w * (0.5 + ((i * 37) % 50) / 100), 2.6);
  }
  c.strokeStyle = 'rgba(190,240,245,.55)'; c.lineWidth = 2.4;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) {
    const x = ((i * 173 + r * 61 + t * (14 + r * 5)) % 1400) - 60, y = 492 + r * 32;
    c.beginPath(); c.arc(x, y, 17 + r * 3, Math.PI * 1.12, Math.PI * 1.72); c.stroke();
  }
  // painted depth patches + foam speckle on the sea
  c.fillStyle = 'rgba(6,52,74,.35)';
  [[240, 540, 210, 26], [900, 596, 300, 32], [560, 622, 240, 24]].forEach(([x, y, w, h]) => {
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill();
  });
  c.fillStyle = 'rgba(230,250,252,.5)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + Math.sin(t * 1.6 + i) * 9) % W, y = 482 + ((i * 67) % 158);
    c.fillRect(x, y, 5 + (i % 4) * 3, 1.8);
  }
}

function pierAndAngler(t, bend) {
  // wooden pier deck + posts + rope
  c.fillStyle = '#7a5230'; c.fillRect(0, 562, 372, 16);
  c.fillStyle = '#96683c';
  for (let x = 4; x < 368; x += 46) c.fillRect(x, 562, 40, 6);
  c.fillStyle = '#5d3d22';
  [26, 150, 286, 352].forEach(x => c.fillRect(x, 578, 17, 70));
  c.strokeStyle = 'rgba(240,230,205,.85)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(34, 540); c.quadraticCurveTo(160, 562, 300, 538); c.stroke();
  [30, 296].forEach(x => { c.fillStyle = '#6e4a2a'; c.fillRect(x, 518, 11, 46); });
  // tackle box + bucket with a landed tail
  c.fillStyle = '#c1442e'; rr(58, 522, 74, 40, 6); c.fill();
  c.fillStyle = '#8c2b1c'; c.fillRect(58, 536, 74, 6);
  c.strokeStyle = '#5d1c10'; c.lineWidth = 4;
  c.beginPath(); c.arc(95, 522, 20, Math.PI, 0); c.stroke();
  c.fillStyle = '#2e7d8c'; c.beginPath();
  c.moveTo(150, 526); c.lineTo(196, 526); c.lineTo(189, 562); c.lineTo(157, 562); c.closePath(); c.fill();
  c.fillStyle = '#9ab0b4';
  c.beginPath(); c.moveTo(172, 528); c.quadraticCurveTo(160, 500, 146, 492);
  c.quadraticCurveTo(166, 496, 176, 510); c.quadraticCurveTo(190, 498, 202, 494);
  c.quadraticCurveTo(188, 512, 182, 528); c.closePath(); c.fill();
  // angler: legs, shorts, coral shirt, vest, hat, arms to the grip
  const lean = bend * 7;
  c.lineCap = 'round';
  c.strokeStyle = '#8a5a3a'; c.lineWidth = 15;
  c.beginPath(); c.moveTo(238, 512); c.lineTo(228, 556); c.stroke();
  c.beginPath(); c.moveTo(262, 512); c.lineTo(276, 556); c.stroke();
  c.fillStyle = '#17324a'; c.fillRect(210, 552, 34, 11); c.fillRect(260, 552, 36, 11); // shoes
  c.fillStyle = '#1d5fa8'; rr(222, 478, 58, 40, 8); c.fill(); // shorts
  c.fillStyle = '#f2762e'; rr(224 + lean * 0.4, 416, 56, 68, 14); c.fill(); // shirt
  c.fillStyle = '#2e7d6e'; rr(224 + lean * 0.4, 416, 22, 68, 10); c.fill(); // vest panel
  c.fillStyle = '#f7d154'; c.fillRect(228 + lean * 0.4, 452, 16, 12); // vest pocket
  c.fillStyle = '#a06a42'; c.beginPath(); c.arc(258 + lean, 398, 21, 0, 7); c.fill(); // head
  c.fillStyle = '#f2c230'; c.beginPath(); c.ellipse(258 + lean, 384, 34, 10, -0.08, 0, 7); c.fill(); // hat brim
  c.beginPath(); c.arc(258 + lean, 382, 20, Math.PI, 0); c.fill();
  c.fillStyle = '#17324a'; c.beginPath(); c.arc(268 + lean, 398, 3, 0, 7); c.fill(); // eye
  c.strokeStyle = '#7d4a26'; c.lineWidth = 3;
  c.beginPath(); c.arc(266 + lean, 408, 7, 0.2, 1.7); c.stroke(); // grin
  // arms: front hand high on grip, rear hand on reel handle
  c.strokeStyle = '#a06a42'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(272 + lean, 436); c.quadraticCurveTo(306, 448, 330, 438); c.stroke();
  c.beginPath(); c.moveTo(268 + lean, 452); c.quadraticCurveTo(298, 478, 318, 492); c.stroke();
  c.fillStyle = '#a06a42';
  c.beginPath(); c.arc(332, 437, 9, 0, 7); c.fill();
  c.beginPath(); c.arc(320, 493, 9, 0, 7); c.fill();
  // bent rod: butt -> grip -> guides -> tip, curve deepens with bend
  const tip = { x: 478 - bend * 26, y: 292 + bend * 44 };
  const rodPts = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const x = (1 - u) * (1 - u) * 296 + 2 * (1 - u) * u * (420 - bend * 30) + u * u * tip.x;
    const y = (1 - u) * (1 - u) * 486 + 2 * (1 - u) * u * (356 + bend * 60) + u * u * tip.y;
    rodPts.push({ x, y });
  }
  c.strokeStyle = '#17324a'; c.lineWidth = 7;
  c.beginPath(); rodPts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
  c.strokeStyle = '#2e8cc4'; c.lineWidth = 3;
  c.beginPath(); rodPts.forEach((p, i) => i ? c.lineTo(p.x, p.y - 2) : c.moveTo(p.x, p.y - 2)); c.stroke();
  c.fillStyle = '#2a2a2a'; rr(296, 474, 52, 15, 7); c.save();
  c.translate(322, 481); c.rotate(-0.62); c.fillRect(-30, -8, 60, 16); c.restore(); // cork grip
  // ring guides
  const guides = [0.34, 0.55, 0.74, 0.9, 1].map(u => rodPts[Math.round(u * 20)]);
  guides.forEach((p, i) => {
    c.strokeStyle = '#d8dee2'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(p.x + 3, p.y + 7, 8 - i, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 3, p.y + 2); c.stroke();
  });
  // spinning reel: foot, spool with line wraps, rotor, handle + knob, drag knob
  const rx = 322, ry = 500;
  c.fillStyle = '#39434e'; c.fillRect(rx - 4, ry - 26, 9, 18);
  c.fillStyle = '#c8d2d8'; rr(rx - 17, ry - 10, 34, 30, 6); c.fill(); // spool
  c.strokeStyle = '#7d94a0'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(rx - 16, ry - 4 + i * 6); c.lineTo(rx + 16, ry - 4 + i * 6); c.stroke(); }
  c.fillStyle = '#17324a'; c.beginPath(); c.arc(rx, ry - 13, 10, 0, 7); c.fill(); // drag knob
  c.fillStyle = '#f2762e'; c.beginPath(); c.arc(rx, ry - 13, 4.5, 0, 7); c.fill();
  c.strokeStyle = '#39434e'; c.lineWidth = 5;
  const ha = t * (G.keys.reel ? 9 : 0.6);
  c.beginPath(); c.moveTo(rx + 8, ry + 16); c.lineTo(rx + 8 + Math.cos(ha) * 24, ry + 16 + Math.sin(ha) * 24); c.stroke();
  c.fillStyle = '#2a2a2a';
  c.beginPath(); c.arc(rx + 8 + Math.cos(ha) * 28, ry + 16 + Math.sin(ha) * 28, 8, 0, 7); c.fill();
  return { tip, guides, spool: { x: rx + 14, y: ry - 6 } };
}

// One unbroken line: spool -> every ring guide -> rod tip -> water -> mouth.
// Slack bows the free section down in a visible catenary; tension pulls it taut.
function drawLine(rod, mouth, slackFrac) {
  c.strokeStyle = 'rgba(245,250,252,.95)'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(rod.spool.x, rod.spool.y);
  rod.guides.forEach(p => c.lineTo(p.x + 3, p.y + 7));
  c.lineTo(rod.tip.x, rod.tip.y);
  const sag = 14 + slackFrac * 130;
  const mx = (rod.tip.x + mouth.x) / 2, my = Math.max(rod.tip.y, mouth.y) + sag;
  c.quadraticCurveTo(mx, my, mouth.x, mouth.y);
  c.stroke();
  if (slackFrac > 0.45) { // loose coils drifting on the surface = slack made visible
    c.strokeStyle = 'rgba(245,250,252,.75)'; c.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(mx - 40 + i * 42, 566 + Math.sin(G.t * 2 + i) * 3, 26 - i * 4, 6, 0, 0, 7);
      c.stroke();
    }
  }
}

function splash(x, y, s, t) {
  // churned foam base
  c.fillStyle = 'rgba(235,250,252,.75)';
  c.beginPath(); c.ellipse(x, y + 4, s * 0.95, s * 0.17, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(240,252,255,.95)';
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI * (0.06 + ((i * 37) % 88) / 100);
    const d = s * (0.35 + ((i * 53) % 75) / 100) * (0.85 + Math.sin(t * 6 + i) * 0.15);
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.78, 2.2 + (i % 5), 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(240,252,255,.8)'; c.lineWidth = 3;
  [0.55, 0.85, 1.2].forEach((k, i) => {
    c.beginPath(); c.ellipse(x, y + 6, s * k, s * k * 0.2, 0, 0, 7); c.stroke();
  });
}

// ---- HUD ----
function topBars() {
  c.fillStyle = '#0e2a3f'; c.fillRect(0, 0, W, 58);
  txtO('SLACK OR SNAP!', 16, 30, 35, '#f7d154', 'left');
  txt('WHEN A FISH RUNS AT YOU, SLACK PILES UP — REEL IT OUT OR THE HOOK FALLS FREE;', 372, 19, 16.5, '#eaf6f8');
  txt(`OVERTIGHTEN AND THE LINE SNAPS.  ${BASE_SPECIES.length} SPECIES × 3 WATERS · ${BOSSES.length} BOSSES · ${SPOTS.length} SPOTS · ${LURES.length} LURES`, 372, 41, 16.5, '#9fd8e8');
  c.fillStyle = '#fff3d6'; c.fillRect(0, 58, W, 36);
  const tr = tier();
  txt(`PLAN  ${G.kg.toFixed(1)} kg × ${G.fish.price}c × ${tr.label} ×${tr.m.toFixed(1)} = BANK +${fmt(planBank())}c`,
    16, 77, 24, '#17324a', 'left', 900, '"Arial Black", Arial');
  txt(`BANKED ${fmt(earned)}c / GOAL ${fmt(GOAL)}c`, 1264, 77, 21, earned >= GOAL ? '#1c7a3e' : '#8c4a1c', 'right', 900);
  bar(1010, 86, 254, 5, earned / GOAL, '#2e9e5b', 'rgba(23,50,74,.18)');
}

function intentPanel() {
  panel(12, 106, 222, 302);
  txt('FISH INTENT', 26, 128, 15, '#9fd8e8');
  chip('NEXT', 26, 152, '#c1442e', '#fff', 14);
  txt(G.intent.label, 92, 152, 21, '#fff', 'left', 900);
  txt(`${G.intent.stat} +${G.intent.amt}`, 26, 182, 26, G.intent.stat === 'slack' ? '#6fd3f2' : '#ff9a6e', 'left', 900, '"Arial Black", Arial');
  txt(G.intent.hint, 26, 208, 14.5, '#ffe9b8');
  c.strokeStyle = 'rgba(140,220,235,.35)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(26, 226); c.lineTo(220, 226); c.stroke();
  chip('THEN', 26, 248, '#5d6e7d', '#fff', 14);
  txt(G.nextIntent.label, 92, 248, 18, '#dfe9ee', 'left', 900);
  txt(`${G.nextIntent.stat} +${G.nextIntent.amt}`, 26, 274, 19, '#b8ccd4', 'left', 900);
  c.beginPath(); c.moveTo(26, 292); c.lineTo(220, 292); c.stroke();
  txt('QUEUE — 3 FISH DEEP', 26, 308, 13, '#9fd8e8');
  txt(`NEXT  ${G.queue[0].name}`, 26, 330, 14.5, '#fff');
  txt(`THEN  ${G.queue[1].name}${G.queue[1].boss ? ' ★' : ''}`, 26, 352, 14.5, '#f7d154');
  txt(`AFTER  ${G.queue[2].name}`, 26, 374, 14.5, '#bfe9f5');
  txt(`${SPOTS[G.spot]} · ${LURES[G.lure]}`, 26, 396, 13, '#9fd8e8');
  // Polarised Glasses: the intent after THEN, shown one step early.
  if (fxOn('glasses')) {
    panel(12, 414, 222, 34);
    txt(`AFTER  ${G.thirdIntent.label} ${G.thirdIntent.stat} +${G.thirdIntent.amt}`, 26, 432, 13.5, '#ffe9b8', 'left', 900);
  }
}

function ledgerPanel() {
  panel(1046, 106, 222, 238);
  txt('DAY LEDGER', 1060, 128, 15, '#9fd8e8');
  receipts.slice(-4).forEach((r, i) => {
    const y = 152 + i * 27;
    txt(r.name.replace('Indo-Pacific ', ''), 1060, y, 14, '#fff');
    txt(`+${fmt(r.bank)}c`, 1254, y, 15, '#8ce8a8', 'right', 900);
  });
  const y = 152 + Math.min(4, receipts.length) * 27;
  c.strokeStyle = 'rgba(140,220,235,.35)';
  c.beginPath(); c.moveTo(1060, y - 12); c.lineTo(1254, y - 12); c.stroke();
  txt(`BANKED ${fmt(earned)}c`, 1060, y + 4, 16, '#f7d154', 'left', 900);
  txt(`WALLET ${fmt(wallet)}c`, 1060, y + 28, 13, '#9fd8e8');
  // rival race: same goal, his boat banks while you fight
  txt(`RIVAL BOAT ${fmt(G.rival)}c`, 1060, y + 56, 14.5, '#ff9a6e', 'left', 900);
  bar(1060, y + 68, 194, 7, G.rival / GOAL, '#ff7a4d', 'rgba(255,255,255,.16)');
}

function meters() {
  panel(330, 588, 620, 54, 'rgba(10,38,56,.9)');
  // tension with green band 35-75
  txt('TENSION', 344, 605, 14, '#ffb08a', 'left', 900);
  const bx = 428, bw = 400;
  bar(bx, 597, bw, 15, 1, 'rgba(255,255,255,.14)');
  const [gLo, gHi] = greenBand();
  c.fillStyle = 'rgba(46,158,91,.85)';
  c.fillRect(bx + bw * gLo / 100, 597, bw * (gHi - gLo) / 100, 15);
  // live TIGHT-LINE marker lights while tension sits in the green band
  if (!SHOT && G.tension >= gLo && G.tension <= gHi && G.slack < 65)
    chip('TIGHT-LINE ×1.8', bx + bw * gLo / 100, 605, '#2e9e5b', '#fff', 11);
  c.fillStyle = '#ff5a3c'; c.fillRect(bx + bw * 0.88, 597, bw * 0.12, 15);
  const tx = bx + bw * clamp(G.tension / snapLimit(), 0, 1);
  c.fillStyle = '#fff'; c.beginPath();
  c.moveTo(tx, 593); c.lineTo(tx - 7, 583); c.lineTo(tx + 7, 583); c.closePath(); c.fill();
  c.fillRect(tx - 2, 595, 4, 19);
  txt(`${Math.round(G.tension)}${G.tension >= 88 ? ' SNAP!' : ''}`, 842, 605, 16, G.tension >= 88 ? '#ff5a3c' : '#fff', 'left', 900);
  // slack
  txt('SLACK', 344, 629, 14, '#6fd3f2', 'left', 900);
  bar(bx, 621, bw, 15, G.slack / slackLimit(), G.slack > 80 ? '#ff5a3c' : '#35b6e8');
  c.fillStyle = '#ff5a3c'; c.fillRect(bx + bw * 0.8, 621, 3, 15);
  txt(`${Math.round(G.slack)}${G.slack > 80 ? ' HOOK FALLS!' : ''}`, 842, 629, 16, G.slack > 80 ? '#ff5a3c' : '#fff', 'left', 900);
  txt('green = stamina drains', 344, 629 + 0, 0.1, 'rgba(0,0,0,0)');
}

const CARD_ICON = {
  reel: (x, y) => { c.strokeStyle = '#17324a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 15, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, 6, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + 10, y + 10); c.lineTo(x + 22, y + 20); c.stroke(); c.fillStyle = '#c1442e'; c.beginPath(); c.arc(x + 24, y + 22, 6, 0, 7); c.fill(); },
  hook: (x, y) => { c.strokeStyle = '#17324a'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y + 8); c.quadraticCurveTo(x, y + 24, x - 16, y + 18); c.quadraticCurveTo(x - 24, y + 12, x - 20, y - 2); c.stroke(); c.beginPath(); c.moveTo(x - 20, y - 2); c.lineTo(x - 12, y + 3); c.stroke(); },
  drag: (x, y) => { [16, 11, 6].forEach((r, i) => { c.fillStyle = ['#8c9aa4', '#c8d2d8', '#f2762e'][i]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); },
  leader: (x, y) => { c.strokeStyle = '#5d6e7d'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 24, y + 16); c.bezierCurveTo(x - 8, y - 18, x + 10, y + 18, x + 24, y - 14); c.stroke(); c.fillStyle = '#17324a'; c.beginPath(); c.arc(x - 24, y + 16, 5, 0, 7); c.arc(x + 24, y - 14, 5, 0, 7); c.fill(); },
  gaff: (x, y) => { c.strokeStyle = '#7a5230'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 20, y + 22); c.lineTo(x + 12, y - 12); c.stroke(); c.strokeStyle = '#39434e'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x + 12, y - 12); c.quadraticCurveTo(x + 26, y - 22, x + 20, y - 4); c.stroke(); },
};
function handAndButtons() {
  TACKLE.slice(0, 5).forEach((t, i) => {
    const x = 12 + i * 188, y = 650, on = G.handOn[i];
    rr(x, y, 176, 104, 12);
    c.fillStyle = on ? '#fff3d6' : 'rgba(220,228,232,.75)'; c.fill();
    c.strokeStyle = on ? '#f2762e' : '#8c9aa4'; c.lineWidth = on ? 3.4 : 2; c.stroke();
    CARD_ICON[t.fx](x + 34, y + 36);
    txt(`${i + 1}`, x + 158, y + 20, 15, '#8c4a1c', 'center', 900);
    txt(t.name, x + 88, y + 68, 16.5, '#17324a', 'center', 900);
    txt(t.desc, x + 88, y + 88, 13, '#4a5a66', 'center', 700);
    if (on) chip('ON', x + 128, y + 20, '#2e9e5b', '#fff', 12);
    G.buttons.push({ x, y, w: 176, h: 104, act: () => { G.handOn[i] ^= 1; } });
  });
  const btn = (x, y, w, h, label, sub, bg, act, hot) => {
    rr(x, y, w, h, 12); c.fillStyle = bg; c.fill();
    c.strokeStyle = hot ? '#fff' : 'rgba(255,255,255,.4)'; c.lineWidth = hot ? 3.4 : 2; c.stroke();
    txt(label, x + w / 2, y + h / 2 - 10, 21, '#fff', 'center', 900, '"Arial Black", Arial');
    txt(sub, x + w / 2, y + h / 2 + 15, 13.5, 'rgba(255,255,255,.9)', 'center', 700);
    G.buttons.push({ x, y, w, h, act, hold: label });
  };
  btn(956, 650, 152, 104, 'REEL ↑', 'hold W / ↑ · eat slack', '#1c7a9e', null, G.keys.reel);
  btn(1116, 650, 152, 104, 'GIVE ↓', 'hold S / ↓ · ease off', '#c1442e', null, G.keys.give);
  // Tackle Backpack +1 hand card slot: the first owned shop item becomes a
  // toggleable 6th hand card (key 6 / click); off means its fx stops reading.
  if (fxOn('pack')) {
    const slot = TACKLE.find(t => !t.hand && t.fx !== 'pack' && G.owned.has(t.fx));
    rr(956, 560, 312, 80, 12);
    c.fillStyle = slot && !G.packOff.has(slot.fx) ? '#fff3d6' : 'rgba(220,228,232,.75)'; c.fill();
    c.strokeStyle = '#f2762e'; c.lineWidth = 2.6; c.stroke();
    txt('6 · BACKPACK SLOT', 972, 584, 14, '#8c4a1c', 'left', 900);
    txt(slot ? `${slot.name} — ${G.packOff.has(slot.fx) ? 'OFF' : 'ON'}` : 'buy tackle to fill this slot',
      972, 612, 16, '#17324a', 'left', 900);
    if (slot) G.buttons.push({ x: 956, y: 560, w: 312, h: 80, act: () => togglePackSlot() });
  }
}
function togglePackSlot() {
  const slot = TACKLE.find(t => !t.hand && t.fx !== 'pack' && G.owned.has(t.fx));
  if (!slot) return;
  G.packOff.has(slot.fx) ? G.packOff.delete(slot.fx) : G.packOff.add(slot.fx);
}

function footer() {
  c.fillStyle = '#0e2a3f'; c.fillRect(0, 762, W, 38);
  txt(FOOTER, 16, 781, 17, '#f7d154', 'left', 900);
  txt('SPACE cast/hookset · ↑ reel · ↓ give line · 1–5 tackle · B shop · M map · Q lure', 1264, 781, 14.5, '#9fd8e8', 'right', 700);
}

// The arena is alive: the QUEUE fish cruise the water under the fight
// (NEXT left, THEN boss deep right), a bait ball boils between them, and
// the rival boat works the far edge — one fight, three systems visible.
function arenaLife(t) {
  const q0 = G.queue[0], q1 = G.queue[1];
  c.save(); c.globalAlpha = 0.82;
  c.translate(392 + Math.sin(t * 0.9) * 14, 512 + Math.sin(t * 1.6) * 4); c.rotate(0.06);
  drawFish(c, q0, 190); c.restore();
  chip(`NEXT · ${q0.name.toUpperCase()}`, 300, 468, 'rgba(10,38,56,.85)', '#bfe9f5', 12.5);
  c.save(); c.globalAlpha = 0.55;
  c.translate(1090 + Math.sin(t * 0.6 + 2) * 10, 588); c.scale(-1, 1); c.rotate(0.04);
  drawFish(c, q1, 250); c.restore();
  chip(`THEN ★ ${q1.name.toUpperCase()}`, 1000, 626, 'rgba(10,38,56,.85)', '#f7d154', 12.5);
  // bait ball: 26 sardines boiling at the surface
  c.fillStyle = 'rgba(220,240,245,.9)';
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + t * 1.8, r = 12 + (i % 5) * 9;
    c.beginPath();
    c.ellipse(566 + Math.cos(a) * r * 1.7, 502 + Math.sin(a) * r * 0.42, 7, 2.6, Math.cos(a) * 0.5, 0, 7);
    c.fill();
  }
  txt('BAIT BALL', 566, 534, 11.5, 'rgba(220,240,245,.85)', 'center', 900);
  // rival boat, far right, rod bent on his own fish
  c.save(); c.translate(1196, 486 + Math.sin(t * 1.3) * 3);
  c.fillStyle = '#8c3a2a'; c.beginPath();
  c.moveTo(-52, 0); c.lineTo(52, 0); c.lineTo(34, 20); c.lineTo(-34, 20); c.closePath(); c.fill();
  c.strokeStyle = '#17324a'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -34); c.stroke(); // rival figure
  c.beginPath(); c.arc(-6, -42, 8, 0, 7); c.fillStyle = '#f2c894'; c.fill();
  c.strokeStyle = '#39434e'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(-6, -28); c.quadraticCurveTo(-52, -66, -96, -58); c.stroke(); // bent rod
  c.strokeStyle = 'rgba(245,250,252,.8)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-96, -58); c.quadraticCurveTo(-110, -16, -104, 26); c.stroke();
  c.restore();
  chip(`RIVAL ${fmt(G.rival)}c`, 1136, 448, 'rgba(90,30,18,.9)', '#ffd9c4', 12.5);
}

// Interlock strip: intent -> meter answer -> tier -> bank, numbered so the
// chain reads at thumbnail size in one glance.
function chainStrip() {
  panel(306, 544, 656, 40, 'rgba(10,38,56,.94)', 'rgba(247,209,84,.8)');
  const tr = tier();
  const steps = [
    [`1 ${G.intent.label} +${G.intent.amt}`, '#6fd3f2'],
    ['2 REEL eats slack', '#ffffff'],
    [`3 ${tr.label} ×${tr.m.toFixed(1)}`, '#8ce8a8'],
    [`4 BANK +${fmt(planBank())}c`, '#f7d154'],
  ];
  let x = 322;
  steps.forEach(([s, col], i) => {
    txt(s, x, 565, 15.5, col, 'left', 900);
    x += c.measureText(s).width + 14;
    if (i < 3) { txt('➜', x - 12, 565, 15, '#f7d154', 'left', 900); x += 16; }
  });
}

// hero fish placement per phase; returns mouth in canvas coords
function heroFish(t) {
  const jump = G.phase === 'fight' && G.intent.id === 'jump' ? Math.sin(clamp(1 - G.intentT / 2.4, 0, 1) * Math.PI) * 46 : 0;
  const runIn = G.phase === 'fight' && G.intent.id === 'runat' ? Math.sin(t * 2.4) * 16 : 0;
  const cx = 884 - runIn, cy = 402 - jump + Math.sin(t * 1.7) * 5, L = 452, ang = -0.3 - jump * 0.002;
  splash(cx - 210, 566, 92, t);
  splash(cx + 196, 560, 54, t + 2);
  c.save(); c.translate(cx, cy); c.rotate(ang);
  const mouth = drawFish(c, G.fish, L);
  c.restore();
  const cos = Math.cos(ang), sin = Math.sin(ang);
  const m = { x: cx + mouth.x * cos - mouth.y * sin, y: cy + mouth.x * sin + mouth.y * cos };
  drawPopper(c, m.x - 6, m.y + 8, 1.05, 0.65);
  // giant numbers on/near the body
  c.save(); c.translate(cx + 26, cy - 6); c.rotate(ang);
  txtO(`${G.kg.toFixed(1)} KG`, 0, 0, 62, '#ffffff');
  c.restore();
  chip(`${G.fish.boss ? '★ BOSS · ' : ''}${G.fish.name.toUpperCase()}`, cx - 336, cy + 126, 'rgba(10,38,56,.9)', '#f7d154', 16);
  rr(cx + 96, cy + 96, 168, 46, 23); c.fillStyle = '#2e9e5b'; c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
  txt(`+${fmt(planBank())}c`, cx + 180, cy + 120, 30, '#fff', 'center', 900, '"Arial Black", Arial');
  // stamina arc chip
  rr(cx + 96, cy + 148, 168, 36, 10); c.fillStyle = 'rgba(10,38,56,.88)'; c.fill();
  txt(`STAMINA ${Math.max(0, Math.round(G.stamina))}`, cx + 180, cy + 160, 13.5, '#ffe9b8', 'center', 900);
  bar(cx + 108, cy + 170, 144, 8, G.stamina / 100, '#f2c230', 'rgba(255,255,255,.18)');
  return m;
}

// ---- overlays: map road + species table / tackle shop / day won ----
function mapOverlay(t) {
  panel(12, 106, 318, 470);
  txt('SPECIES TABLE', 28, 130, 17, '#f7d154', 'left', 900);
  txt(`${SPECIES.length} species entries · ★ = boss`, 28, 152, 13.5, '#9fd8e8');
  const rows = [0, 6, 7, 8, 9, 10, 11, 12, 13, 1, 2, 3].map(i => SPECIES[i]);
  rows.forEach((s, i) => {
    const y = 184 + i * 33;
    c.save(); c.translate(60, y); drawFish(c, s, 58); c.restore();
    txt(`${s.boss ? '★ ' : ''}${s.name}`, 104, y - 7, 14, s.boss ? '#f7d154' : '#fff', 'left', 800);
    txt(`${s.lo}–${s.hi} kg · ${s.price}c/kg · ${SPOTS[s.spot]}`, 104, y + 11, 11.5, '#9fd8e8');
  });
  panel(470, 106, 560, 470);
  txt(`SPOT ROAD — ${SPOTS.length} spots`, 492, 132, 19, '#f7d154', 'left', 900);
  txt('click a spot to travel · bosses haunt the deep nodes', 492, 156, 13.5, '#9fd8e8');
  const node = i => {
    const col = i % 6, row = Math.floor(i / 6);
    return { x: 540 + col * 84 + (row % 2 ? 26 : 0), y: 198 + row * 50 };
  };
  c.strokeStyle = 'rgba(247,209,84,.75)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < SPOTS.length; i++) { const p = node(i); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
  c.stroke();
  SPOTS.forEach((name, i) => {
    const p = node(i), cur = i === G.spot;
    const bossHere = BOSSES.some(b => b.spot === i);
    c.fillStyle = cur ? '#f2762e' : bossHere ? '#7d2e5a' : '#1c7a9e';
    c.beginPath(); c.arc(p.x, p.y, cur ? 17 : 13, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = cur ? 3.4 : 2; c.stroke();
    txt(`${i + 1}`, p.x, p.y + 1, 13, '#fff', 'center', 900);
    if (cur || bossHere) txt(name.replace(/ (River|Bend|Shore|Trench|Deep)$/, ''), p.x, p.y + (cur ? 27 : (i % 2 ? -26 : 27)), 11.5, cur ? '#ffe9b8' : '#e8b8d8', 'center', 800);
    G.buttons.push({ x: p.x - 17, y: p.y - 17, w: 34, h: 34, act: () => { G.spot = i; } });
  });
  txt(`YOU ARE HERE: ${SPOTS[G.spot]} · lure ${LURES[G.lure]} (Q)`, 492, 552, 15, '#fff', 'left', 900);
}

function shopOverlay() {
  // Clean tackle-shop panel per CEO reference: tabs Gear / Spots / Fish log,
  // a readable fish-log card grid, silhouettes for uncaught species, and a
  // big catch card for the next boss. No stacked HUD over the scene.
  c.fillStyle = 'rgba(8,28,42,.45)'; c.fillRect(0, 94, W, 554);
  panel(70, 104, 1140, 478, 'rgba(13,34,52,.96)', 'rgba(140,220,235,.65)');
  // header: coin wallet + tabs
  c.fillStyle = '#f7d154'; c.beginPath(); c.arc(112, 136, 13, 0, 7); c.fill();
  txt('c', 112, 137, 15, '#8c4a1c', 'center', 900);
  txt(`${fmt(wallet)}c`, 134, 136, 21, '#fff', 'left', 900);
  ['Gear', 'Spots', 'Fish log'].forEach((tab, i) => {
    const x = 330 + i * 150, active = tab === 'Fish log';
    rr(x, 116, 136, 40, 10);
    c.fillStyle = active ? '#f2762e' : 'rgba(255,255,255,.12)'; c.fill();
    txt(tab, x + 68, 137, 18, '#fff', 'center', 900);
    G.buttons.push({ x, y: 116, w: 136, h: 40, act: () => { G.overlay = tab === 'Spots' ? 'map' : 'shop'; } });
  });
  txt(`${catchLog.length}/${BASE_SPECIES.length} caught. All ${BASE_SPECIES.length} gives +25% coins.`,
    1188, 136, 16.5, '#ffe9b8', 'right', 800);
  // fish-log grid 4x3: caught cards in colour, the rest silhouettes
  const shown = [7, 8, 6, 0, 1, 2, 3, 4, 5, 9, 10, 11].map(i => BASE_SPECIES[i]);
  shown.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 94 + col * 196, y = 172 + row * 108;
    const entry = catchLog.find(e => e.name === sp.name);
    rr(x, y, 184, 96, 12);
    c.fillStyle = entry ? '#eaf6f8' : 'rgba(255,255,255,.10)'; c.fill();
    c.strokeStyle = sp.boss ? '#f7d154' : 'rgba(140,220,235,.5)'; c.lineWidth = sp.boss ? 3 : 2; c.stroke();
    c.save(); c.translate(x + 92, y + 34);
    if (!entry) c.globalAlpha = 0.28;
    drawFish(c, entry ? sp : { ...sp, body: '#5d7d8c', belly: '#5d7d8c', mark: '#5d7d8c' }, 92);
    c.restore();
    if (entry) {
      txt(sp.name.replace('Indo-Pacific ', ''), x + 92, y + 66, 15, '#17324a', 'center', 900);
      txt(`×${entry.count} · best ${entry.best.toFixed(1)} kg`, x + 92, y + 84, 13.5, '#4a5a66', 'center', 800);
    } else {
      txt('???', x + 92, y + 66, 17, '#b8ccd4', 'center', 900);
      txt(sp.boss ? '★ Legendary' : sp.price >= 15 ? 'Rare' : 'Common', x + 92, y + 84, 13.5,
        sp.boss ? '#f7d154' : '#9fd8e8', 'center', 800);
    }
  });
  // gear strip under the grid: real shop items, click to buy
  txt('GEAR — click to buy, every effect real', 94, 508, 15, '#9fd8e8', 'left', 900);
  TACKLE.filter(t => !t.hand).slice(0, 4).forEach((t, i) => {
    const x = 94 + i * 196, y = 522, owned = G.owned.has(t.fx);
    rr(x, y, 184, 44, 10);
    c.fillStyle = owned ? 'rgba(46,158,91,.35)' : 'rgba(255,255,255,.12)'; c.fill();
    c.strokeStyle = 'rgba(140,220,235,.5)'; c.lineWidth = 2; c.stroke();
    txt(t.name, x + 10, y + 14, 13, '#fff', 'left', 900);
    txt(`${t.desc} · ${owned ? 'OWNED' : t.cost + 'c'}`, x + 10, y + 32, 11.5, '#b8ccd4');
    if (!owned) G.buttons.push({ x, y, w: 184, h: 44, act: () => {
      if (wallet >= t.cost) { wallet -= t.cost; G.owned.add(t.fx); G.msg = `${t.name} bought — ${t.desc}`; }
      else G.msg = `Need ${t.cost}c for ${t.name} (wallet ${wallet}c)`;
      G.msgT = 3;
    } });
  });
  // catch card: the next boss, big and clean
  const boss = G.queue[1];
  panel(906, 172, 282, 394, '#fff3d6', '#f2762e');
  txt('★ NEXT BOSS — CATCH CARD', 1047, 196, 15, '#8c4a1c', 'center', 900);
  c.save(); c.translate(1047, 272); drawFish(c, boss, 176); c.restore();
  txt(boss.name.toUpperCase(), 1047, 340, 24, '#17324a', 'center', 900, '"Arial Black", Arial');
  txt(`${boss.lo}–${boss.hi} kg · ${boss.price}c/kg`, 1047, 370, 17, '#4a5a66', 'center', 800);
  txt(`haunts ${SPOTS[boss.spot]}`, 1047, 396, 15, '#4a5a66', 'center', 700);
  txt('THEN in your queue — land the', 1047, 430, 14.5, '#17324a', 'center', 800);
  txt('sailfish and it strikes next.', 1047, 452, 14.5, '#17324a', 'center', 800);
  rr(946, 486, 202, 52, 12); c.fillStyle = '#1c7a9e'; c.fill();
  txt('Back to fishing', 1047, 513, 18, '#fff', 'center', 900);
  G.buttons.push({ x: 946, y: 486, w: 202, h: 52, act: () => { G.overlay = ''; } });
}

function wonOverlay(t) {
  c.fillStyle = 'rgba(8,28,42,.35)'; c.fillRect(0, 94, W, 554);
  // landed sailfish on the pier deck, popper still in the jaw
  c.save(); c.translate(400, 508); c.rotate(0.06);
  const mouth = drawFish(c, sail, 440);
  c.restore();
  drawPopper(c, 400 + mouth.x - 4, 508 + mouth.y + 10, 1.1, 0.7);
  chip('★ BOSS LANDED · INDO-PACIFIC SAILFISH', 208, 424, 'rgba(10,38,56,.92)', '#f7d154', 17);
  txtO('41.2 KG', 400, 466, 52, '#fff');
  panel(800, 150, 452, 420);
  txt('DAY WON!', 1026, 192, 44, '#f7d154', 'center', 900, '"Arial Black", Arial');
  txt('the slack never beat the reel', 1026, 228, 16, '#9fd8e8', 'center', 700);
  const r = receipts[receipts.length - 1];
  txt(`${r.name}`, 826, 272, 17, '#fff', 'left', 900);
  txt(`${r.kg.toFixed(1)} kg × ${r.price}c = ${(r.kg * r.price).toFixed(1)}c`, 826, 300, 16, '#dfe9ee');
  txt(`× TIGHT-LINE ${r.mult.toFixed(1)} = ${(r.kg * r.price * r.mult).toFixed(2)}c`, 826, 328, 16, '#dfe9ee');
  txt(`BANK +${fmt(r.bank)}c`, 1226, 314, 26, '#8ce8a8', 'right', 900, '"Arial Black", Arial');
  c.strokeStyle = 'rgba(140,220,235,.4)';
  c.beginPath(); c.moveTo(826, 356); c.lineTo(1226, 356); c.stroke();
  receipts.slice(0, -1).forEach((x, i) => {
    txt(x.name, 826, 382 + i * 28, 14.5, '#b8ccd4');
    txt(`+${fmt(x.bank)}c`, 1226, 382 + i * 28, 14.5, '#8ce8a8', 'right', 800);
  });
  txt(`${fmt(earned - r.bank)}c + ${fmt(r.bank)}c = ${fmt(earned)}c`, 826, 480, 20, '#fff', 'left', 900);
  txt(`≥ GOAL ${fmt(GOAL)}c ✓`, 1226, 480, 20, '#f7d154', 'right', 900);
  bar(826, 504, 400, 14, earned / GOAL, '#2e9e5b');
  txt('SPACE — fish the next day', 1026, 544, 15, '#9fd8e8', 'center', 800);
  // coin confetti
  for (let i = 0; i < 40; i++) {
    const x = (i * 167) % 1280, y = 110 + ((i * 89 + t * 60) % 480);
    c.fillStyle = i % 3 ? '#f7d154' : '#f2762e';
    c.beginPath(); c.ellipse(x, y, 7, 7 * Math.abs(Math.sin(t * 4 + i)) + 1.5, 0, 0, 7); c.fill();
  }
}

// ---- simulation ----
function pickFish() {
  // The QUEUE panel is a promise: NEXT is the fish you hook now, THEN is
  // next after it. Refill honours spot (75% local pool), the lure's target
  // shape (x3 weight), and Live Bait Well (+10% the refill is also a boss).
  G.fish = G.queue.shift();
  G.kg = +(G.fish.lo + rnd() * (G.fish.hi - G.fish.lo)).toFixed(1);
  const pool = SPECIES.filter(s => s.spot === G.spot);
  const list = pool.length && rnd() < 0.75 ? pool : SPECIES;
  const shape = LURE_FX[G.lure].shape;
  const weighted = list.flatMap(s => s.shape === shape ? [s, s, s] : [s]);
  const refill = fxOn('baitwell') && rnd() < 0.10
    ? BOSSES[Math.floor(rnd() * BOSSES.length)]
    : weighted[Math.floor(rnd() * weighted.length)];
  G.queue.push(refill);
}
function startFight() {
  G.phase = 'fight'; G.tension = 48; G.slack = 30;
  G.stamina = 55 + G.kg * 0.9; G.tightTime = 0; G.fightTime = 0;
  G.intent = INTENTS[Math.floor(rnd() * 3)]; G.nextIntent = INTENTS[Math.floor(rnd() * INTENTS.length)];
  G.thirdIntent = INTENTS[Math.floor(rnd() * INTENTS.length)];
  G.intentT = 2.4; G.msg = `HOOKED! ${G.fish.name} ${G.kg.toFixed(1)} kg — it runs AT you!`; G.msgT = 3;
}
function landFish() {
  const bank = planBank();
  receipts.push({ name: G.fish.name, kg: G.kg, price: G.fish.price, mult: tier().m, bank });
  const entry = catchLog.find(e => e.name === G.fish.name);
  if (entry) { entry.count++; entry.best = Math.max(entry.best, G.kg); }
  else catchLog.push({ name: G.fish.name, count: 1, best: G.kg });
  earned += bank; wallet += bank;
  G.phase = earned >= GOAL ? 'won' : 'landed';
  G.msg = `LANDED ${G.fish.name} ${G.kg.toFixed(1)} kg — BANK +${fmt(bank)}c`; G.msgT = 4;
}
function loseFish(why) {
  G.phase = 'lost'; G.msg = why; G.msgT = 4;
}
function update(dt) {
  G.t += dt;
  if (G.msgT > 0) G.msgT -= dt;
  if (SHOT) return; // frozen showcase frames; water/fish still breathe via t
  if (G.phase === 'cast') {
    G.castT += dt;
    if (G.castT > 0.9) { G.phase = 'wait'; G.biteT = (1.6 + rnd() * 2.6) * (fxOn('chum') ? 0.6 : 1); }
  } else if (G.phase === 'wait') {
    G.biteT -= dt;
    if (G.biteT <= 0) { G.phase = 'bite'; G.biteT = 0.95 * LURE_FX[G.lure].bite * (fxOn('file') ? 1.3 : 1); pickFish(); }
  } else if (G.phase === 'bite') {
    G.biteT -= dt;
    if (G.biteT <= 0) { G.phase = 'ready'; G.msg = 'Too slow — the fish spat the popper. SPACE to cast again.'; G.msgT = 3; }
  } else if (G.phase === 'fight') {
    G.fightTime += dt; G.intentT -= dt;
    G.rivalT -= dt; // rival races the same 2,000c goal from his boat
    if (G.rivalT <= 0) { G.rival += 90 + Math.floor(rnd() * 160); G.rivalT = 9; }
    const it = G.intent, rate = it.amt / 2.4;
    if (it.id === 'runat') G.slack += rate * dt;
    else if (it.id === 'shake') G.slack += rate * dt * (fxOn('swivel') ? 0.5 : 1); // +18 over 2.4 s, as framed
    else if (it.id === 'surge') G.tension += rate * dt * (fxOn('drag') ? 0.7 : 1);
    else if (it.id === 'jump') G.tension += (G.keys.reel ? rate * 1.6 : rate * 0.5) * dt * (fxOn('shock') ? 0.4 : 1);
    else if (it.id === 'dive') G.tension += rate * dt;
    if (G.keys.reel) { G.slack -= (fxOn('reel') ? 36.4 : 26) * dt; G.tension += 7 * dt; } // FAST SPOOL = +40% exactly
    if (G.keys.give) { G.tension -= (fxOn('grease') ? 38 : 30) * dt; G.slack += 6 * dt; }
    G.tension += (45 - G.tension) * 0.12 * dt * (fxOn('braid') ? 0.85 : 1);
    if (G.tension > 60) G.slack -= 3 * dt;
    G.tension = clamp(G.tension, 0, snapLimit() + 5);
    G.slack = clamp(G.slack, 0, slackLimit() + 5);
    const [gLo, gHi] = greenBand();
    const green = G.tension >= gLo && G.tension <= gHi && G.slack < 65;
    if (green) { G.stamina -= 6.5 * dt * (fxOn('belt') ? 1.2 : 1); G.tightTime += dt; }
    if (G.intentT <= 0) {
      G.intent = G.nextIntent;
      G.nextIntent = G.thirdIntent;
      G.thirdIntent = INTENTS[Math.floor(rnd() * INTENTS.length)];
      G.intentT = 2.4;
    }
    if (G.slack >= slackLimit()) loseFish('SLACK! The hook fell free — reel the run out next time.');
    else if (G.tension >= snapLimit()) loseFish('SNAP! Overtightened against the surge — give line!');
    else if (G.stamina <= (fxOn('gaff') ? 15 : fxOn('net') ? 10 : 0)) landFish();
  }
}

function draw() {
  G.buttons = [];
  scene(G.t);
  const bend = G.phase === 'fight' ? clamp(G.tension / 100, 0.15, 1) : G.phase === 'bite' ? 0.55 : 0.22;
  const rod = pierAndAngler(G.t, bend);
  if (G.phase === 'fight' || G.phase === 'landed') {
    arenaLife(G.t);
    const mouth = heroFish(G.t);
    drawLine(rod, mouth, clamp(G.slack / slackLimit(), 0, 1));
    drawPopper(c, mouth.x - 6, mouth.y + 8, 1.05, 0.65); // popper over line end, in the jaw
  } else if (G.phase === 'won') {
    // line rests slack to the landed fish
    drawLine(rod, { x: 176, y: 512 }, 0.85);
  } else {
    // cast / wait / bite: bobber + popper on the surface
    const bx = G.phase === 'cast' ? 478 + (G.bobber.x - 478) * clamp(G.castT / 0.9, 0, 1) : G.bobber.x;
    const by = G.phase === 'cast' ? 292 - Math.sin(clamp(G.castT / 0.9, 0, 1) * Math.PI) * 130 + (G.bobber.y - 292) * clamp(G.castT / 0.9, 0, 1)
      : G.bobber.y + Math.sin(G.t * 3) * 4 + (G.phase === 'bite' ? 12 : 0);
    drawLine(rod, { x: bx, y: by }, G.phase === 'bite' ? 0.08 : 0.4);
    if (G.phase !== 'ready') {
      splash(bx, by + 8, G.phase === 'bite' ? 66 : 34, G.t);
      c.fillStyle = '#e33f2e'; c.beginPath(); c.arc(bx, by, 13, Math.PI, 0); c.fill();
      c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI); c.fill();
      c.strokeStyle = '#17324a'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(bx, by - 13); c.lineTo(bx, by - 30); c.stroke();
      c.fillStyle = '#f7d154'; c.beginPath(); c.arc(bx, by - 33, 5, 0, 7); c.fill();
      drawPopper(c, bx + 34, by + 6, 0.8, 0.25);
    }
    if (G.phase === 'bite') {
      // STRIKE SCENE: the queue fish lunges out of the water at the popper,
      // mouth open on the hook, splash ring + hookset window counting down.
      const sf = G.queue[0];
      splash(bx + 120, by + 26, 120, G.t);
      c.save(); c.translate(bx + 190, by - 92 + Math.sin(G.t * 7) * 4); c.rotate(0.42);
      const sm = drawFish(c, sf, 330);
      c.restore();
      drawPopper(c, bx + 34, by + 6, 1.15, 0.25);
      chip(`STRIKE! ${sf.name.toUpperCase()} ${sf.lo}–${sf.hi} KG · ${sf.price}c/KG`, bx - 40, by - 196, 'rgba(90,30,18,.92)', '#ffd9c4', 17);
      txtO('BITE!', bx - 130, by - 120, 64, '#f7d154');
      txt('SPACE — HOOKSET!', bx - 130, by - 78, 23, '#fff', 'center', 900);
      bar(bx - 230, by - 58, 200, 12, clamp(G.biteT, 0, 1), '#ff5a3c', 'rgba(10,38,56,.6)');
      txt(`window ${Math.max(0, G.biteT).toFixed(2)}s · ${LURES[G.lure]}`, bx - 130, by - 36, 14.5, '#ffe9b8', 'center', 800);
    }
    if (G.phase === 'ready') txtO('SPACE TO CAST', 830, 430, 40, '#fff');
    if (G.phase === 'wait') txt('watch the bobber…', bx, by - 64, 19, '#fff', 'center', 800);
  }
  topBars();
  if (G.overlay === 'map') mapOverlay(G.t);
  else if (G.phase !== 'won' && G.overlay !== 'shop') { intentPanel(); ledgerPanel(); }
  if (G.overlay === 'shop') shopOverlay();
  if (G.phase === 'won' && !G.overlay) wonOverlay(G.t);
  if (G.phase === 'fight' && !G.overlay) { chainStrip(); meters(); }
  handAndButtons();
  footer();
  if (G.msgT > 0 && G.msg) {
    c.font = '800 19px Arial';
    const w = c.measureText(G.msg).width + 44;
    rr(640 - w / 2, 556, w, 40, 20); c.fillStyle = 'rgba(10,38,56,.92)'; c.fill();
    c.strokeStyle = '#f7d154'; c.lineWidth = 2; c.stroke();
    txt(G.msg, 640, 577, 19, '#ffe9b8', 'center', 800);
  }
}

// ---- input ----
function pressSpace() {
  if (G.overlay) { G.overlay = ''; return; }
  if (G.phase === 'ready' || G.phase === 'lost' || G.phase === 'landed') {
    G.phase = 'cast'; G.castT = 0;
    // Outrigger Clip: cast distance +30% from the rod tip (x=478).
    const dist = (760 + rnd() * 260 - 478) * (fxOn('clip') ? 1.3 : 1);
    G.bobber = { x: Math.min(1240, 478 + dist), y: 500 + rnd() * 60 };
  } else if (G.phase === 'bite') startFight();
  else if (G.phase === 'won') {
    receipts = []; earned = 0; wallet = 0; G.phase = 'ready';
    G.msg = 'New day — bank 2,000c before the light dies.'; G.msgT = 3;
  }
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
  if (k === ' ' && !e.repeat) pressSpace();
  if (k === 'arrowup' || k === 'w') G.keys.reel = true;
  if (k === 'arrowdown' || k === 's') G.keys.give = true;
  if (k >= '1' && k <= '5') G.handOn[+k - 1] ^= 1;
  if (k === '6' && fxOn('pack')) togglePackSlot();
  if (k === 'b') G.overlay = G.overlay === 'shop' ? '' : 'shop';
  if (k === 'm') G.overlay = G.overlay === 'map' ? '' : 'map';
  if (k === 'escape') G.overlay = '';
  if (k === 'q') { G.lure = (G.lure + 1) % LURES.length; G.msg = `Lure: ${LURES[G.lure]}`; G.msgT = 2; }
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') G.keys.reel = false;
  if (k === 'arrowdown' || k === 's') G.keys.give = false;
});
function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
cv.addEventListener('pointerdown', e => {
  const p = canvasPos(e);
  for (const b of G.buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.hold === 'REEL ↑') G.keys.reel = true;
      else if (b.hold === 'GIVE ↓') G.keys.give = true;
      else if (b.act) b.act();
      return;
    }
  }
  pressSpace();
});
addEventListener('pointerup', () => { G.keys.reel = false; G.keys.give = false; });

if (!SHOT) { G.phase = 'ready'; G.msg = 'SPACE to cast — every fish runs AT you. Reel the slack out!'; G.msgT = 5; }
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
