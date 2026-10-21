// Génère le sprite fan-art de Tohsaka Rin (2 expressions) en SVG.
// Dessin original fait pour rayro.moe : aucune image officielle TYPE-MOON n'est copiée ni décalquée
// (cf. https://typemoon.com/copyright). Personnage © TYPE-MOON.
// Usage : node _tools/generate-tohsaka.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

const C = {
  line: '#2a0a22',
  hair: '#2f2b4a',
  hairDark: '#1c1a30',
  hairShine: '#6d6aa6',
  skin: '#ffe8d8',
  skinShade: '#f3c6b2',
  red: '#d6213a',
  redDark: '#9c1027',
  eye: '#2b8fd6',
  eyeDark: '#164f93',
  blush: '#ff8fae',
  ribbon: '#141414',
};
const stroke = `stroke="${C.line}" stroke-width="3" stroke-linejoin="round"`;

// ---------- Corps commun (cheveux, pull rouge, bras croisés) ----------
const body = `
  <!-- couettes (derrière) -->
  <path d="M66 58 C30 70 14 140 22 210 C26 245 18 270 30 296 C44 270 52 240 58 205 C64 170 70 120 84 86 Z" fill="${C.hair}" ${stroke}/>
  <path d="M174 58 C210 70 226 140 218 210 C214 245 222 270 210 296 C196 270 188 240 182 205 C176 170 170 120 156 86 Z" fill="${C.hair}" ${stroke}/>
  <path d="M50 110 C38 160 40 220 34 270 M190 110 C202 160 200 220 206 270" fill="none" stroke="${C.hairDark}" stroke-width="3" stroke-linecap="round"/>
  <path d="M44 100 C34 130 32 160 34 190 M196 100 C206 130 208 160 206 190" fill="none" stroke="${C.hairShine}" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
  <!-- cheveux arrière -->
  <path d="M66 90 C56 150 62 196 84 214 L156 214 C178 196 184 150 174 90 Z" fill="${C.hairDark}" ${stroke}/>
  <!-- cou -->
  <rect x="106" y="145" width="28" height="30" fill="${C.skinShade}" ${stroke}/>
  <!-- pull rouge -->
  <path d="M64 196 C90 180 150 180 176 196 C196 206 204 236 208 300 L32 300 C36 236 44 206 64 196 Z" fill="${C.red}" ${stroke}/>
  <path d="M48 232 C46 256 42 280 40 300 M192 232 C194 256 198 280 200 300" fill="none" stroke="${C.redDark}" stroke-width="5" stroke-linecap="round"/>
  <!-- col roulé -->
  <rect x="97" y="166" width="46" height="26" rx="9" fill="${C.red}" ${stroke}/>
  <path d="M101 178 Q120 184 139 178" fill="none" stroke="${C.redDark}" stroke-width="3" stroke-linecap="round"/>
  <!-- la croix blanche -->
  <path d="M116 204 h8 v9 h9 v7 h-9 v17 h-8 v-17 h-9 v-7 h9 Z" fill="#fff" stroke="${C.line}" stroke-width="2" stroke-linejoin="round"/>
  <!-- bras croisés (pose tsundere) -->
  <path d="M52 222 C50 262 80 282 168 266" fill="none" stroke="${C.line}" stroke-width="32" stroke-linecap="round"/>
  <path d="M52 222 C50 262 80 282 168 266" fill="none" stroke="${C.red}" stroke-width="26" stroke-linecap="round"/>
  <path d="M58 248 C70 266 100 272 140 268" fill="none" stroke="${C.redDark}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="173" cy="262" rx="9" ry="8" fill="${C.skin}" ${stroke}/>
  <path d="M188 222 C190 262 160 286 74 276" fill="none" stroke="${C.line}" stroke-width="32" stroke-linecap="round"/>
  <path d="M188 222 C190 262 160 286 74 276" fill="none" stroke="${C.red}" stroke-width="26" stroke-linecap="round"/>
  <path d="M182 250 C172 270 140 280 104 280" fill="none" stroke="${C.redDark}" stroke-width="4" stroke-linecap="round"/>
  <path d="M70 268 C62 268 58 276 62 282 C66 288 76 286 78 280" fill="${C.skin}" ${stroke}/>
  <!-- visage -->
  <path d="M74 100 C74 56 166 56 166 100 C166 136 144 158 120 158 C96 158 74 136 74 100 Z" fill="${C.skin}" ${stroke}/>
`;

// Frange + mèches + rubans noirs (au-dessus du visage)
const hairFront = `
  <path d="M64 112 C54 36 186 36 176 112 L168 98 L160 104 L152 86 L142 102 L132 82 L122 100 L116 82 L106 102 L96 84 L86 104 L78 92 L72 104 Z" fill="${C.hair}" ${stroke}/>
  <path d="M72 92 C62 126 62 160 74 188 C78 168 84 140 86 104 Z" fill="${C.hair}" ${stroke}/>
  <path d="M168 92 C178 126 178 160 166 188 C162 168 156 140 154 104 Z" fill="${C.hair}" ${stroke}/>
  <path d="M88 62 Q120 50 152 62" fill="none" stroke="${C.hairShine}" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 6"/>
  <path d="M118 46 C114 34 120 24 130 22 C124 30 124 38 126 46" fill="${C.hair}" ${stroke}/>
  <g fill="${C.ribbon}" ${stroke}>
    <path d="M64 60 L42 44 L44 74 Z"/><path d="M64 60 L84 42 L86 70 Z"/>
    <path d="M62 64 L52 90 L60 87 L64 96 Z"/>
    <circle cx="64" cy="60" r="6"/>
    <path d="M176 60 L198 44 L196 74 Z"/><path d="M176 60 L156 42 L154 70 Z"/>
    <path d="M178 64 L188 90 L180 87 L176 96 Z"/>
    <circle cx="176" cy="60" r="6"/>
  </g>
  <path d="M48 52 L58 58 M84 50 L76 56 M192 52 L182 58 M156 50 L164 56" stroke="#5a5a5a" stroke-width="2" stroke-linecap="round"/>
`;

const blushHatch = (x, y) => [0, 6, 12].map((dx) => `M${x + dx} ${y} l4 7`).join(' ');

// ---------- Expression 1 : "hmph" (yeux mi-clos qui regardent ailleurs, veine de colère) ----------
const halfEye = (cx) => `
  <ellipse cx="${cx}" cy="121" rx="10" ry="13" fill="${C.eye}"/>
  <ellipse cx="${cx + 4}" cy="123" rx="5" ry="7" fill="${C.eyeDark}"/>
  <circle cx="${cx}" cy="125" r="2.5" fill="#fff"/>
  <rect x="${cx - 15}" y="100" width="30" height="16" fill="${C.skin}"/>
  <path d="M${cx - 13} 116 Q${cx} 111 ${cx + 13} 116" fill="none" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>
  <path d="M${cx - 7} 135 Q${cx} 137 ${cx + 7} 135" fill="none" stroke="${C.line}" stroke-width="1.5" stroke-linecap="round"/>
`;
const hmph = `
  ${halfEye(98)}
  ${halfEye(142)}
  <path d="M86 104 L108 110 M154 104 L132 110" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="88" cy="137" rx="10" ry="5" fill="${C.blush}" opacity=".7"/>
  <ellipse cx="152" cy="137" rx="10" ry="5" fill="${C.blush}" opacity=".7"/>
  <path d="${blushHatch(80, 133)} ${blushHatch(144, 133)}" stroke="#ff4f86" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M111 145 L118 140 L129 146" fill="none" stroke="${C.line}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
`;
const hmphFx = `
  <g transform="translate(196 34)" fill="none" stroke="#e8003d" stroke-width="4" stroke-linecap="round">
    <path d="M-11 -4 Q-4 -4 -4 -11"/><path d="M4 -11 Q4 -4 11 -4"/><path d="M11 4 Q4 4 4 11"/><path d="M-4 11 Q-4 4 -11 4"/>
  </g>
  <text x="200" y="128" transform="rotate(12 200 128)" text-anchor="middle" font-family="Hiragino Sans, Yu Gothic, Meiryo, sans-serif" font-weight="900" font-size="22" fill="#fff" stroke="${C.line}" stroke-width="4" paint-order="stroke">ふん！</text>
`;

// ---------- Expression 2 : panique (yeux écarquillés, rougissement maximal, goutte de sueur) ----------
const wideEye = (cx) => `
  <ellipse cx="${cx}" cy="121" rx="11" ry="14" fill="#fff" stroke="${C.line}" stroke-width="2.5"/>
  <circle cx="${cx}" cy="123" r="6" fill="${C.eye}"/>
  <circle cx="${cx}" cy="123" r="3" fill="${C.eyeDark}"/>
  <circle cx="${cx - 2}" cy="120" r="1.6" fill="#fff"/>
  <path d="M${cx - 12} 110 Q${cx} 102 ${cx + 12} 110" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>
`;
const panic = `
  ${wideEye(98)}
  ${wideEye(142)}
  <path d="M86 102 L108 96 M154 102 L132 96" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
  <path d="M80 132 Q120 150 160 132 L160 142 Q120 158 80 142 Z" fill="${C.blush}" opacity=".55"/>
  <ellipse cx="88" cy="138" rx="13" ry="7" fill="${C.blush}" opacity=".85"/>
  <ellipse cx="152" cy="138" rx="13" ry="7" fill="${C.blush}" opacity=".85"/>
  <path d="${blushHatch(78, 134)} ${blushHatch(142, 134)} ${blushHatch(111, 136)}" stroke="#ff2e6e" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M106 148 q3.5 -4 7 0 q3.5 4 7 0 q3.5 -4 7 0 q3.5 4 7 0" fill="none" stroke="${C.line}" stroke-width="2.5" stroke-linecap="round"/>
`;
const panicFx = `
  <path d="M182 82 Q174 96 182 101 Q190 96 182 82 Z" fill="#a8e6ff" stroke="#2a7fb8" stroke-width="2"/>
  <path d="M30 40 L44 52 M22 64 L40 68 M42 24 L50 42 M198 22 L190 40 M216 44 L200 52" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
  <text x="200" y="134" transform="rotate(10 200 134)" text-anchor="middle" font-family="Hiragino Sans, Yu Gothic, Meiryo, sans-serif" font-weight="900" font-size="20" fill="#ffe14d" stroke="${C.line}" stroke-width="4" paint-order="stroke">なっ！？</text>
`;

const svg = (title, face, fx) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300">
  <title>${title}</title>
  <!-- Fan art original de Tohsaka Rin (Fate/stay night, © TYPE-MOON), dessiné pour rayro.moe. -->
  ${body}
  ${face}
  ${hairFront}
  ${fx}
</svg>
`;

writeFileSync(join(OUT, 'tohsaka-hmph.svg'), svg('Tohsaka Rin, bras croisés, qui boude', hmph, hmphFx));
writeFileSync(join(OUT, 'tohsaka-panic.svg'), svg('Tohsaka Rin, rouge de gêne', panic, panicFx));
console.log('assets/tohsaka-hmph.svg\nassets/tohsaka-panic.svg');
