// Génère les images pixel-art du site (curseurs, paillettes, fonds tuilés).
// Usage : node _tools/generate-assets.mjs
// Le dossier _tools/ n'est pas publié par GitHub Pages (Jekyll ignore les dossiers en "_").
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(OUT, { recursive: true });

// ---------- Encodeur PNG minimal (RGBA 8 bits) ----------
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function encodePNG(img) {
  const { w, h, px } = img;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filtre "None"
    px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- Petits outils de dessin ----------
const image = (w, h) => ({ w, h, px: Buffer.alloc(w * h * 4) });
const hex = (s, a = 255) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), a];
function set(img, x, y, [r, g, b, a = 255]) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  img.px[i] = r; img.px[i + 1] = g; img.px[i + 2] = b; img.px[i + 3] = a;
}
const save = (name, img) => {
  writeFileSync(join(OUT, name), encodePNG(img));
  console.log(`assets/${name} (${img.w}x${img.h})`);
};
// Générateur pseudo-aléatoire déterministe (mêmes images à chaque génération)
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const insidePoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
// Masque -> contour 1 px (8 voisins) autour des pixels pleins
function outline(w, h, mask) {
  const out = new Set();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (mask.has(`${x},${y}`)) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (mask.has(`${x + dx},${y + dy}`)) out.add(`${x},${y}`);
    }
  }
  return out;
}
function sparkle(img, cx, cy, arm, core = hex('#ffffff'), tip = hex('#fff36b')) {
  set(img, cx, cy, core);
  for (let i = 1; i <= arm; i++) {
    const c = i <= Math.ceil(arm / 2) ? core : tip;
    set(img, cx + i, cy, c); set(img, cx - i, cy, c);
    set(img, cx, cy + i, c); set(img, cx, cy - i, c);
  }
  if (arm >= 3) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) set(img, cx + dx, cy + dy, tip);
}

// ---------- Curseur flèche rose à paillettes (hotspot 1,1) ----------
{
  const img = image(32, 32);
  const poly = [[1, 1], [1, 23], [6.5, 17.5], [10.5, 27], [14.5, 25.2], [10.6, 16.4], [18, 16.4]];
  const mask = new Set();
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (insidePoly(poly, x + 0.5, y + 0.5)) mask.add(`${x},${y}`);
  const top = hex('#ffb3ec'), bottom = hex('#b83cff');
  for (const k of mask) {
    const [x, y] = k.split(',').map(Number);
    const t = Math.min(1, y / 26);
    let c = top.map((v, i) => Math.round(v + (bottom[i] - v) * t));
    if (!mask.has(`${x - 1},${y}`) || (!mask.has(`${x},${y - 1}`) && x < 4)) c = hex('#fff2fd'); // reflet
    if ((x * 7 + y * 13) % 17 === 0) c = hex('#ffffff'); // paillettes
    set(img, x, y, c);
  }
  for (const k of outline(32, 32, mask)) { const [x, y] = k.split(',').map(Number); set(img, x, y, hex('#2b0030')); }
  sparkle(img, 23, 6, 4);
  sparkle(img, 27, 15, 2, hex('#ffffff'), hex('#7ef9ff'));
  save('cursor.png', img);
}

// ---------- Curseur patte de chat (pour les liens, hotspot 15,4) ----------
{
  const img = image(32, 32);
  const blobs = [
    { cx: 15.5, cy: 21.5, rx: 8.2, ry: 6.8 },
    { cx: 6.2, cy: 12.8, rx: 3.6, ry: 4 },
    { cx: 11.6, cy: 7.4, rx: 3.7, ry: 4.2 },
    { cx: 19.4, cy: 7.4, rx: 3.7, ry: 4.2 },
    { cx: 24.8, cy: 12.8, rx: 3.6, ry: 4 },
  ];
  const inEll = (b, x, y, s = 1) => ((x - b.cx) / (b.rx * s)) ** 2 + ((y - b.cy) / (b.ry * s)) ** 2 <= 1;
  const mask = new Set();
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (blobs.some((b) => inEll(b, x + 0.5, y + 0.5))) mask.add(`${x},${y}`);
  }
  for (const k of mask) {
    const [x, y] = k.split(',').map(Number);
    const bean = blobs.some((b, i) => inEll(b, x + 0.5, y + (i === 0 ? 0.1 : 0.5), i === 0 ? 0.62 : 0.55));
    set(img, x, y, bean ? hex('#ff4fa8') : hex('#ffe4f4'));
  }
  for (const k of outline(32, 32, mask)) { const [x, y] = k.split(',').map(Number); set(img, x, y, hex('#3d0a2e')); }
  // reflets sur les coussinets
  for (const [x, y] of [[12, 19], [13, 19], [5, 11], [11, 6], [18, 6], [24, 11]]) set(img, x, y, hex('#ffc2e2'));
  sparkle(img, 28, 26, 2);
  save('paw.png', img);
}

// ---------- Textures de paillettes (texte "glitter") ----------
const glitters = {
  pink: '#ff5cb8', gold: '#ffc61a', silver: '#c9c9de', blue: '#4fb4ff', purple: '#b45cff', green: '#5cff7a',
};
for (const [name, base] of Object.entries(glitters)) {
  const r = rng(name.length * 977 + base.charCodeAt(2));
  const img = image(48, 48);
  const [br, bg, bb] = hex(base);
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const v = 0.3 + 0.9 * r() ** 1.6;
    const mix = (c) => Math.max(0, Math.min(255, Math.round(c * v + (v > 1 ? (255 - c) * (v - 1) * 2 : 0))));
    set(img, x, y, [mix(br), mix(bg), mix(bb), 255]);
  }
  for (let i = 0; i < 70; i++) set(img, Math.floor(r() * 48), Math.floor(r() * 48), hex('#ffffff'));
  for (let i = 0; i < 7; i++) sparkle(img, Math.floor(r() * 48), Math.floor(r() * 48), 1 + Math.floor(r() * 2), hex('#ffffff'), hex('#fffbe0'));
  save(`glitter-${name}.png`, img);
}

// ---------- Fond tuilé : petits cœurs pixel ----------
{
  const img = image(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) set(img, x, y, hex('#ffb8e6'));
  const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  const drawHeart = (ox, oy, color) => heart.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'X') set(img, ox + x, oy + y, color);
  }));
  drawHeart(3, 4, hex('#ff2e93'));
  set(img, 4, 5, hex('#ffffff'));
  drawHeart(19, 20, hex('#a640ff'));
  set(img, 20, 21, hex('#ffffff'));
  sparkle(img, 24, 7, 2, hex('#ffffff'), hex('#ffffff'));
  sparkle(img, 8, 25, 1, hex('#ffffff'), hex('#ffffff'));
  save('bg-hearts.png', img);
}

// ---------- Fond tuilé : ciel étoilé ----------
{
  const r = rng(2003);
  const img = image(96, 96);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) set(img, x, y, hex('#07002a'));
  const colors = ['#ffffff', '#fff36b', '#7ef9ff', '#ff9be0'];
  for (let i = 0; i < 55; i++) set(img, Math.floor(r() * 96), Math.floor(r() * 96), hex(colors[Math.floor(r() * colors.length)], 140 + Math.floor(r() * 115)));
  for (let i = 0; i < 6; i++) sparkle(img, 4 + Math.floor(r() * 88), 4 + Math.floor(r() * 88), 1 + Math.floor(r() * 2), hex('#ffffff'), hex(colors[1 + (i % 3)]));
  save('bg-stars.png', img);
}

// ---------- Favicon : gros cœur pixel brillant ----------
{
  const img = image(36, 36);
  const heart = [
    '..XXXX....XXXX..',
    '.XXXXXX..XXXXXX.',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    '.XXXXXXXXXXXXXX.',
    '..XXXXXXXXXXXX..',
    '...XXXXXXXXXX...',
    '....XXXXXXXX....',
    '.....XXXXXX.....',
    '......XXXX......',
    '.......XX.......',
  ];
  const mask = new Set();
  heart.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== 'X') return;
    // chaque pixel du motif = bloc 2x2 (cœur de 32x24 centré dans 36x36)
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mask.add(`${x * 2 + dx + 2},${y * 2 + dy + 6}`);
  }));
  for (const k of mask) {
    const [x, y] = k.split(',').map(Number);
    set(img, x, y, y < 14 ? hex('#ff4fa8') : hex('#e8006e'));
  }
  for (const k of outline(36, 36, mask)) { const [x, y] = k.split(',').map(Number); set(img, x, y, hex('#3d0a2e')); }
  for (const [x, y] of [[7, 9], [8, 9], [7, 10], [6, 11], [7, 11], [6, 12]]) set(img, x, y, hex('#ffffff'));
  sparkle(img, 30, 5, 2);
  save('favicon.png', img);
}
