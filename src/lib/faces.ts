/** The people of the site: cartoon Sylwia and the four companions. Everything returns SVG markup. */
import { C, lin, mix, rad, uid } from './paint';

export type Hair = 'waves' | 'curls' | 'bun' | 'bob' | 'long';
export interface Look { skin: string; shade: string; hair: string; top: string; iris: string; lips: string; style: Hair; freckles?: boolean }
/** tired: heavy lids. happy: open eyes. glow: laughing eyes. calm: eyes closed, soft smile. */
export type Mood = 'tired' | 'happy' | 'glow' | 'calm';

export const COMPANIONS: { id: string; name: string; acc: string; look: Look }[] = [
  { id: 'roza', name: 'Róża', acc: 'Różę', look: { skin: '#f0b893', shade: '#cf8562', hair: '#8c3a22', top: '#e8998b', iris: '#5f7d4e', lips: '#c65a55', style: 'waves', freckles: true } },
  { id: 'kaja', name: 'Kaja', acc: 'Kaję', look: { skin: '#9a5f40', shade: '#6e3d26', hair: '#2a1820', top: '#f3cf7d', iris: '#4a2a1a', lips: '#a2444a', style: 'curls' } },
  { id: 'mila', name: 'Miła', acc: 'Miłę', look: { skin: '#ffdcc8', shade: '#e8a98d', hair: '#dc9f48', top: '#3d6a66', iris: '#4f86a0', lips: '#d9707a', style: 'bun' } },
  { id: 'iga', name: 'Iga', acc: 'Igę', look: { skin: '#e3a479', shade: '#b97548', hair: '#33406b', top: '#a9d0c9', iris: '#5b4032', lips: '#b9525a', style: 'bob' } },
];

const SYLWIA: Look = { skin: '#f9d3ba', shade: '#d99a7c', hair: '#2a1e27', top: '#ffffff', iris: '#4b2c20', lips: '#c4505a', style: 'long' };

/** Outline of the face, also used to clip things painted on the skin. */
export const FACE = 'M-54 -14 C-57 -72 57 -72 54 -14 C54 12 50 34 36 52 C25 66 13 74 0 74 C-13 74 -25 66 -36 52 C-50 34 -54 12 -54 -14 Z';

const line = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const mirror = (s: string) => s + `<g transform="scale(-1 1)">${s}</g>`;

interface HairArt { back: string; front: string; strands: string }

function curls(): HairArt {
  const c = (x: number, y: number, r: number) => `M${(x - r).toFixed(1)} ${y.toFixed(1)} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0 Z`;
  let back = 'M-66 -30 C-60 -100 60 -100 66 -30 L70 30 H-70 Z ', front = 'M-60 2 C-74 -92 74 -92 60 2 C54 -14 52 -30 40 -46 C16 -56 -16 -56 -40 -46 C-52 -30 -54 -14 -60 2 Z ', strands = '';
  for (let k = 0; k <= 14; k++) {
    const a = ((208 - k * 16.9) * Math.PI) / 180;
    const x = Math.cos(a) * 74, y = -20 - Math.sin(a) * 72;
    back += c(x, y, k % 2 ? 23 : 20) + ' ';
    strands += `M${(x - 9).toFixed(1)} ${(y + 3).toFixed(1)} c0 -13 17 -13 17 -1 c0 8 -10 8 -10 1 `;
  }
  for (let k = 0; k <= 8; k++) {
    const a = ((178 - k * 22) * Math.PI) / 180;
    front += c(Math.cos(a) * 52, -16 - Math.sin(a) * 45, k % 2 ? 14 : 12) + ' ';
  }
  return { back, front, strands };
}

const HAIR: Record<Hair, HairArt> = {
  waves: {
    back: 'M-60 -20 C-72 -108 74 -110 64 -18 C66 4 82 14 78 40 C76 56 90 70 78 90 C68 110 46 112 30 104 L-30 104 C-46 112 -68 108 -78 90 C-90 70 -74 56 -78 40 C-82 14 -64 4 -60 -20 Z',
    front: 'M18 -80 C-32 -94 -70 -62 -62 -8 C-61 10 -74 20 -72 40 C-71 54 -78 62 -70 76 C-54 66 -60 50 -56 38 C-52 22 -56 6 -50 -12 C-42 -38 -4 -40 18 -80 Z M16 -80 C54 -88 72 -54 63 -8 C63 10 76 20 73 40 C71 54 79 62 71 76 C55 66 61 50 57 38 C53 22 57 4 50 -14 C44 -34 28 -46 16 -80 Z',
    strands: 'M-54 -30 C-46 -58 -20 -66 4 -76 M-66 26 C-70 44 -68 54 -69 64 M-57 -4 C-58 10 -66 22 -66 34 M57 -28 C52 -50 40 -64 26 -76 M67 28 C70 44 68 54 70 64 M59 -4 C60 10 68 22 67 34',
  },
  curls: curls(),
  bun: {
    back: 'M-28 -92 C-32 -128 32 -128 28 -92 C34 -80 20 -68 0 -68 C-20 -68 -34 -80 -28 -92 Z M-60 -14 C-70 -96 70 -96 60 -14 C60 14 54 30 46 40 H-46 C-54 30 -60 14 -60 -14 Z',
    front: 'M1 -80 C-44 -90 -68 -56 -60 -10 C-60 8 -64 22 -58 38 C-52 26 -54 8 -52 -4 C-46 -30 -10 -38 1 -80 Z M-1 -80 C44 -90 68 -56 60 -10 C60 8 64 22 58 38 C52 26 54 8 52 -4 C46 -30 10 -38 -1 -80 Z',
    strands: 'M-20 -98 C-14 -114 10 -118 20 -104 M-14 -86 C-2 -98 14 -96 22 -88 M-53 -24 C-46 -54 -20 -60 -6 -74 M-57 -30 C-52 -58 -34 -72 -16 -78 M53 -24 C46 -54 20 -60 6 -74 M57 -30 C52 -58 34 -72 16 -78',
  },
  bob: {
    back: 'M-62 -14 C-72 -100 72 -100 62 -14 C64 14 72 42 72 62 C72 74 52 78 40 74 L-40 74 C-52 78 -72 74 -72 62 C-72 42 -64 14 -62 -14 Z',
    front: 'M-64 10 C-78 -100 78 -100 64 10 C65 30 71 46 70 66 C58 62 53 44 53 22 C53 4 53 -10 49 -27 C30 -21 -30 -21 -49 -27 C-53 -10 -53 4 -53 22 C-53 44 -58 62 -70 66 C-71 46 -65 30 -64 10 Z',
    strands: 'M-36 -28 C-36 -48 -26 -66 -10 -77 M-14 -26 C-14 -46 -8 -62 0 -76 M10 -26 C11 -46 8 -62 4 -76 M34 -28 C34 -48 26 -66 12 -77 M-59 -4 C-59 16 -64 34 -65 52 M59 -4 C59 16 64 34 65 52',
  },
  long: {
    back: 'M-58 -10 C-76 -104 82 -110 74 -4 C76 56 100 96 98 152 H-66 C-80 108 -58 60 -58 -10 Z',
    front: 'M10 -82 C-46 -90 -68 -50 -60 2 C-58 36 -66 62 -58 92 C-46 72 -50 40 -51 8 C-52 -26 -20 -46 10 -82 Z M6 -82 C62 -96 78 -50 72 4 C74 60 98 98 92 152 H36 C58 108 60 46 53 -4 C48 -36 26 -50 6 -82 Z',
    strands: 'M-56 -14 C-54 -46 -32 -64 -8 -76 M-55 14 C-55 38 -60 54 -58 72 M24 -72 C60 -56 62 -20 64 14 C67 66 84 104 76 150 M34 -78 C70 -62 68 -10 70 20 C74 68 92 106 87 150 M58 60 C64 92 58 124 48 150 M12 -76 C46 -54 54 -30 57 4',
  },
};

/** An open eye with its outer corner on the right; mirrored for the other side. */
function openEye(side: 1 | -1, look: Look, lid: boolean): string {
  const id = uid(), ink = mix(look.hair, '#1c1216', 0.6), white = uid(), iris = uid();
  const almond = 'M-13 3 C-9 -8 6 -11 14 -3 C10 7 -6 9.5 -13 3 Z';
  let s = `<defs><clipPath id="${id}"><path d="${almond}"/></clipPath>${lin(white, ['#e6d8d8', '#fff'], 0.45)}${rad(iris, [mix(look.iris, '#ffffff', 0.35), look.iris, mix(look.iris, '#000000', 0.5)])}</defs>`;
  s += `<path d="${almond}" fill="url(#${white})"/><g clip-path="url(#${id})">`;
  // The left eye is mirrored; undo that outside the gaze group, so both pupils look the same way.
  s += `<g transform="scale(${side} 1)"><g class="a-gaze"><circle cx="${side}" cy="-1" r="8" fill="url(#${iris})"/><circle cx="${side}" cy="-1" r="3.8" fill="#170e12"/><circle cx="${side + 2.6}" cy="-4" r="2.3" fill="#fff"/><circle cx="${side - 2.8}" cy="2.4" r="1.1" fill="#fff" opacity=".8"/></g></g>`;
  if (lid) s += `<path d="M-16 -14 H18 V-2.6 C8 0.2 -4 1.4 -16 3 Z" fill="${mix(look.skin, look.shade, 0.55)}"/>`;
  s += '</g>';
  s += lid
    ? `<path d="M-14 3.4 C-4 0.2 6 -0.8 14 -3 L18.5 -3.6 C15 0 8 1.6 0 2.4 C-6 3 -10 3.4 -14 3.4 Z" fill="${ink}"/>`
    : `<path d="M-14 3.4 C-9.5 -9.5 5 -13.6 14 -5 L20.5 -9.5 C19 -4.6 17 -2 14 -1.4 C6 -8.8 -7 -7 -14 3.4 Z" fill="${ink}"/>` + line('M10.6 -8 L14.2 -11.6', ink, 1.6);
  s += line(lid ? 'M-10 -6 C-4 -10 7 -10.6 14 -7' : 'M-9 -10.6 C-3 -15.4 7 -16 15 -11', look.shade, 1.5, 'opacity=".75"');
  s += line('M-6 9 C0 10.4 7 8.6 11 4.6', look.shade, 1.3, 'opacity=".7"');
  return s;
}

function closedEye(up: boolean, look: Look): string {
  const ink = mix(look.hair, '#1c1216', 0.6);
  return up
    ? `<path d="M-13 4 C-8 -9 7 -10.5 15 1 C6 -5.6 -5 -4.6 -13 4 Z" fill="${ink}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` + line('M14.6 0.6 L19.6 -1.6 M11.4 -3 L15.4 -7', ink, 1.8)
    : `<path d="M-13 -2 C-6 7.6 8 7.6 15 -3 C9 3.4 -4 3.6 -13 -2 Z" fill="${ink}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` + line('M14 -1.6 L18.6 1.6 M10.4 2.2 L13.6 6.4 M5.4 4.6 L7 8.8', ink, 1.8) + line('M-10 -8 C-3 -12 8 -12.4 14 -8.6', look.shade, 1.5, 'opacity=".6"');
}

function mouth(mood: Mood, look: Look): string {
  const dark = mix(look.lips, '#3a0f18', 0.45), light = mix(look.lips, '#ffffff', 0.4);
  if (mood === 'tired')
    return `<path d="M-12 50.6 C-8 47.4 -4 45.6 -1.6 46.8 C-0.6 47.2 0.6 47.2 1.6 46.8 C4 45.6 8 47.4 12 50.6 C5 49 -5 49 -12 50.6 Z" fill="${dark}"/><path d="M-12 50.6 C-5 49 5 49 12 50.6 C7 56 -7 56 -12 50.6 Z" fill="${look.lips}"/>`;
  if (mood === 'calm')
    return `<path d="M-14.5 45 C-9 44.6 -4 42.4 -1.8 43.6 C-0.6 44.2 0.6 44.2 1.8 43.6 C4 42.4 9 44.6 14.5 45 C8 49.4 -8 49.4 -14.5 45 Z" fill="${dark}"/><path d="M-14.5 45 C-7 49 7 49 14.5 45 C9 56 -9 56 -14.5 45 Z" fill="${look.lips}"/>` +
      line('M-4 52.2 C-1.4 53 1.4 53 4 52.2', light, 1.6) + line('M-17.5 43 C-16.6 44.4 -16 45 -14.5 45 M17.5 43 C16.6 44.4 16 45 14.5 45', look.shade, 1.6);
  const id = uid(), wide = mood === 'glow' ? 1.08 : 1;
  const inner = 'M-17.5 42 C-8 45.6 8 45.6 17.5 42 C13 58 -13 58 -17.5 42 Z';
  return `<g transform="translate(0 47) scale(${wide}) translate(0 -47)"><path d="M-21 40.6 C-12 39.8 -5 38.4 -2 39.8 C-0.8 40.3 0.8 40.3 2 39.8 C5 38.4 12 39.8 21 40.6 C16 63 -16 63 -21 40.6 Z" fill="${look.lips}"/>` +
    `<clipPath id="${id}"><path d="${inner}"/></clipPath><path d="${inner}" fill="${dark}"/><g clip-path="url(#${id})"><path d="M-19 38 H19 V46 C10 51.4 -10 51.4 -19 46 Z" fill="#fff"/><ellipse cy="57.5" rx="8" ry="4" fill="${mix(look.lips, '#ff9a9a', 0.5)}"/></g>` +
    line('M-6 58.4 C-2 59.6 2 59.6 6 58.4', light, 1.6, 'opacity=".8"') + '</g>' +
    line('M-24.4 37.6 C-24.2 39.6 -23 41 -21 41 M24.4 37.6 C24.2 39.6 23 41 21 41', look.shade, 1.7);
}

/** Spots, dullness and dark circles that the glow-up game washes away. */
export function dullness(look: Look): string {
  const s = look.shade, a = uid();
  const spots = [[-34, 27, 3.4], [-28, 34, 2.4], [35, 31, 3.8], [27, 25, 2.2], [20, -36, 3], [-14, -40, 2.6], [9, 64, 2.8], [-40, 12, 2.2], [31, -26, 2]];
  return `<defs>${rad(a, [s, s], [0.42, 0])}</defs><path d="${FACE}" fill="#8b7f86" opacity=".2"/>` +
    `<ellipse cx="-24" cy="14" rx="17" ry="9" fill="url(#${a})"/><ellipse cx="24" cy="14" rx="17" ry="9" fill="url(#${a})"/>` +
    line('M-34 14 C-28 18.6 -20 18.4 -14 14.6 M34 14 C28 18.6 20 18.4 14 14.6', s, 1.8, 'opacity=".7"') +
    spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mix(s, '#c2453f', 0.25)}" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="${mix(s, '#c2453f', 0.4)}" opacity=".45"/>`).join('');
}

/** Dewy highlights of rested skin. */
export function sheen(strength = 1): string {
  return `<g fill="#fff" opacity="${strength}"><ellipse cx="-33" cy="17" rx="8" ry="3.6" transform="rotate(-24 -33 17)" opacity=".6"/><ellipse cx="34" cy="17" rx="8" ry="3.6" transform="rotate(24 34 17)" opacity=".5"/><ellipse cx="-6" cy="-36" rx="17" ry="4.6" transform="rotate(-6 -6 -36)" opacity=".4"/><path d="M-1.6 4 C-2.6 11 -2.4 17 -1.4 21 C0.4 21 1.4 19 1.2 16 C1 11 0.6 8 0.4 4 Z" opacity=".5"/><ellipse cy="67" rx="6" ry="2.2" opacity=".4"/></g>`;
}

/** A portrait in layers, so games can paint between the skin and the features. Head centre 0,0; shoulders at y 150. */
export function portrait(mood: Mood, look: Look, blouse = '') {
  const { skin, shade, hair, top, style } = look;
  const hg = uid(), sg = uid(), bg = uid(), tg = uid(), chin = uid(), neck = uid();
  const h = HAIR[style], shine = mix(hair, '#ffb48c', hair === SYLWIA.hair || style === 'curls' ? 0.28 : 0.38);
  const defs = `<defs>${lin(hg, [mix(hair, '#ffffff', 0.1), hair, mix(hair, '#000000', 0.28)], 0)}${rad(sg, [mix(skin, '#ffe9d2', style === 'curls' ? 0.16 : 0.4), skin, mix(skin, shade, 0.42)], [1, 1, 1], '42% 36% 72%')}` +
    `${rad(bg, ['#e8635f', '#e8635f'], [style === 'curls' ? 0.42 : 0.34, 0])}${lin(tg, [mix(top, '#ffffff', 0.25), mix(top, '#7a4a4a', 0.12)], 0)}${lin(chin, [shade, mix(skin, shade, 0.35)], 0)}<clipPath id="${neck}"><path d="M-17 40 H17 V88 C24 96 40 98 52 101 C40 128 -40 128 -52 101 C-40 98 -24 96 -17 88 Z"/></clipPath></defs>`;
  const strands = line(h.strands, shine, style === 'curls' ? 2 : 1.9, 'opacity=".55"');
  const back = `<path d="${h.back}" fill="url(#${hg})"/>${style === 'curls' ? strands : ''}`;
  const body = `<path d="M-90 152 C-90 112 -66 101 -34 96 C-14 118 14 118 34 96 C66 101 90 112 90 152 Z" fill="url(#${tg})"/>` +
    `<g clip-path="url(#${neck})"><rect x="-60" y="36" width="120" height="100" fill="${mix(skin, shade, 0.12)}"/><path d="M-40 36 H40 V72 C22 92 -22 92 -40 72 Z" fill="url(#${chin})" opacity=".75"/>${line('M-26 106 C-16 104 -8 106 -4 111 M26 106 C16 104 8 106 4 111', shade, 1.8, 'opacity=".6"')}</g>` +
    (blouse || line('M-52 101 C-34 128 34 128 52 101', mix(top, '#7a4a4a', 0.3), 2.4, 'opacity=".6"'));
  const ears = mirror(`<path d="M52 -4 C62 -12 67 0 61 12 C58 19 52 19 50 14 Z" fill="${mix(skin, shade, 0.3)}"/>${line('M55 1 C60 -1 60 6 56 9', shade, 1.6)}`);
  const blush = mood === 'tired' ? '' : `<ellipse cx="-34" cy="24" rx="17" ry="12" fill="url(#${bg})"/><ellipse cx="34" cy="24" rx="17" ry="12" fill="url(#${bg})"/>`;
  const freckles = look.freckles ? `<g fill="${shade}" opacity=".6">${[[-30, 20], [-24, 24], [-18, 19], [-35, 25], [30, 20], [24, 24], [18, 19], [35, 25], [-5, 15], [6, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2"/>`).join('')}</g>` : '';
  const skinArt = (style === 'waves' || style === 'long' || style === 'bob' ? '' : ears) + `<path d="${FACE}" fill="url(#${sg})"/>` + blush + freckles;

  const browTilt = mood === 'tired' ? 9 : mood === 'calm' ? 3 : -2, browY = mood === 'glow' ? -2.5 : mood === 'tired' ? 3 : 0;
  const thick = style === 'long' ? 1.18 : 1;
  const brow = `<g transform="translate(24 ${-20 + browY}) rotate(${browTilt}) scale(1 ${thick})"><path d="M-14 1.6 C-13.6 -3 -11 -4.4 -7 -5.2 C2 -7.4 11 -6 18 1.4 C10 -2.6 2 -2.8 -5 -0.8 C-9 0.4 -12 1.6 -14 1.6 Z" fill="${mix(hair, '#2a1a18', 0.35)}" opacity=".92"/></g>`;
  const eye = (side: 1 | -1) => mood === 'glow' ? closedEye(true, look) : mood === 'calm' ? closedEye(false, look) : openEye(side, look, mood === 'tired');
  const eyes = `<g class="${mood === 'happy' ? 'a-blink' : ''}"><g transform="translate(24 3)">${eye(1)}</g><g transform="translate(-24 3) scale(-1 1)">${eye(-1)}</g></g>`;
  const nose = line('M-4.6 9 C-5.6 16 -9 21 -8 25.4 C-7.4 27.8 -5 28 -3.6 27', shade, 1.9, 'opacity=".75"') + line('M-3.4 28.4 C-1.4 30 1.8 30 3.6 28.4 M8 25.4 C8 27.4 6.6 28 5 27.4', shade, 1.9);
  const features = nose + mouth(mood, look) + mirror(brow) + eyes;
  const jewel = style === 'curls' ? mirror('<circle cx="59" cy="29" r="9.5" fill="none" stroke="#e5b451" stroke-width="2.6"/>')
    : style === 'bun' ? mirror('<circle cx="58" cy="20" r="3.2" fill="#fff" stroke="#e5b451" stroke-width="1.4"/>') : '';
  const front = `<path d="${h.front}" fill="url(#${hg})"/>${style === 'curls' ? '' : strands}${jewel}`;
  return { defs, back, body, skin: skinArt, features, front };
}

export function face(mood: Mood, look: Look): string {
  const p = portrait(mood, look);
  return `${p.defs}<g class="a-head">${p.back}</g>${p.body}<g class="a-head">${p.skin}${mood === 'tired' ? dullness(look) : ''}${mood === 'glow' ? sheen(look.style === 'curls' ? 0.5 : 0.8) : ''}${p.features}${p.front}</g>`;
}

/** Sylwia's white blouse with a lace edge and a fine necklace. */
function blouse(): string {
  let lace = '';
  for (let k = 0; k <= 12; k++) {
    const t = k / 12, u = 1 - t;
    const x = u ** 3 * -58 + 3 * u * u * t * -36 + 3 * u * t * t * 36 + t ** 3 * 58;
    const y = u ** 3 * 101 + 3 * u * u * t * 134 + 3 * u * t * t * 134 + t ** 3 * 101;
    lace += `<circle cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="7" fill="#fff" stroke="#ecd6cd" stroke-width="1.3"/><circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="1.7" fill="#eed7cd"/>`;
  }
  return lace + line('M-60 126 C-54 134 -54 144 -56 152 M-36 134 C-33 140 -33 146 -34 152 M-8 138 C-7 143 -7 147 -8 152 M18 138 C18 143 17 147 18 152', '#ead5cc', 2) +
    line('M-22 92 C-14 112 14 112 22 92', '#dcae52', 1.5) + `<path d="M0 105 C0.8 109 2.4 110.4 6 111.4 C2.4 112.4 0.8 114 0 118 C-0.8 114 -2.4 112.4 -6 111.4 C-2.4 110.4 -0.8 109 0 105 Z" fill="#dcae52"/>`;
}

/** Cartoon Sylwia. With `brushes` she holds her three brushes. */
export function host(brushes = false, mood: Mood = 'happy'): string {
  const p = portrait(mood, SYLWIA, blouse());
  let s = `${p.defs}<g class="a-head">${p.back}</g>${p.body}<g class="a-head">${p.skin}${sheen(0.45)}${p.features}${p.front}</g>`;
  if (brushes) {
    const metal = uid(), handle = uid();
    const b = (a: number, c: string, i: number) => {
      const g = uid();
      return `<g transform="rotate(${a})"><defs>${lin(g, [mix(c, '#ffffff', 0.45), c, mix(c, '#3a2020', 0.18)], 0)}</defs><g class="a-brush" style="animation-delay:${-i * 0.7}s"><path d="M-3 4 L-4.4 -46 H4.4 L3 4 Z" fill="url(#${handle})"/><rect x="-6" y="-60" width="12" height="15" rx="1.5" fill="url(#${metal})"/><path d="M-6 -60 C-17 -76 -12 -93 0 -96 C12 -93 17 -76 6 -60 Z" fill="url(#${g})"/>${line('M-4 -64 C-8 -76 -6 -86 -3 -91 M0 -64 V-92 M4 -64 C8 -76 6 -86 3 -91', mix(c, '#3a2020', 0.3), 1.1, 'opacity=".45"')}</g></g>`;
    };
    const sk = SYLWIA.skin, sh = SYLWIA.shade;
    s += `<defs>${lin(metal, ['#c79a3e', '#fbe7ad', '#c79a3e'], 1)}${lin(handle, ['#4a3f45', '#1d181b'], 1)}</defs>`;
    s += `<path d="M-60 152 C-72 146 -80 134 -84 120 C-94 116 -108 120 -112 128 C-112 142 -106 148 -100 152 Z" fill="#fff"/><path d="M-113 128 C-108 118 -92 113 -82 119" fill="none" stroke="#ecd6cd" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 7"/><path d="M-108 122 C-110 108 -110 100 -106 94 L-82 94 C-80 104 -82 112 -84 119 C-92 114 -102 116 -108 122 Z" fill="${mix(sk, sh, 0.25)}"/>`;
    s += `<g transform="translate(-94 98)">${b(-27, C.coral, 0)}${b(-1, '#fff6ee', 1)}${b(25, C.teal, 2)}`;
    s += `<path d="M-15 8 C-19 -2 -17 -11 -12 -13 L10 -14 C17 -12 18 -5 16 2 C15 10 8 14 0 14 C-8 14 -13 12 -15 8 Z" fill="${sk}"/>${line('M-13 -6 C-6 -8 6 -8 13 -7 M-14 1 C-6 -1 6 -1 13 0 M-11 7.6 C-5 6.4 4 6.4 10 6.6', sh, 1.7, 'opacity=".85"')}<path d="M10 -14 C16 -13 19 -8 18.6 -3 C16 -4.6 12 -5 9 -5 Z" fill="${mix(sk, '#ffffff', 0.15)}"/><g fill="#e58e92"><rect x="10.4" y="-10.6" width="6" height="4" rx="2"/><rect x="10.4" y="-3.6" width="5.6" height="3.8" rx="1.9"/><rect x="8.6" y="3.2" width="5" height="3.4" rx="1.7"/></g></g>`;
  }
  return s;
}
