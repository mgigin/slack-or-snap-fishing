// Procedural species illustration. Each shape is drawn from the species'
// real anatomy cues: sailfish dorsal sail + bill, mahi blunt forehead,
// trevally deep forked body, catfish barbels, mackerel back stripes,
// koi patches, snapper spiny dorsal, tuna finlets, stingray disc + tail.
// Fish local space: head at (-L/2, 0) pointing left, tail at (+L/2, 0).
// Returns the mouth point in local coords so the line can end at the mouth.

function bodyPath(c, L, H, blunt = 0) {
  c.beginPath();
  c.moveTo(-L / 2, 0);
  c.bezierCurveTo(-L * (0.42 - blunt * 0.1), -H * (0.62 + blunt * 0.3), -L * 0.05, -H * 0.58, L * 0.3, -H * 0.3);
  c.bezierCurveTo(L * 0.42, -H * 0.16, L * 0.46, -H * 0.08, L / 2, 0);
  c.bezierCurveTo(L * 0.46, H * 0.08, L * 0.42, H * 0.16, L * 0.3, H * 0.3);
  c.bezierCurveTo(-L * 0.05, H * 0.58, -L * (0.42 - blunt * 0.1), H * (0.62 + blunt * 0.3), -L / 2, 0);
  c.closePath();
}

function tailFork(c, L, H, col, deep = 1) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(L * 0.44, 0);
  c.quadraticCurveTo(L * 0.56, -H * 0.34 * deep, L * 0.68, -H * 0.78 * deep);
  c.quadraticCurveTo(L * 0.6, -H * 0.18, L * 0.58, 0);
  c.quadraticCurveTo(L * 0.6, H * 0.18, L * 0.68, H * 0.78 * deep);
  c.quadraticCurveTo(L * 0.56, H * 0.34 * deep, L * 0.44, 0);
  c.closePath(); c.fill();
}

function fin(c, pts, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2] ?? pts[i], pts[i + 3] ?? pts[i + 1]);
  c.closePath(); c.fill();
}

export function drawFish(c, sp, L, opts = {}) {
  const H = L * (sp.shape === 'trevally' || sp.shape === 'carp' || sp.shape === 'koi' ? 0.42
    : sp.shape === 'mahi' ? 0.4 : sp.shape === 'snapper' || sp.shape === 'perch' ? 0.38
    : sp.shape === 'flat' ? 0.55 : sp.shape === 'eel' ? 0.2 : 0.3);
  const detail = L > 180;
  c.save();
  if (opts.flip) c.scale(-1, 1);

  if (sp.shape === 'flat') { // stingray: disc + whip tail + spots
    c.fillStyle = sp.body;
    c.beginPath();
    c.moveTo(-L / 2, 0);
    c.bezierCurveTo(-L * 0.2, -H, L * 0.25, -H * 0.8, L * 0.42, 0);
    c.bezierCurveTo(L * 0.25, H * 0.8, -L * 0.2, H, -L / 2, 0);
    c.fill();
    c.strokeStyle = sp.mark; c.lineWidth = Math.max(2, L * 0.012);
    c.beginPath(); c.moveTo(L * 0.4, 0);
    c.bezierCurveTo(L * 0.62, H * 0.2, L * 0.78, -H * 0.15, L * 0.95, H * 0.25); c.stroke();
    c.fillStyle = sp.mark;
    for (let i = 0; i < 14; i++) {
      const a = i * 2.399, r = L * 0.08 + (i % 5) * L * 0.055;
      c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * 0.55, L * 0.016, 0, 7); c.fill();
    }
    c.fillStyle = '#14202a';
    c.beginPath(); c.arc(-L * 0.34, -H * 0.18, L * 0.02, 0, 7); c.fill();
    c.restore();
    return { x: -L / 2, y: H * 0.1 };
  }

  // tail behind body
  tailFork(c, L, H, sp.shape === 'catfish' && sp.name.includes('Redtail') ? '#c1442e' : sp.body,
    sp.shape === 'trevally' || sp.shape === 'sail' ? 1.25 : 1);

  // dorsal structures behind/above body
  if (sp.shape === 'sail') {
    // huge erect dorsal sail with rays + spots — the cover hero signature
    const g = c.createLinearGradient(0, -H * 1.7, 0, 0);
    g.addColorStop(0, '#123a7d'); g.addColorStop(0.55, '#1d5fa8'); g.addColorStop(1, '#2e8cc4');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-L * 0.34, -H * 0.34);
    c.bezierCurveTo(-L * 0.3, -H * 1.42, -L * 0.04, -H * 1.62, L * 0.15, -H * 1.36);
    c.bezierCurveTo(L * 0.3, -H * 1.02, L * 0.36, -H * 0.62, L * 0.38, -H * 0.28);
    c.bezierCurveTo(L * 0.1, -H * 0.5, -L * 0.15, -H * 0.5, -L * 0.34, -H * 0.34);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,220,245,.55)'; c.lineWidth = Math.max(1.2, L * 0.005);
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = -L * 0.32 + t * L * 0.66;
      const top = -H * (0.55 + Math.sin(t * Math.PI) * 1.0);
      c.beginPath(); c.moveTo(x, -H * 0.42); c.quadraticCurveTo(x + L * 0.02, top * 0.6, x + L * 0.035, top); c.stroke();
    }
    c.fillStyle = 'rgba(10,30,70,.5)';
    for (let i = 0; i < 26; i++) {
      const x = -L * 0.26 + ((i * 37) % 60) / 100 * L, y = -H * (0.55 + ((i * 53) % 70) / 100);
      c.beginPath(); c.arc(x, y, L * 0.011, 0, 7); c.fill();
    }
    // sunset rim light on the sail's leading edge + membrane glow
    c.strokeStyle = 'rgba(255,196,110,.85)'; c.lineWidth = Math.max(2.4, L * 0.009); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-L * 0.34, -H * 0.34);
    c.bezierCurveTo(-L * 0.3, -H * 1.42, -L * 0.04, -H * 1.62, L * 0.15, -H * 1.36); c.stroke();
    const glow = c.createRadialGradient(-L * 0.05, -H * 1.05, L * 0.04, -L * 0.05, -H * 1.05, L * 0.42);
    glow.addColorStop(0, 'rgba(120,205,255,.34)'); glow.addColorStop(1, 'rgba(120,205,255,0)');
    c.fillStyle = glow; c.fillRect(-L * 0.5, -H * 1.75, L * 0.95, H * 1.5);
  } else if (sp.shape === 'mahi') {
    fin(c, [-L * 0.36, -H * 0.4, -L * 0.1, -H * 0.95, L * 0.34, -H * 0.3, L * 0.1, -H * 0.42, -L * 0.36, -H * 0.4], sp.mark);
  } else if (sp.shape === 'snapper' || sp.shape === 'perch') {
    c.fillStyle = sp.mark;
    c.beginPath(); c.moveTo(-L * 0.3, -H * 0.42);
    for (let i = 0; i <= 9; i++) {
      const x = -L * 0.3 + i * L * 0.07;
      c.lineTo(x + L * 0.03, -H * (0.85 - i * 0.045)); c.lineTo(x + L * 0.06, -H * 0.44);
    }
    c.closePath(); c.fill();
  } else if (sp.shape === 'shark') {
    fin(c, [-L * 0.05, -H * 0.42, L * 0.08, -H * 1.05, L * 0.22, -H * 0.38, L * 0.05, -H * 0.4, -L * 0.05, -H * 0.42], sp.body);
  } else if (sp.shape !== 'eel' && sp.shape !== 'catfish') {
    fin(c, [-L * 0.18, -H * 0.45, L * 0.02, -H * 0.92, L * 0.26, -H * 0.34, L * 0.02, -H * 0.44, -L * 0.18, -H * 0.45], sp.mark);
  }

  // body with vertical gradient back->belly
  const blunt = sp.shape === 'mahi' ? 1 : sp.shape === 'trevally' ? 0.6 : sp.shape === 'catfish' ? 0.8 : 0;
  const g = c.createLinearGradient(0, -H * 0.6, 0, H * 0.6);
  g.addColorStop(0, sp.body); g.addColorStop(0.52, sp.body); g.addColorStop(0.78, sp.belly); g.addColorStop(1, sp.belly);
  bodyPath(c, L, H, blunt);
  c.fillStyle = g; c.fill();
  c.save(); bodyPath(c, L, H, blunt); c.clip();

  // species markings
  if (sp.shape === 'sail' || sp.shape === 'marlin') { // vertical bars
    c.fillStyle = 'rgba(140,210,240,.5)';
    for (let i = 0; i < 11; i++) {
      const x = -L * 0.3 + i * L * 0.068;
      c.beginPath(); c.ellipse(x, 0, L * 0.014, H * 0.52, 0.12, 0, 7); c.fill();
    }
  }
  if (sp.shape === 'mackerel' || sp.shape === 'wahoo') { // wavy back stripes
    c.strokeStyle = sp.mark; c.lineWidth = Math.max(2, L * 0.014); c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const x = -L * 0.34 + i * L * 0.062;
      c.beginPath(); c.moveTo(x, -H * 0.55);
      c.bezierCurveTo(x + L * 0.03, -H * 0.25, x - L * 0.02, -H * 0.05, x + L * 0.025, H * 0.22); c.stroke();
    }
  }
  if (sp.shape === 'koi') { // red patches
    c.fillStyle = sp.mark;
    [[-0.3, -0.18, 0.13], [-0.02, 0.14, 0.16], [0.24, -0.1, 0.12], [0.4, 0.12, 0.08]].forEach(([x, y, r]) => {
      c.beginPath(); c.ellipse(x * L, y * H * 2, r * L * 0.62, r * H * 1.5, 0.4, 0, 7); c.fill();
    });
  }
  if (sp.shape === 'carp' || sp.shape === 'koi') { // scale arcs
    c.strokeStyle = 'rgba(90,70,30,.35)'; c.lineWidth = 1.4;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) {
      c.beginPath(); c.arc(-L * 0.34 + i * L * 0.062 + (r % 2) * L * 0.03, -H * 0.3 + r * H * 0.22, L * 0.032, 0.2, Math.PI - 0.2); c.stroke();
    }
  }
  if (sp.shape === 'tuna') { // finlets + lateral band
    c.fillStyle = sp.mark;
    for (let i = 0; i < 6; i++) {
      const x = L * 0.16 + i * L * 0.05;
      c.beginPath(); c.moveTo(x, -H * 0.3); c.lineTo(x + L * 0.03, -H * 0.52); c.lineTo(x + L * 0.045, -H * 0.26); c.fill();
      c.beginPath(); c.moveTo(x, H * 0.3); c.lineTo(x + L * 0.03, H * 0.52); c.lineTo(x + L * 0.045, H * 0.26); c.fill();
    }
    c.fillStyle = 'rgba(90,170,220,.45)';
    c.fillRect(-L * 0.4, -H * 0.1, L * 0.85, H * 0.16);
  }
  if (sp.name === 'Coral Trout' || sp.name === 'Napoleon Wrasse') { // blue spots
    c.fillStyle = sp.mark;
    for (let i = 0; i < 30; i++) {
      const x = -L * 0.4 + ((i * 41) % 82) / 100 * L, y = -H * 0.42 + ((i * 29) % 80) / 100 * H;
      c.beginPath(); c.arc(x, y, L * 0.013, 0, 7); c.fill();
    }
  }
  if (sp.shape === 'pike' || sp.name === 'Giant Snakehead') { // dark blotches
    c.fillStyle = 'rgba(20,30,20,.55)';
    for (let i = 0; i < 7; i++) {
      c.beginPath(); c.ellipse(-L * 0.28 + i * L * 0.1, (i % 2 ? 1 : -1) * H * 0.18, L * 0.045, H * 0.3, 0.3, 0, 7); c.fill();
    }
  }
  if (sp.name === 'Arapaima' || sp.name === 'Asian Arowana') { // big red-rimmed scales
    c.strokeStyle = sp.mark; c.lineWidth = Math.max(1.6, L * 0.008);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) {
      c.beginPath(); c.arc(-L * 0.36 + i * L * 0.08 + (r % 2) * L * 0.04, -H * 0.28 + r * H * 0.3, L * 0.045, 0.15, Math.PI - 0.15); c.stroke();
    }
  }
  // painted scale shimmer + iridescent sheen on every large fish
  if (detail) {
    c.strokeStyle = 'rgba(220,245,255,.34)'; c.lineWidth = Math.max(1.3, L * 0.005);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) {
      const x = -L * 0.38 + i * L * 0.058 + (r % 2) * L * 0.028;
      const y = -H * 0.42 + r * H * 0.2;
      c.beginPath(); c.arc(x, y, L * 0.03, 0.25, Math.PI - 0.25); c.stroke();
    }
    const sheen = c.createLinearGradient(-L * 0.45, -H * 0.6, L * 0.3, H * 0.55);
    sheen.addColorStop(0, 'rgba(255,214,150,.30)');
    sheen.addColorStop(0.38, 'rgba(140,230,255,.16)');
    sheen.addColorStop(0.62, 'rgba(120,140,255,.10)');
    sheen.addColorStop(1, 'rgba(10,40,80,.22)');
    c.fillStyle = sheen; c.fillRect(-L * 0.55, -H * 0.65, L * 1.1, H * 1.3);
    // wet specular streaks along the back
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.3 + i * L * 0.1;
      c.lineWidth = Math.max(1.6, L * 0.008 - i * 0.4);
      c.beginPath(); c.moveTo(x, -H * (0.5 - i * 0.02));
      c.quadraticCurveTo(x + L * 0.045, -H * 0.56, x + L * 0.09, -H * (0.46 - i * 0.02)); c.stroke();
    }
  }
  // lateral line + gill curve
  c.strokeStyle = 'rgba(10,30,45,.4)'; c.lineWidth = Math.max(1.2, L * 0.005);
  c.beginPath(); c.moveTo(-L * 0.36, H * 0.02);
  c.bezierCurveTo(-L * 0.05, -H * 0.08, L * 0.25, -H * 0.02, L * 0.46, 0); c.stroke();
  c.beginPath(); c.arc(-L * 0.3, 0, H * 0.52, -1.15, 1.15); c.stroke();
  c.restore();

  // pectoral + pelvic fins (long scythe pectorals on sailfish)
  const pec = sp.shape === 'sail' ? 1.7 : 1;
  fin(c, [-L * 0.26, H * 0.22, -L * 0.08, H * 0.85 * pec, -L * 0.02, H * 0.9 * pec, -L * 0.16, H * 0.3, -L * 0.26, H * 0.22], sp.body);
  fin(c, [L * 0.08, H * 0.34, L * 0.2, H * 0.78, L * 0.26, H * 0.34, L * 0.16, H * 0.36, L * 0.08, H * 0.34], sp.mark);

  // bill / snout
  let mouth = { x: -L / 2, y: H * 0.08 };
  if (sp.shape === 'sail' || sp.shape === 'marlin') {
    const bill = sp.shape === 'sail' ? L * 0.34 : L * 0.42;
    c.fillStyle = '#2a3d52';
    c.beginPath();
    c.moveTo(-L * 0.46, -H * 0.16);
    c.lineTo(-L / 2 - bill, -H * 0.02);
    c.lineTo(-L * 0.44, H * 0.1);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,225,240,.7)'; c.lineWidth = Math.max(1.2, L * 0.005);
    c.beginPath(); c.moveTo(-L * 0.46, -H * 0.1); c.lineTo(-L / 2 - bill * 0.96, -H * 0.02); c.stroke();
    // lower jaw
    c.fillStyle = sp.belly;
    c.beginPath(); c.moveTo(-L * 0.48, H * 0.1); c.lineTo(-L * 0.6, H * 0.24); c.lineTo(-L * 0.38, H * 0.3); c.closePath(); c.fill();
    mouth = { x: -L * 0.52, y: H * 0.14 };
  }
  if (sp.shape === 'catfish') { // barbels / whiskers
    c.strokeStyle = sp.mark; c.lineWidth = Math.max(1.6, L * 0.009); c.lineCap = 'round';
    [[-0.52, 0.05, -0.78, -0.28], [-0.52, 0.16, -0.8, 0.3], [-0.48, 0.24, -0.68, 0.55], [-0.5, -0.05, -0.72, -0.45]].forEach(([x1, y1, x2, y2]) => {
      c.beginPath(); c.moveTo(x1 * L, y1 * H * 2);
      c.quadraticCurveTo((x1 + x2) / 2 * L, (y1 + y2) / 2 * H * 2 - H * 0.15, x2 * L, y2 * H * 2); c.stroke();
    });
  }
  if (sp.shape === 'koi' || sp.shape === 'carp') { // small mouth barbels
    c.strokeStyle = '#8c6e3e'; c.lineWidth = Math.max(1.2, L * 0.006);
    c.beginPath(); c.moveTo(-L * 0.5, H * 0.12); c.quadraticCurveTo(-L * 0.58, H * 0.2, -L * 0.6, H * 0.34); c.stroke();
  }

  // eye with highlight + open mouth line
  const ex = sp.shape === 'mahi' ? -L * 0.38 : -L * 0.4, ey = -H * 0.18;
  c.fillStyle = '#f4f7f5'; c.beginPath(); c.arc(ex, ey, L * 0.028, 0, 7); c.fill();
  c.fillStyle = '#101c26'; c.beginPath(); c.arc(ex - L * 0.006, ey, L * 0.019, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - L * 0.013, ey - L * 0.008, L * 0.007, 0, 7); c.fill();
  c.strokeStyle = 'rgba(12,28,40,.75)'; c.lineWidth = Math.max(1.6, L * 0.007); c.lineCap = 'round';
  c.beginPath(); c.moveTo(mouth.x, mouth.y);
  c.quadraticCurveTo(-L * 0.42, H * 0.26, -L * 0.34, H * 0.2); c.stroke();
  if (detail) { // nostril + cheek shading
    c.fillStyle = 'rgba(12,28,40,.5)';
    c.beginPath(); c.arc(-L * 0.46, -H * 0.08, L * 0.007, 0, 7); c.fill();
  }
  c.restore();
  return mouth;
}

// Popper lure with treble hook + barb, drawn at the mouth corner.
export function drawPopper(c, x, y, s, ang = 0.5) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const g = c.createLinearGradient(0, -14, 0, 14);
  g.addColorStop(0, '#e33f2e'); g.addColorStop(0.5, '#f2762e'); g.addColorStop(1, '#f7d154');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-26, -10); c.bezierCurveTo(-6, -15, 22, -11, 30, 0);
  c.bezierCurveTo(22, 11, -6, 15, -26, 10);
  c.bezierCurveTo(-32, 4, -32, -4, -26, -10); c.closePath(); c.fill();
  c.fillStyle = '#fff3d6'; // cupped popper face
  c.beginPath(); c.ellipse(-27, 0, 6, 10, 0, 0, 7); c.fill();
  c.fillStyle = '#17324a'; c.beginPath(); c.arc(-14, -4, 3.4, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-15, -5, 1.3, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,30,20,.6)'; c.lineWidth = 2;
  [-2, 8, 18].forEach(x2 => { c.beginPath(); c.moveTo(x2, -11); c.quadraticCurveTo(x2 + 3, 0, x2, 11); c.stroke(); });
  // skirt strands
  c.strokeStyle = '#f7d154'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.moveTo(29, -6 + i * 2.6);
    c.quadraticCurveTo(42, -8 + i * 3.4, 50, -4 + i * 2.2); c.stroke();
  }
  // treble hook under belly, one point + barb up into the jaw
  c.strokeStyle = '#39434e'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(2, 12); c.lineTo(2, 24); c.stroke();
  [-16, 0, 16].forEach(dx => {
    c.beginPath(); c.moveTo(2, 24);
    c.quadraticCurveTo(2 + dx, 34, 2 + dx * 1.25, 24); c.stroke();
    c.beginPath(); c.moveTo(2 + dx * 1.25, 24); c.lineTo(2 + dx * 1.25 - 4, 28); c.stroke(); // barb
  });
  c.restore();
}
