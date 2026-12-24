/** The people of the site: cartoon Sylwia and the four companions. Everything returns SVG markup. */
import { C, lin, mix, rad, uid } from './paint';

export type Hair = 'waves' | 'curls' | 'bun' | 'bob' | 'long';
type Neckline = 'scoop' | 'vee' | 'boat';
export interface Look {
  skin: string; shade: string; hair: string; shine: string; top: string; iris: string; lips: string;
  style: Hair; neckline: Neckline;
  /** Half width of the jaw: about 34 is slim, 40 is round. */
  jaw: number;
  /** Resting tilt of the head in degrees. */
  tilt: number;
  freckles?: boolean;
}
/** tired: heavy lids. happy: open eyes. glow: laughing eyes. calm: eyes closed, soft smile. */
export type Mood = 'tired' | 'happy' | 'glow' | 'calm';

export const COMPANIONS: { id: string; name: string; acc: string; look: Look }[] = [
  { id: 'roza', name: 'Róża', acc: 'Różę', look: { skin: '#f4c3a2', shade: '#cb7f5c', hair: '#8f3a20', shine: '#f0a070', top: '#e59a8c', iris: '#6a8a52', lips: '#c9615c', style: 'waves', neckline: 'vee', jaw: 36, tilt: -2, freckles: true } },
  { id: 'kaja', name: 'Kaja', acc: 'Kaję', look: { skin: '#a3674a', shade: '#653524', hair: '#2b1920', shine: '#94604c', top: '#f0c768', iris: '#4a2a1a', lips: '#a5434b', style: 'curls', neckline: 'scoop', jaw: 37.5, tilt: 2.5 } },
  { id: 'mila', name: 'Miła', acc: 'Miłę', look: { skin: '#ffdfcc', shade: '#e09c80', hair: '#d79a48', shine: '#fff0c0', top: '#4a7a74', iris: '#5590ac', lips: '#d8707a', style: 'bun', neckline: 'boat', jaw: 38.5, tilt: -2.5 } },
  { id: 'iga', name: 'Iga', acc: 'Igę', look: { skin: '#e9b087', shade: '#b06c42', hair: '#2f3c66', shine: '#93a9e2', top: '#a9d0c9', iris: '#5b4032', lips: '#bb545c', style: 'bob', neckline: 'scoop', jaw: 35, tilt: 1.5 } },
];

const SYLWIA: Look = { skin: '#fad6bf', shade: '#d6957a', hair: '#291c25', shine: '#a88a95', top: '#ffffff', iris: '#54301f', lips: '#c74f5b', style: 'long', neckline: 'scoop', jaw: 34.5, tilt: 2.5 };

/** Outline of the face, also used to clip things painted on the skin. */
export const faceShape = ({ jaw: j }: Look) =>
  `M-53 -14 C-56 -74 56 -74 53 -14 C53.5 12 ${j + 13} 33 ${j} 52 C${j - 11} 67 13 75 0 75 C-13 75 ${11 - j} 67 ${-j} 52 C${-j - 13} 33 -53.5 12 -53 -14 Z`;

const line = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const mirror = (s: string) => s + `<g transform="scale(-1 1)">${s}</g>`;
/** Repeatable "random" numbers, so a drawing looks the same every time. */
const scatter = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- Hair ---------- */

/** Two guide curves, as start point plus cubic segments; strands are drawn between them. */
type Guide = [number[], number[]];
interface HairArt { back: string; front: string; guides: Guide[]; behind?: Guide[]; count: number }

function strands([a, b]: Guide, n: number, seed: number): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = Math.min(0.99, Math.max(0.01, (i + 0.15 + scatter(seed + i) * 0.7) / n));
    const p = a.map((v, k) => (v + (b[k] - v) * t).toFixed(1));
    d += `M${p[0]} ${p[1]}`;
    for (let k = 2; k < p.length; k += 6) d += `C${p.slice(k, k + 6).join(' ')}`;
  }
  return d;
}
const flip = ([a, b]: Guide): Guide => [a.map((v, i) => (i % 2 ? v : -v)), b.map((v, i) => (i % 2 ? v : -v))];
const both = (g: Guide[]) => [...g, ...g.map(flip)];

const SMOOTH: Record<Exclude<Hair, 'curls'>, HairArt> = {
  long: {
    back: 'M-58 -10 C-74 -104 80 -108 72 -4 C74 56 98 96 97 153 H-70 C-82 112 -60 60 -58 -10 Z',
    front: 'M-3 -81 C-46 -90 -70 -52 -63 0 C-59 38 -74 78 -69 122 C-54 104 -47 66 -51 30 C-54 6 -53 -10 -48 -24 C-40 -44 -20 -53 -3 -57 Z M-3 -81 C44 -94 77 -58 71 -4 C69 44 97 92 99 153 H38 C59 116 63 72 56 30 C53 8 54 -8 49 -20 C40 -42 18 -53 -3 -57 Z',
    guides: [
      [[-3, -58, -20, -53, -42, -42, -50, -12, -54, 12, -46, 60, -66, 118], [-3, -80, -44, -88, -68, -52, -62, 0, -58, 38, -72, 78, -69, 118]],
      [[-3, -58, 18, -53, 42, -42, 51, -12, 57, 30, 66, 100, 40, 153], [-3, -80, 42, -92, 75, -58, 70, -4, 68, 44, 95, 92, 97, 153]],
    ],
    behind: [[[-50, 40, -56, 80, -66, 110, -62, 153], [-20, 40, -22, 70, -30, 100, -30, 120]]],
    count: 30,
  },
  waves: {
    back: 'M-58 -14 C-70 -106 72 -108 62 -14 C62 30 70 60 60 96 C40 112 -40 112 -60 96 C-70 60 -60 30 -58 -14 Z',
    front: 'M14 -82 C-32 -99 -74 -62 -66 -6 C-62 16 -82 26 -80 48 C-78 66 -95 78 -87 104 C-84 124 -70 134 -54 139 C-60 128 -50 120 -45 108 C-34 92 -51 80 -53 64 C-55 50 -46 40 -51 20 C-55 2 -53 -10 -47 -22 C-35 -45 -6 -50 14 -57 Z M14 -82 C50 -92 75 -58 66 -6 C62 16 82 26 80 48 C78 66 95 78 87 104 C84 124 70 134 54 139 C60 128 50 120 45 108 C34 92 51 80 53 64 C55 50 46 40 51 20 C55 2 54 -10 50 -20 C43 -42 30 -51 14 -57 Z',
    guides: [
      [[14, -58, -8, -50, -42, -42, -51, -4, -46, 24, -56, 46, -53, 64, -51, 82, -34, 92, -58, 138], [14, -81, -31, -98, -73, -62, -65, -6, -61, 16, -81, 26, -79, 48, -77, 66, -94, 78, -58, 138]],
      [[14, -58, 30, -51, 46, -40, 52, -4, 46, 24, 56, 46, 53, 64, 51, 82, 34, 92, 58, 138], [14, -81, 49, -91, 74, -58, 65, -6, 61, 16, 81, 26, 79, 48, 77, 66, 94, 78, 58, 138]],
    ],
    behind: [[[-48, 30, -54, 60, -58, 80, -50, 106], [48, 30, 54, 60, 58, 80, 50, 106]]],
    count: 26,
  },
  bun: {
    back: 'M-25 -96 C-28 -128 28 -128 25 -96 C28 -80 14 -72 0 -72 C-14 -72 -28 -80 -25 -96 Z M-56 -10 C-66 -98 66 -98 56 -10 C54 12 48 26 40 34 H-40 C-48 26 -54 12 -56 -10 Z',
    front: 'M-57 12 C-68 -42 -52 -84 0 -84 C52 -84 68 -42 57 12 C54 -2 53 -16 47 -27 C36 -46 16 -56 0 -56 C-16 -56 -36 -46 -47 -27 C-53 -16 -54 -2 -57 12 Z',
    guides: both([
      [[-56, 8, -64, -34, -50, -76, -8, -84], [1, -57, 0.5, -66, 0.5, -76, 0.5, -84]],
    ]),
    behind: both([[[-23, -92, -30, -128, 24, -134, 22, -98], [-1, -78, -4, -92, 2, -98, 3, -84]]]),
    count: 20,
  },
  bob: {
    back: 'M-58 -10 C-66 -98 66 -98 58 -10 C60 20 60 44 54 62 H-54 C-60 44 -60 20 -58 -10 Z',
    front: 'M0 -84 C-52 -86 -74 -50 -69 0 C-67 24 -75 42 -72 62 C-69 75 -46 73 -38 62 C-48 46 -54 24 -53 4 C-53 -6 -52 -14 -49 -21 C-34 -30 -14 -33 0 -33 C14 -33 34 -30 49 -21 C52 -14 53 -6 53 4 C54 24 48 46 38 62 C46 73 69 75 72 62 C75 42 67 24 69 0 C74 -50 52 -86 0 -84 Z',
    guides: both([
      [[-2, -83, -28, -80, -50, -56, -50, -23], [0, -83, -1, -66, -1, -48, 0, -33]],
      [[-2, -84, -51, -85, -73, -50, -68, 0, -66, 24, -74, 42, -68, 70], [-3, -82, -36, -78, -56, -48, -53, -8, -53, 20, -50, 46, -42, 66]],
    ]),
    count: 14,
  },
};

function curls() {
  const c = (x: number, y: number, r: number) => `M${(x - r).toFixed(1)} ${y.toFixed(1)} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0 Z `;
  let back = 'M-80 -14 C-84 -118 84 -118 80 -14 L74 26 H-74 Z ', front = 'M-58 -2 C-76 -96 76 -96 58 -2 C54 -16 50 -30 40 -44 C18 -57 -18 -57 -40 -44 C-50 -30 -54 -16 -58 -2 Z ';
  for (let k = 0; k <= 24; k++) {
    const a = ((212 - k * 10.2) * Math.PI) / 180, R = 78 + scatter(k) * 8;
    back += c(Math.cos(a) * R, -20 - Math.sin(a) * R * 0.97, 12 + scatter(k + 40) * 6);
  }
  for (let k = 0; k <= 12; k++) {
    const a = ((184 - k * 14.7) * Math.PI) / 180;
    front += c(Math.cos(a) * 53, -12 - Math.sin(a) * 44, 6.5 + scatter(k + 80) * 3.5);
  }
  // Small open ringlets over the whole mass, denser towards the edge
  const ring = (seed: number, n: number, from = 57, span = 32) => {
    let d = '';
    for (let k = 0; k < n; k++) {
      const a = ((206 - scatter(seed + k) * 232) * Math.PI) / 180, R = from + Math.sqrt(scatter(seed + k + 500)) * span;
      const x = Math.cos(a) * R, y = -18 - Math.sin(a) * R * 0.95, r = 3 + scatter(seed + k + 900) * 3.4, s = scatter(seed + k + 300) < 0.5 ? 0 : 1;
      const b = scatter(seed + k + 700) * 6.28;
      d += `M${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 ${s} ${(-Math.cos(b) * r - Math.sin(b) * r).toFixed(1)} ${(-Math.sin(b) * r + Math.cos(b) * r).toFixed(1)}`;
    }
    return d;
  };
  return { back, front, dark: ring(1, 90), light: ring(2000, 110), brow: ring(4000, 70, 40, 24), browDark: ring(5000, 60, 40, 24) };
}
const CURLS = curls();

/** Colors and light for one head of hair. The shine sits in soft bands, like light on real hair. */
function hairArt(look: Look) {
  const { hair, shine, style } = look;
  const fill = uid(), gloss = uid(), clip = uid(), deep = mix(hair, '#0d0508', 0.5);
  const at = (stops: [number, number][]) => stops.map(([o, a]) => `<stop offset="${o}" stop-color="${shine}" stop-opacity="${a}"/>`).join('');
  const defs = `<radialGradient id="${fill}" gradientUnits="userSpaceOnUse" cx="-18" cy="-62" r="190"><stop offset="0" stop-color="${mix(hair, shine, 0.24)}"/><stop offset=".34" stop-color="${hair}"/><stop offset="1" stop-color="${mix(hair, '#0d0508', 0.42)}"/></radialGradient>` +
    `<linearGradient id="${gloss}" gradientUnits="userSpaceOnUse" x1="0" y1="${style === 'bun' ? -122 : -84}" x2="14" y2="152">${style === 'bun'
      ? at([[0, 0.2], [0.05, 0.9], [0.1, 0.2], [0.2, 0.75], [0.3, 0.3], [0.5, 0.12]])
      : at([[0, 0.05], [0.1, 0.35], [0.17, 0.95], [0.25, 0.3], [0.4, 0.06], [0.56, 0.42], [0.68, 0.08], [1, 0.12]])}</linearGradient>`;
  if (style === 'curls') {
    const back = `<path d="${CURLS.back}" fill="url(#${fill})"/>${line(CURLS.dark, deep, 1.5, 'opacity=".65"')}${line(CURLS.light, `url(#${gloss})`, 1.5)}${line(CURLS.light, shine, 0.9, 'opacity=".28"')}`;
    return { defs: `${defs}<clipPath id="${clip}"><path d="${CURLS.front}"/></clipPath>`, back, front: `<path d="${CURLS.front}" fill="url(#${fill})"/><g clip-path="url(#${clip})">${line(CURLS.browDark, deep, 1.5, 'opacity=".6"')}${line(CURLS.brow, `url(#${gloss})`, 1.4)}${line(CURLS.brow, shine, 0.9, 'opacity=".3"')}</g>`, shape: CURLS.front };
  }
  const h = SMOOTH[style];
  const draw = (g: Guide[], n: number, glossy: boolean) =>
    line(g.map((x, i) => strands(x, n, i * 97)).join(''), deep, 0.9, 'opacity=".5"') + line(g.map((x, i) => strands(x, n, i * 97 + 31)).join(''), glossy ? `url(#${gloss})` : mix(hair, shine, 0.3), glossy ? 1.05 : 0.7, glossy ? '' : 'opacity=".5"');
  return {
    defs: `${defs}<clipPath id="${clip}"><path d="${h.front}"/></clipPath>`,
    back: `<path d="${h.back}" fill="${mix(hair, '#0d0508', 0.3)}"/>${h.behind ? draw(h.behind, 14, style === 'bun') : ''}`,
    front: `<path d="${h.front}" fill="url(#${fill})"/><g clip-path="url(#${clip})">${draw(h.guides, h.count, true)}</g>`,
    shape: h.front,
  };
}

/* ---------- Face ---------- */

/** An open eye with its outer corner on the right; mirrored for the other side. */
function openEye(side: 1 | -1, look: Look, lid: boolean): string {
  const id = uid(), white = uid(), iris = uid(), lidShade = uid(), ink = mix(look.hair, '#1a1014', 0.75);
  const almond = 'M-13.6 3.6 C-9 -8.4 5 -11.6 14.4 -3.4 C11 6.6 -5 9.8 -13.6 3.6 Z';
  let s = `<defs><clipPath id="${id}"><path d="${almond}"/></clipPath>${lin(white, ['#d9c9ca', '#fffdfc', '#fff'], 0)}${rad(iris, [mix(look.iris, '#ffe2b0', 0.5), look.iris, mix(look.iris, '#0c0608', 0.55)], undefined, '50% 72% 62%')}${lin(lidShade, [ink, ink], 0, [0.5, 0])}</defs>`;
  s += `<path d="${almond}" fill="url(#${white})"/><g clip-path="url(#${id})">`;
  // The left eye is mirrored; undo that outside the gaze group, so both pupils look the same way.
  s += `<g transform="scale(${side} 1)"><g class="a-gaze"><circle cx="${side * 0.8}" cy="-1.4" r="8.7" fill="url(#${iris})"/><circle cx="${side * 0.8}" cy="-1.4" r="8.3" fill="none" stroke="${mix(look.iris, '#0c0608', 0.72)}" stroke-width="1.1"/><circle cx="${side * 0.8}" cy="-1.4" r="4" fill="#120a0d"/><circle cx="${side * 0.8 - 2.8}" cy="-4.6" r="2.5" fill="#fff"/><circle cx="${side * 0.8 + 3.2}" cy="2" r="1.2" fill="#fff" opacity=".75"/></g></g>`;
  s += `<path d="M-16 -14 H18 V-1 C8 -7 -6 -5 -16 5 Z" fill="url(#${lidShade})"/><path d="M-14 3.6 C-12.6 1.6 -11 2 -10.4 4 Z" fill="#e59a94"/>`;
  if (lid) s += `<path d="M-16 -14 H18 V-2.4 C8 0.6 -4 1.8 -16 3.4 Z" fill="${mix(look.skin, look.shade, 0.42)}"/>`;
  s += '</g>';
  s += lid
    ? `<path d="M-14.4 4 C-4 0.6 6 -0.4 14 -2.6 L18 -2.4 C14.6 0.6 8 2 0 2.8 C-6 3.4 -10 3.8 -14.4 4 Z" fill="${ink}"/>`
    : `<path d="M-14.4 4.2 C-9.8 -9.6 5 -13.8 14.4 -5 C16.6 -5.6 18.4 -7 19.8 -9 C19.4 -5.4 17.4 -2.6 14.6 -1.8 C6 -9.4 -7.4 -7.6 -14.4 4.2 Z" fill="${ink}"/><path d="M12.6 -6.4 C14.8 -8 16 -9.8 16.4 -12 C13.8 -11 12 -9.6 10.4 -7.6 Z M8.4 -8.6 C10 -10.4 10.8 -12.2 10.8 -14.4 C8.6 -13 7 -11.4 6 -9.2 Z M4 -9.6 C5 -11.4 5.4 -13.2 5 -15 C3.2 -13.6 2.2 -11.8 1.8 -9.8 Z M-0.6 -9.4 C-0.2 -11 -0.4 -12.6 -1.2 -14 C-2.4 -12.6 -2.8 -11 -2.6 -9 Z" fill="${ink}"/>`;
  s += line(lid ? 'M-10 -6.4 C-4 -10.4 7 -11 14 -7.4' : 'M-9.4 -10.4 C-3.4 -16 6 -17 14 -12.4', look.shade, 1.1, 'opacity=".8"');
  s += line('M4 7.8 C8.6 6.6 12 3.4 14.6 -1', mix(look.shade, ink, 0.35), 0.8, 'opacity=".7"');
  return s;
}

function closedEye(up: boolean, look: Look): string {
  const ink = mix(look.hair, '#1a1014', 0.75);
  return up
    ? `<path d="M-13.6 4.6 C-8 -8.8 7.4 -10 15.4 1.6 C6.4 -5.2 -5 -4.4 -13.6 4.6 Z" fill="${ink}" stroke="${ink}" stroke-width="1" stroke-linejoin="round"/><path d="M13 -1.4 C16 -1.6 18.4 -2.8 20 -5 C20 -1.6 18.4 1 15.4 1.8 Z M8.6 -5 C11.4 -6.2 13.2 -8 14 -10.4 C14.8 -7.2 13.8 -4.8 11.6 -2.8 Z" fill="${ink}"/>` + line('M-6 8.6 C-1 6 6 6 10.6 8.2', look.shade, 1, 'opacity=".55"')
    : `<path d="M-14 -2.4 C-6 7.4 8 7.6 15.4 -3.6 C9 3 -4.4 3.4 -14 -2.4 Z" fill="${ink}" stroke="${ink}" stroke-width=".9" stroke-linejoin="round"/><path d="M13.4 -1.6 C15.4 0.6 17.6 1.8 20 1.8 C17.6 3.8 14.6 3.4 11.8 0.6 Z M9.4 1.8 C10.6 4.6 12.4 6.4 14.6 7.2 C11.6 8 8.8 6.4 7 3.2 Z M4 3.4 C4.4 6 5.6 8 7.4 9.2 C4.4 9 2.2 7.2 1.4 4 Z M-2 3.4 C-2.2 5.6 -1.4 7.6 0 9 C-2.8 8.2 -4.4 6 -4.4 3 Z" fill="${ink}"/>` + line('M-10 -9 C-3 -13.4 8 -13.8 14 -9.8', look.shade, 1.1, 'opacity=".6"');
}

function mouth(mood: Mood, look: Look): string {
  const deep = mix(look.lips, '#4a1420', 0.3), pale = mix(look.lips, '#fff', 0.55), g = uid(), u = uid();
  const defs = `<defs>${lin(g, [look.lips, mix(look.lips, '#ffb5ae', 0.35)], 0)}${lin(u, [mix(look.lips, '#fff', 0.1), deep], 0)}</defs>`;
  if (mood === 'tired')
    return `${defs}<path d="M-11.6 50.8 C-8 48 -4 46.2 -1.6 47.2 C-0.6 47.6 0.6 47.6 1.6 47.2 C4 46.2 8 48 11.6 50.8 C5 49.8 -5 49.8 -11.6 50.8 Z" fill="url(#${u})"/><path d="M-11.6 50.8 C-5 49.8 5 49.8 11.6 50.8 C7 56.2 -7 56.2 -11.6 50.8 Z" fill="url(#${g})"/>${line('M-14 52.4 C-13.4 51.6 -12.6 51 -11.6 50.8 M14 52.4 C13.4 51.6 12.6 51 11.6 50.8', look.shade, 1.2)}`;
  if (mood === 'calm')
    return `${defs}<path d="M-14.6 45 C-9.6 44.4 -4.6 42 -1.9 43.2 C-0.7 43.8 0.7 43.8 1.9 43.2 C4.6 42 9.6 44.4 14.6 45 C8 48.8 -8 48.8 -14.6 45 Z" fill="url(#${u})"/><path d="M-14.6 45 C-7 48.6 7 48.6 14.6 45 C9.6 55.4 -9.6 55.4 -14.6 45 Z" fill="url(#${g})"/><ellipse cx="-1" cy="51" rx="5" ry="1.2" fill="${pale}" opacity=".75"/>` +
      line('M-17 43.4 C-16.4 44.4 -15.6 45 -14.6 45 M17 43.4 C16.4 44.4 15.6 45 14.6 45', look.shade, 1.2);
  const id = uid(), t = uid(), wide = mood === 'glow' ? 1.07 : 1;
  const inner = 'M-17.6 42.6 C-10 43.6 -5 43.4 0 44 C5 43.4 10 43.6 17.6 42.6 C13.4 56.6 -13.4 56.6 -17.6 42.6 Z';
  return `${defs}<defs>${lin(t, ['#e9dcd8', '#fff', '#fff'], 0)}<clipPath id="${id}"><path d="${inner}"/></clipPath></defs><g transform="translate(0 47) scale(${wide}) translate(0 -47)">` +
    `<path d="M-20.6 41.4 C-13 41 -5.6 38.4 -2.1 39.8 C-0.8 40.4 0.8 40.4 2.1 39.8 C5.6 38.4 13 41 20.6 41.4 C12 45 -12 45 -20.6 41.4 Z" fill="url(#${u})"/><path d="M-20.6 41.4 C-17 60.6 17 60.6 20.6 41.4 C14 47 -14 47 -20.6 41.4 Z" fill="url(#${g})"/>` +
    `<path d="${inner}" fill="#6e1f2c"/><g clip-path="url(#${id})"><path d="M-19 40 H19 V46.4 C11 52.6 -11 52.6 -19 46.4 Z" fill="url(#${t})"/>${line('M0 43 V51 M-5.6 43 V50.6 M5.6 43 V50.6 M-10.6 43 V49.4 M10.6 43 V49.4', '#d9c6c2', 0.5, 'opacity=".7"')}<ellipse cy="57" rx="8.4" ry="3.6" fill="#d9707a"/></g>` +
    `<ellipse cx="-1" cy="54.5" rx="6" ry=".8" fill="${pale}" opacity=".7"/></g>` +
    line('M-23.6 39 C-23.4 40.6 -22.4 41.6 -20.8 41.6 M23.6 39 C23.4 40.6 22.4 41.6 20.8 41.6', look.shade, 1.2, 'opacity=".8"');
}

function nose(look: Look): string {
  const s = look.shade, side = uid(), dark = mix(s, '#3a1512', 0.35);
  return `<defs>${lin(side, [s, s], 1, [0.34, 0])}</defs><path d="M-3.4 -8 C-4.6 4 -6.6 14 -9.6 21 C-10.6 25.6 -7 28 -4 26.6 C-2 18 -1.6 4 -3.4 -8 Z" fill="url(#${side})"/>` +
    line('M-9.2 21.4 C-10.6 25.4 -8 28 -5 26.8 M9.2 21.4 C10.6 25.4 8 28 5 26.8', s, 1.2, 'opacity=".75"') + line('M-4.6 27 C-2 29.4 2 29.4 4.6 27', mix(s, dark, 0.4), 1.3, 'opacity=".85"') +
    `<ellipse cx="-4.6" cy="26.3" rx="1.7" ry=".9" fill="${dark}" opacity=".55"/><ellipse cx="4.6" cy="26.3" rx="1.7" ry=".9" fill="${dark}" opacity=".55"/><ellipse cx=".8" cy="20.4" rx="2.6" ry="2" fill="#fff" opacity=".38"/>`;
}

function brow(mood: Mood, look: Look): string {
  const color = look.style === 'bun' ? mix(look.hair, '#5a3520', 0.45) : mix(look.hair, '#2a1a18', 0.4), g = uid();
  const angle = mood === 'tired' ? 9 : mood === 'calm' ? 3 : -1, y = mood === 'glow' ? -3 : mood === 'tired' ? 3 : -0.5;
  let hairs = '';
  for (let k = 0; k < 13; k++) hairs += `M${(-13 + k * 2.1).toFixed(1)} ${(1 - Math.sin(k / 4) * 3.4).toFixed(1)}l${(1.4 + k * 0.2).toFixed(1)} ${(-3.8 + k * 0.2).toFixed(1)}`;
  return `<g transform="translate(24 ${-20 + y}) rotate(${angle}) scale(1 ${look.style === 'long' ? 1.15 : 0.95})"><defs>${lin(g, [color, color], 1, [0.45, 1])}</defs><path d="M-14.4 1.8 C-15 -1.6 -12.8 -4 -8 -5 C1 -7 11 -6.2 18.6 1.6 C10.6 -2.4 2.6 -2.6 -4.6 -0.6 C-8.6 0.6 -11.6 2 -14.4 1.8 Z" fill="url(#${g})"/>${line(hairs, color, 0.7, 'opacity=".7"')}</g>`;
}

/** Spots, dullness and dark circles that the glow-up game washes away. */
export function dullness(look: Look): string {
  const s = look.shade, a = uid(), red = mix(s, '#c2453f', 0.35);
  const spots = [[-34, 28, 2.6], [-28, 35, 1.8], [35, 32, 2.9], [27, 26, 1.7], [18, -37, 2.2], [-13, -41, 2], [10, 63, 2.1], [30, -27, 1.6]];
  return `<defs>${rad(a, [s, s], [0.5, 0])}</defs><path d="${faceShape(look)}" fill="#8b7f86" opacity=".17"/>` +
    `<ellipse cx="-23" cy="13" rx="17" ry="8" fill="url(#${a})"/><ellipse cx="23" cy="13" rx="17" ry="8" fill="url(#${a})"/>` +
    line('M-33 14.6 C-28 18.4 -20 18.4 -14 15 M33 14.6 C28 18.4 20 18.4 14 15', s, 1.2, 'opacity=".6"') +
    spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${red}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${red}" opacity=".55"/>`).join('');
}

/** Dewy highlights of rested skin. */
export function sheen(strength = 1): string {
  const g = uid();
  return `<defs>${rad(g, ['#fff', '#fff'], [0.85, 0])}</defs><g fill="url(#${g})" opacity="${strength}"><ellipse cx="-33" cy="15" rx="13" ry="6" transform="rotate(-28 -33 15)"/><ellipse cx="33" cy="15" rx="13" ry="6" transform="rotate(28 33 15)" opacity=".8"/><ellipse cx="-3" cy="-36" rx="24" ry="9" opacity=".65"/><ellipse cx="0" cy="10" rx="2.6" ry="15" opacity=".7"/><ellipse cy="66" rx="8" ry="4" opacity=".55"/><ellipse cx="0" cy="36.5" rx="4" ry="2" opacity=".6"/></g>`;
}

/* ---------- Portrait ---------- */

const NECKLINES: Record<Neckline, string> = {
  scoop: 'C42 134 -42 134 -61 101.6', vee: 'C42 110 14 134 0 141 C-14 134 -42 110 -61 101.6', boat: 'C34 117 -34 117 -61 101.6',
};

/** A portrait in layers, so games can paint between the skin and the features. Head centre 0,0; shoulders at y 152. */
export function portrait(mood: Mood, look: Look, blouse = '') {
  const { skin, shade, top, style } = look, dark = style === 'curls';
  const sg = uid(), sides = uid(), bg = uid(), tg = uid(), clip = uid(), neck = uid(), chin = uid(), lidTint = uid(), rim = uid();
  const shape = faceShape(look), hair = hairArt(look);
  const defs = `<defs>${rad(sg, [mix(skin, '#fff1e0', dark ? 0.2 : 0.42), skin, mix(skin, shade, 0.34)], undefined, '44% 38% 70%')}${rad(bg, [dark ? '#d9483f' : '#ee6f68', dark ? '#d9483f' : '#ee6f68'], [dark ? 0.34 : 0.36, 0])}` +
    `<linearGradient id="${sides}"><stop offset="0" stop-color="${shade}" stop-opacity=".42"/><stop offset=".2" stop-color="${shade}" stop-opacity="0"/><stop offset=".78" stop-color="${shade}" stop-opacity="0"/><stop offset="1" stop-color="${shade}" stop-opacity=".62"/></linearGradient>` +
    `${lin(tg, [mix(top, '#ffffff', 0.3), top, mix(top, '#7a4a4a', 0.22)], 0.25)}${lin(neck, [mix(skin, shade, 0.3), mix(skin, shade, 0.08), mix(skin, shade, 0.2)], 0)}${lin(chin, [shade, shade], 0, [0.85, 0])}${rad(lidTint, [mix(shade, look.lips, 0.35), shade], [0.5, 0])}${lin(rim, ['#fff', '#fff'], 1, [0.5, 0])}<clipPath id="${clip}"><path d="${shape}"/></clipPath>${hair.defs}</defs>`;

  const body = `<path d="M-16.5 40 V78 C-17 91 -34 96 -58 101 C-79 106 -88 122 -90 152 H90 C88 122 79 106 58 101 C34 96 17 91 16.5 78 V40 Z" fill="url(#${neck})"/>` +
    `<path d="M-16.5 58 H16.5 V80 C15 90 6 97 -3 99 C-11 93 -16 86 -16.5 78 Z" fill="url(#${chin})"/>` +
    line('M-34 107 C-22 103 -9 105 -4 112 M34 107 C22 103 9 105 4 112', shade, 1.3, 'opacity=".55"') + line('M-13 84 C-11 94 -8 102 -4 108 M13 84 C11 94 8 102 4 108', shade, 1.1, 'opacity=".28"') +
    `<path d="M-61 101.6 C-82 106 -92 122 -93 153 H93 C92 122 82 106 61 101.6 ${NECKLINES[look.neckline]} Z" fill="url(#${tg})"/>` +
    (blouse || line(`M61 101.6 ${NECKLINES[look.neckline]}`, mix(top, '#fff', 0.4), 2.4) + line(`M61 101.6 ${NECKLINES[look.neckline]}`, mix(top, '#6a3a3a', 0.3), 0.7, 'transform="translate(0 2.6)"') +
      line('M-66 153 C-68 142 -72 134 -76 128 M66 153 C68 142 72 134 76 128 M-40 153 C-38 146 -34 141 -28 138 M44 153 C40 147 36 143 30 141', mix(top, '#6a3a3a', 0.35), 1.3, 'opacity=".45"'));

  const ears = style === 'bun' || dark ? mirror(`<path d="M51 -5 C61 -13 67 -1 61.4 11 C58.4 18 52 18 50 13 Z" fill="${mix(skin, shade, 0.26)}"/>${line('M54.6 0 C60.4 -3 60.4 5 56 8.6', shade, 1.2)}`) : '';
  const blush = mood === 'tired' ? '' : `<ellipse cx="-34" cy="22" rx="20" ry="14" fill="url(#${bg})"/><ellipse cx="34" cy="22" rx="20" ry="14" fill="url(#${bg})"/><ellipse cy="22" rx="10" ry="7" fill="url(#${bg})" opacity=".5"/>`;
  let freckles = '';
  if (look.freckles) for (let k = 0; k < 26; k++) freckles += `<circle cx="${((scatter(k) - 0.5) * 78).toFixed(1)}" cy="${(13 + scatter(k + 50) * 14).toFixed(1)}" r="${(0.5 + scatter(k + 90) * 0.6).toFixed(2)}"/>`;
  const skinArt = `${ears}<path d="${shape}" fill="url(#${sg})"/><g clip-path="url(#${clip})"><rect x="-54" y="-70" width="108" height="150" fill="url(#${sides})"/>${[8, 6.4, 4.8, 3.4, 2, 1].map((d) => `<path d="${hair.shape}" transform="translate(${d / 3} ${d})" fill="${shade}" opacity=".15"/>`).join('')}` +
    `<ellipse cx="-24" cy="-3" rx="20" ry="13" fill="url(#${lidTint})"/><ellipse cx="24" cy="-3" rx="20" ry="13" fill="url(#${lidTint})"/><ellipse cy="60.5" rx="8" ry="2.4" fill="${shade}" opacity=".13"/>${blush}${freckles ? `<g fill="${shade}" opacity=".7">${freckles}</g>` : ''}</g>`;

  const eye = (side: 1 | -1) => (mood === 'glow' ? closedEye(true, look) : mood === 'calm' ? closedEye(false, look) : openEye(side, look, mood === 'tired'));
  const eyes = `<g class="${mood === 'happy' ? 'a-blink' : ''}"><g transform="translate(24 3) scale(1.06)">${eye(1)}</g><g transform="translate(-24 3) scale(-1.06 1.06)">${eye(-1)}</g></g>`;
  const features = nose(look) + mouth(mood, look) + mirror(brow(mood, look)) + eyes;

  const jewel = dark ? mirror('<circle cx="60" cy="28" r="10" fill="none" stroke="#b98a30" stroke-width="2.6"/><path d="M52 23 A10 10 0 0 1 60 18" fill="none" stroke="#fff0c0" stroke-width="1.6" stroke-linecap="round"/>')
    : style === 'bun' ? mirror('<circle cx="58" cy="19" r="3.4" fill="#fffaf2" stroke="#d1a146" stroke-width="1"/><circle cx="57" cy="18" r="1.1" fill="#fff"/>') : '';
  const wisps = style === 'bun' ? mirror(line('M-51 -14 C-60 6 -50 20 -57 40 M-49 -20 C-62 0 -56 14 -62 28', look.hair, 1.8) + line('M-50 -16 C-59 4 -51 18 -57 36', look.shine, 0.7, 'opacity=".8"')) : '';
  return { defs, back: hair.back, body, skin: skinArt, features, front: hair.front + wisps + jewel };
}

const head = (look: Look, art: string) => `<g class="a-head"><g transform="rotate(${look.tilt} 0 84)">${art}</g></g>`;

export function face(mood: Mood, look: Look): string {
  const p = portrait(mood, look);
  return `${p.defs}${head(look, p.back)}${p.body}${head(look, p.skin + (mood === 'tired' ? dullness(look) : sheen((mood === 'glow' ? 0.8 : 0.4) * (look.style === 'curls' ? 0.6 : 1))) + p.features + p.front)}`;
}

/** Sylwia's white blouse with a lace edge and a fine necklace. */
function blouse(): string {
  let lace = '', holes = '', dots = '';
  for (let k = 0; k <= 20; k++) {
    const t = k / 20, u = 1 - t;
    const x = u ** 3 * -61 + 3 * u * u * t * -42 + 3 * u * t * t * 42 + t ** 3 * 61;
    const y = u ** 3 * 101.6 + 3 * u * u * t * 134 + 3 * u * t * t * 134 + t ** 3 * 101.6;
    lace += `<circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="4.6"/>`;
    holes += `<circle cx="${x.toFixed(1)}" cy="${(y + 4.4).toFixed(1)}" r="1.1"/>`;
  }
  for (let k = 0; k < 9; k++) {
    const x = -72 + k * 18 + (scatter(k) - 0.5) * 6, y = 138 + scatter(k + 20) * 8 - Math.abs(x) * 0.08;
    for (let i = 0; i < 5; i++) dots += `<ellipse cx="${x.toFixed(1)}" cy="${(y - 2.6).toFixed(1)}" rx="1.5" ry="2.6" transform="rotate(${i * 72} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return line('M-62 122 C-56 134 -56 144 -58 153 M-34 134 C-31 141 -31 147 -33 153 M34 134 C31 141 31 147 33 153', '#dcc6bd', 1.4) + `<g fill="#f3e2da">${dots}</g><g fill="#fffdfb" stroke="#e6cfc5" stroke-width=".8">${lace}</g><g fill="#e2c8bd">${holes}</g>` +
    line('M-20 92 C-12 113 12 113 20 92', '#c99a3c', 1) + '<path d="M0 107 C0.8 110.6 2.2 111.8 5.4 112.8 C2.2 113.8 0.8 115 0 118.6 C-0.8 115 -2.2 113.8 -5.4 112.8 C-2.2 111.8 -0.8 110.6 0 107 Z" fill="#dcae52"/>';
}

/** Cartoon Sylwia. With `brushes` she holds her three brushes. */
export function host(brushes = false, mood: Mood = 'happy'): string {
  const p = portrait(mood, SYLWIA, blouse());
  let s = `${p.defs}${head(SYLWIA, p.back)}${p.body}${head(SYLWIA, p.skin + sheen(0.5) + p.features + p.front)}`;
  if (brushes) {
    const metal = uid(), handle = uid(), sleeve = uid(), arm = uid(), finger = uid();
    const b = (a: number, c: string, i: number) => {
      const g = uid();
      let hairs = '';
      for (let k = 0; k < 9; k++) hairs += `M${(-4.4 + k * 1.1).toFixed(1)} -61 C${(-13 + k * 3.25).toFixed(1)} -74 ${(-10 + k * 2.5).toFixed(1)} -86 ${(-4 + k).toFixed(1)} -94`;
      return `<g transform="rotate(${a})"><defs>${lin(g, [mix(c, '#ffffff', 0.55), c, mix(c, '#3a2020', 0.3)], 0)}</defs><g class="a-brush" style="animation-delay:${-i * 0.7}s"><path d="M-2.6 6 L-4 -46 H4 L2.6 6 Z" fill="url(#${handle})"/><path d="M-5.6 -46 L-6.4 -61 H6.4 L5.6 -46 Z" fill="url(#${metal})"/>${line('M-5.8 -50 H5.8 M-6 -56 H6', '#8f6a22', 0.6, 'opacity=".7"')}<path d="M-6 -61 C-17 -75 -13 -92 0 -97 C13 -92 17 -75 6 -61 Z" fill="url(#${g})"/>${line(hairs, mix(c, '#3a2020', 0.35), 0.6, 'opacity=".5"')}</g></g>`;
    };
    const sk = SYLWIA.skin, sh = SYLWIA.shade;
    const digit = (x: number, y: number, w: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="0" y="-4.3" width="${w}" height="8.6" rx="4.3" fill="url(#${finger})"/>${line(`M3 4 H${w - 5}`, sh, 0.9, 'opacity=".65"')}<rect x="${w - 7.4}" y="-2.7" width="6.4" height="4.9" rx="2.4" fill="#e2868c"/><rect x="${w - 6.4}" y="-2" width="3.4" height="1.2" rx=".6" fill="#fff" opacity=".7"/></g>`;
    s += `<defs>${lin(metal, ['#a87a28', '#fff0bd', '#d6a746', '#8f6a22'], 1)}${lin(handle, ['#5a4c53', '#1d181b', '#3a3036'], 1)}${lin(sleeve, ['#ffffff', '#efdcd3'], 0.4)}${lin(arm, [mix(sk, sh, 0.12), mix(sk, sh, 0.5)], 1)}${lin(finger, [mix(sk, '#fff', 0.3), sk, mix(sk, sh, 0.42)], 0)}</defs>`;
    s += `<path d="M-107 90 C-109 104 -107 116 -110 128 L-80 128 C-80 114 -78 104 -78 92 Z" fill="url(#${arm})"/><path d="M-56 153 C-66 146 -74 134 -76 120 C-88 114 -106 116 -114 124 C-119 136 -116 146 -112 153 Z" fill="url(#${sleeve})"/>${line('M-100 128 C-102 138 -100 146 -96 153 M-88 126 C-88 138 -84 146 -78 153', '#e2cdc3', 1.3)}`;
    s += [0, 1, 2, 3, 4].map((k) => `<circle cx="${-112 + k * 9}" cy="${123.4 - Math.sin((k / 4) * 3.14) * 4.6}" r="5" fill="#fffdfb" stroke="#e6cfc5" stroke-width=".8"/>`).join('');
    s += `<g transform="translate(-94 98)">${b(-27, C.coral, 0)}${b(-1, '#fff3ea', 1)}${b(25, C.teal, 2)}<path d="M-15 -14 C-19 -4 -18 8 -13 14 C-6 18 6 17 12 12 L10 -14 C2 -18 -10 -18 -15 -14 Z" fill="${mix(sk, sh, 0.16)}"/>${digit(-15, -11.4, 33, -4)}${digit(-16.4, -3.4, 35, 0)}${digit(-15.6, 4.6, 32.4, 3)}${digit(-13.4, 12, 26.4, 7)}</g>`;
  }
  return s;
}
