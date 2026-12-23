/** Props, the salon and the treatment pictures. Each function returns SVG markup; `a-` classes move in app.css. */
import { C, at, lin, mix, rad, uid } from './paint';
import { COMPANIONS, face } from './faces';
export { C, at } from './paint';
export * from './faces';

const line = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const dark = (c: string, t = 0.25) => mix(c, '#3a1a20', t);
const pale = (c: string, t = 0.4) => mix(c, '#ffffff', t);
/** Shiny, rounded colors: light on the left, darker on the right. */
const glossy = (id: string, c: string) => lin(id, [dark(c, 0.12), pale(c, 0.35), c, dark(c, 0.28)], 1);
const moving = (kind: string, delay: number, s: string) => `<g class="a-${kind}" style="animation-delay:${-delay}s">${s}</g>`;

export const DROP = 'M0 -24 C8 -8 17 0 17 11 A17 17 0 0 1 -17 11 C-17 0 -8 -8 0 -24 Z';
export const STAR = 'M0 -24 C2 -6 5 -3 20 0 C5 3 2 6 0 24 C-2 6 -5 3 -20 0 C-5 -3 -2 -6 0 -24 Z';

export function drop(x: number, y: number, k = 1, c: string = C.teal): string {
  const g = uid();
  return at(x, y, k, `<defs>${rad(g, [pale(c, 0.6), c, dark(c, 0.25)], undefined, '36% 62% 62%')}</defs><path d="${DROP}" fill="url(#${g})"/><path d="M-10 9 A10 10 0 0 0 -3 19.4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".85"/><ellipse cx="5" cy="-3" rx="2" ry="4.6" transform="rotate(-24 5 -3)" fill="#fff" opacity=".5"/>`);
}
export const star = (x: number, y: number, k = 1, c: string = C.sun) =>
  at(x, y, k, moving('twinkle', (Math.abs(x * 7 + y * 3) % 40) / 10, `<path d="${STAR}" fill="${c}"/>`));

export function sun(x: number, y: number, k = 1): string {
  const g = uid();
  let rays = '';
  for (let i = 0; i < 12; i++) rays += `<path d="M-4 -25 L0 ${i % 2 ? -34 : -39} L4 -25 Z" transform="rotate(${i * 30})"/>`;
  return at(x, y, k, `<defs>${rad(g, ['#ffc46b', '#ff8a4c', '#ee5a35'], undefined, '40% 34% 70%')}</defs><g class="a-spin" fill="#f4713f">${rays}</g><circle r="23" fill="url(#${g})"/>` +
    line('M-12 -7 L-5 -3.6 M12 -7 L5 -3.6 M-7 11 C-3 6.4 3 6.4 7 11', '#5a1f16', 2.8) + '<circle cx="-7" cy="0" r="2.6" fill="#5a1f16"/><circle cx="7" cy="0" r="2.6" fill="#5a1f16"/><ellipse cx="-9" cy="-14" rx="6" ry="3" transform="rotate(-30 -9 -14)" fill="#fff" opacity=".45"/>');
}
export function plant(x: number, y: number, k = 1): string {
  const g = uid(), p = uid();
  const leaf = (a: number, L: number, d: number) => `<g transform="rotate(${a})">${moving('leaf', d, `<path d="M0 0 C-17 ${-L * 0.36} -13 ${-L * 0.8} 0 ${-L} C13 ${-L * 0.8} 17 ${-L * 0.36} 0 0 Z" fill="url(#${g})"/>${line(`M0 -4 V${-L + 9} M0 ${-L * 0.35} L7 ${-L * 0.5} M0 ${-L * 0.35} L-7 ${-L * 0.5} M0 ${-L * 0.6} L5 ${-L * 0.73} M0 ${-L * 0.6} L-5 ${-L * 0.73}`, '#a9c9b2', 1.2, 'opacity=".65"')}`)}</g>`;
  return at(x, y, k, `<defs>${lin(g, ['#7fae92', '#3f6f5a'], 0)}${glossy(p, '#f5e3da')}</defs>${leaf(-52, 62, 0)}${leaf(50, 66, 1.3)}${leaf(-24, 80, 2.1)}${leaf(27, 84, 0.6)}${leaf(2, 92, 1.7)}<path d="M-23 -2 H23 L17 38 C17 41 -17 41 -17 38 Z" fill="url(#${p})"/><rect x="-25" y="-6" width="50" height="9" rx="4" fill="url(#${p})"/>`);
}
export function jar(x: number, y: number, k = 1, c: string = C.coral): string {
  const g = uid(), l = uid();
  return at(x, y, k, `<defs>${glossy(g, c)}${glossy(l, '#dcae52')}</defs><rect x="-24" y="-13" width="48" height="36" rx="9" fill="url(#${g})"/><rect x="-22" y="-27" width="44" height="15" rx="4.5" fill="url(#${l})"/>${line('M-14 -24 V-15 M-8 -24 V-15 M-2 -24 V-15 M4 -24 V-15 M10 -24 V-15 M16 -24 V-15', '#a87c2c', 1, 'opacity=".5"')}<rect x="-15" y="-4" width="30" height="18" rx="3" fill="#fffaf6" opacity=".94"/><path d="${STAR}" transform="translate(0 5) scale(.3)" fill="${C.ink}"/><rect x="-20" y="-8" width="4" height="24" rx="2" fill="#fff" opacity=".5"/>`);
}
export function bottle(x: number, y: number, k = 1, c: string = C.teal): string {
  const g = uid(), l = uid();
  return at(x, y, k, `<defs>${glossy(g, c)}${glossy(l, '#dcae52')}</defs><path d="M-5 -47 C-5 -57 5 -57 5 -47 V-40 H-5 Z" fill="#4a3f45"/><rect x="-7.5" y="-42" width="15" height="15" rx="2.5" fill="url(#${l})"/><path d="M-17 -17 C-17 -28 17 -28 17 -17 V17 C17 25 -17 25 -17 17 Z" fill="url(#${g})"/><rect x="-11" y="-10" width="22" height="22" rx="2.5" fill="#fffaf6" opacity=".94"/><path d="${STAR}" transform="translate(0 -2) scale(.27)" fill="${C.ink}"/>${line('M-6 7 H6', C.ink, 1.3)}<rect x="-14.4" y="-16" width="3" height="32" rx="1.5" fill="#fff" opacity=".5"/>`);
}
export function mask(x: number, y: number, k = 1): string {
  const g = uid();
  return at(x, y, k, `<defs>${rad(g, ['#e4f4f0', '#a9d0c9', '#79b0a7'], undefined, '40% 30% 78%')}</defs><path d="M-25 -10 C-27 -38 27 -38 25 -10 C25 13 13 30 0 30 C-13 30 -25 13 -25 -10 Z" fill="url(#${g})"/><g fill="#fffdfb"><path d="M-17 -7 C-14 -12.4 -7 -12.4 -4 -7 C-8 -3.6 -13 -3.6 -17 -7 Z M17 -7 C14 -12.4 7 -12.4 4 -7 C8 -3.6 13 -3.6 17 -7 Z M-8 14.6 C-4 12 4 12 8 14.6 C4 19 -4 19 -8 14.6 Z"/></g>${line('M-3 6 C-1.4 7.6 1.4 7.6 3 6', '#5f9a90', 1.6)}<ellipse cx="-11" cy="-22" rx="8" ry="3.4" transform="rotate(-28 -11 -22)" fill="#fff" opacity=".65"/>`);
}
export function roller(x: number, y: number, k = 1): string {
  const g = uid(), m = uid();
  return at(x, y, k, `<defs>${lin(g, ['#a8cdb6', '#dff0e4', '#6f9d84', '#4f7d66'], 0)}${glossy(m, '#dcae52')}</defs><g transform="rotate(35)">${line('M-21 -20 C-28 -20 -27 -3 -10 -3 H10 C27 -3 28 -20 21 -20', '#d1a146', 2.6)}<rect x="-3.6" y="-4" width="7.2" height="10" rx="2" fill="url(#${m})"/><rect x="-5" y="5" width="10" height="31" rx="5" fill="url(#${g})"/><rect x="-20" y="-31" width="40" height="22" rx="10" fill="url(#${g})"/>${line('M-10 -28 C-6 -22 -10 -16 -6 -12 M6 -29 C9 -22 4 -18 8 -12', '#fff', 1.3, 'opacity=".55"')}</g>`);
}
export function brush(x: number, y: number, k = 1): string {
  const g = uid(), m = uid();
  return at(x, y, k, `<defs>${lin(g, ['#f8cdc2', C.coral, '#c56f62'], 0)}${glossy(m, '#dcae52')}</defs><g transform="rotate(30)"><path d="M-4 0 H4 L2.6 36 C2 39 -2 39 -2.6 36 Z" fill="${C.ink}"/><rect x="-7" y="-14" width="14" height="16" rx="2" fill="url(#${m})"/><path d="M-7 -14 C-18 -30 -11 -42 0 -44 C11 -42 18 -30 7 -14 Z" fill="url(#${g})"/>${line('M-4 -17 C-9 -28 -6 -36 -3 -40 M0 -17 V-41 M4 -17 C9 -28 6 -36 3 -40', '#a85a50', 1, 'opacity=".5"')}</g>`);
}

/** Memory card pictures, drawn in a 70×70 box. */
export const ITEMS: Record<string, string> = {
  mask: mask(35, 37, 1.02), bottle: bottle(35, 48, 0.88), jar: jar(35, 37, 1.1),
  drop: drop(35, 36, 1.15), brush: brush(35, 39, 0.85), roller: roller(35, 34, 0.98),
};

const cloud = (x: number, y: number, k: number, d: number, c = '#fff', o = 0.9) =>
  at(x, y, k, moving('drift', d, `<path d="M-30 12 C-46 12 -46 -8 -29 -8 C-27 -25 -3 -26 2 -12 C10 -20 26 -14 24 -2 C40 -2 40 12 27 12 Z" fill="${c}" opacity="${o}"/>`));
const moon = (x: number, y: number, k = 1) => {
  const g = uid();
  return at(x, y, k, `<defs>${rad(g, ['#fff6d8', '#f3cf7d'], undefined, '40% 35% 70%')}</defs><path d="M8 -26 A27 27 0 1 0 26 14 A22 22 0 0 1 8 -26 Z" fill="url(#${g})"/>`);
};

/* The salon as a doll house, 350×444. Used on the map and in the puzzle. */
type Wall = 'panels' | 'stripes' | 'arches' | 'leaves' | 'plain';
/** Wallpaper or panelling, so every room has a wall of its own. */
function wallpaper(kind: Wall, wall: string): string {
  const lite = pale(wall, 0.55), deep = dark(wall, 0.16);
  const every = (step: number, from: number, f: (x: number) => string) => Array.from({ length: Math.ceil((171 - from) / step) }, (_, k) => f(from + k * step)).join('');
  const wainscot = `<rect y="78" width="171" height="36" fill="${pale(wall, 0.42)}"/><rect y="76" width="171" height="3.4" fill="${pale(wall, 0.75)}"/><rect y="79.4" width="171" height="1.2" fill="${deep}" opacity=".5"/>` +
    every(34.2, 4, (x) => `<rect x="${x + 0.8}" y="84.8" width="26.2" height="21" rx="1" fill="none" stroke="${deep}" stroke-width="1" opacity=".55"/><rect x="${x}" y="84" width="26.2" height="21" rx="1" fill="none" stroke="#fff" stroke-width="1"/>`);
  if (kind === 'stripes') return every(17.1, 0, (x) => `<rect x="${x}" width="8.5" height="80" fill="${lite}" opacity=".38"/>`) + wainscot;
  if (kind === 'panels') return every(57, 5, (x) => `<rect x="${x + 0.9}" y="24.9" width="47" height="80" rx="1.5" fill="none" stroke="${deep}" stroke-width="1.1" opacity=".5"/><rect x="${x}" y="24" width="47" height="80" rx="1.5" fill="${lite}" fill-opacity=".2" stroke="${lite}" stroke-width="1.2"/>`);
  if (kind === 'arches') {
    let d = '';
    for (let r = 0; r < 7; r++) for (let k = 0; k < 11; k++) { const x = k * 18 + (r % 2) * 9 - 9, y = 26 + r * 13; d += `M${x} ${y}a9 11 0 0 1 18 0M${x + 4} ${y}a5 6.4 0 0 1 10 0`; }
    return line(d, lite, 0.9, 'opacity=".6"');
  }
  if (kind === 'leaves') {
    let d = '';
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const x = k * 27 + (r % 2) * 13 + 5, y = 24 + r * 16; d += `M${x} ${y + 9}C${x - 6} ${y + 5} ${x - 5} ${y - 2} ${x} ${y - 6}C${x + 5} ${y - 2} ${x + 6} ${y + 5} ${x} ${y + 9}Z`; }
    return `<path d="${d}" fill="${lite}" opacity=".45"/>${wainscot}`;
  }
  return '';
}

function room(x: number, y: number, wall: string, kind: Wall, art: string): string {
  const w = uid(), f = uid(), s = uid(), c = uid(), g = uid(), e = uid();
  // Boards run towards the viewer from one vanishing point
  let boards = '', joints = '';
  for (let k = -8; k <= 8; k++) boards += `M${(85.5 + k * 15).toFixed(1)} 114L${(85.5 + k * 23).toFixed(1)} 140`;
  for (let k = -7; k < 8; k++) { const t = ((k * 37) & 7) / 8, m = 15 + t * 8; joints += `M${(85.5 + k * m).toFixed(1)} ${(114 + t * 26).toFixed(1)}h${m.toFixed(1)}`; }
  return `<g transform="translate(${x} ${y})"><defs>${lin(w, [pale(wall, 0.2), wall, dark(wall, 0.08)], 0)}${lin(f, ['#c08e74', '#d9aa8c', '#b98468'], 0)}${lin(s, ['#4a2430', '#4a2430'], 0, [0.26, 0])}${lin(e, ['#4a2430', '#4a2430', '#4a2430', '#4a2430'], 1, [0.16, 0, 0, 0.16])}${rad(g, ['#fff3dc', '#fff3dc'], [0.55, 0])}<clipPath id="${c}"><rect width="171" height="140"/></clipPath></defs><g clip-path="url(#${c})">` +
    `<rect width="171" height="114" fill="url(#${w})"/>${wallpaper(kind, wall)}<rect y="114" width="171" height="26" fill="url(#${f})"/>${line(boards, '#8f5f4c', 0.8, 'opacity=".5"')}${line(joints, '#8f5f4c', 0.7, 'opacity=".4"')}<ellipse cx="85" cy="126" rx="66" ry="10" fill="url(#${g})"/>` +
    `<rect y="107" width="171" height="7" fill="#fffaf6"/><rect y="108.6" width="171" height=".8" fill="#dcc3b8"/><rect y="114" width="171" height="2.6" fill="#4a2430" opacity=".2"/>${art}` +
    `<rect width="171" height="5" fill="#fffaf6"/><rect y="5" width="171" height="1" fill="#dcc3b8"/><rect y="6" width="171" height="13" fill="url(#${s})"/><rect width="171" height="140" fill="url(#${e})"/></g></g>`;
}
const glowAt = (x: number, y: number, r: number, c = '#fff1c4', o = 0.8) => {
  const g = uid();
  return `<defs>${rad(g, [c, c], [o, 0])}</defs><circle class="a-glow" cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
};
/** Light falling from a lamp: a soft cone and a pool on the floor. */
const beam = (x: number, y: number, half: number, spread: number, low = 124) => {
  const g = uid();
  return `<defs>${lin(g, ['#fff0bf', '#fff0bf'], 0, [0.62, 0])}</defs><g class="a-glow"><path d="M${x - half} ${y} H${x + half} L${x + spread} ${low} H${x - spread} Z" fill="url(#${g})"/></g>${glowAt(x, y + 4, half * 1.9, '#fff0bf', 0.7)}`;
};
/** Soft shadow where something touches the floor. */
const ground = (x: number, y: number, rx: number, ry = 3.4) => {
  const g = uid();
  return `<defs>${rad(g, ['#3a1a20', '#3a1a20', '#3a1a20'], [0.5, 0.34, 0])}</defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${g})"/>`;
};
const rug = (x: number, y: number, rx: number, c: string) =>
  `<ellipse cx="${x}" cy="${y + 0.9}" rx="${rx}" ry="8.4" fill="#4a2430" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="8.2" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${rx - 5}" ry="6.4" fill="none" stroke="#fff" stroke-width="1" opacity=".75"/><ellipse cx="${x}" cy="${y}" rx="${rx - 12}" ry="4.4" fill="${pale(c, 0.35)}"/>`;
const frame = (x: number, y: number, w: number, h: number, inner: string) =>
  `<g transform="translate(${x} ${y})"><rect x="1.4" y="3" width="${w}" height="${h}" rx="2" fill="#4a2430" opacity=".2"/><rect width="${w}" height="${h}" rx="1.6" fill="#c08f36"/><rect x=".8" y=".8" width="${w - 1.6}" height="${h - 1.6}" rx="1" fill="#f3d48c"/><rect x="1.8" y="1.8" width="${w - 3.6}" height="${h - 3.6}" fill="#fffaf6"/>${inner}</g>`;

export function building(): string {
  const id = Array.from({ length: 12 }, uid);
  const [cream, teal, coral, brass, wood, dusk, sky, glare, metal, linen, air, noon] = id;
  const defs = `<defs>${lin(cream, ['#fffaf7', '#ecd2c7'], 0)}${lin(teal, ['#69a098', '#3d6a66', '#28504c'], 0)}${lin(coral, ['#f6bdb0', '#e8998b', '#c26a5b'], 0)}${lin(brass, ['#fff0c4', '#e9c06a', '#b98a34'], 0)}${lin(wood, ['#e6b99c', '#b07c62'], 0)}${lin(dusk, ['#fdf3e2', '#fbdca2', '#f4b8a6'], 0)}${lin(sky, ['#e9f6f8', '#a9cfdb'], 0)}${lin(glare, ['#ffffff', '#ffffff'], 0.6, [0.6, 0])}${lin(metal, ['#8f6a22', '#f5d98f', '#a87a28'], 1)}${lin(linen, ['#ffffff', '#f1ded5'], 0)}${lin(air, ['#bfe0ec', '#dcebea', '#fbe3c4'], 0, [1, 0.9, 0])}${rad(noon, ['#fff9e0', '#ffe08a', '#f6c25c'], undefined, '40% 36% 70%')}</defs>`;
  const legs = (d: string, w = 2.6) => line(d, '#8f6a22', w) + line(d, '#e9c06a', w * 0.45);
  const lamp = (x: number, len: number) => `${line(`M${x} 5 V${len}`, C.ink, 1.1)}<rect x="${x - 2.4}" y="${len - 3}" width="4.8" height="4" rx="1" fill="url(#${metal})"/><path d="M${x - 15} ${len + 14} C${x - 14} ${len - 4} ${x + 14} ${len - 4} ${x + 15} ${len + 14} Z" fill="url(#${brass})"/>${line(`M${x - 9} ${len + 9} C${x - 8} ${len + 4} ${x - 5} ${len + 2} ${x - 2} ${len + 1.4}`, '#fff', 1.4, 'opacity=".7"')}<ellipse cx="${x}" cy="${len + 14}" rx="15" ry="2.6" fill="#fffae6"/><ellipse cx="${x}" cy="${len + 14.4}" rx="5" ry="1.6" fill="#fff"/>`;
  const curtain = (x: number, side: 1 | -1, low: number) => `<g transform="translate(${x} 0) scale(${side} 1)"><path d="M0 25 H18 C17 48 12 62 2 ${low - 20} C5 ${low - 12} 5 ${low - 6} 6 ${low} H-3 C-2 60 -2 44 0 25 Z" fill="url(#${coral})"/>${line(`M4.4 26 C4 48 2.4 64 0.6 ${low - 21} M9 26 C8.4 46 6 60 1.4 ${low - 21} M13.6 26 C13 44 9.6 58 2 ${low - 21} M1 ${low - 18} L1.6 ${low - 1}`, '#a9503f', 0.9, 'opacity=".5"')}${line(`M6.6 26 C6 46 4 62 1 ${low - 21}`, '#fff', 0.9, 'opacity=".5"')}<path d="M-2.4 ${low - 22} L4 ${low - 20.6} L3.6 ${low - 17.6} L-2.2 ${low - 18.4} Z" fill="url(#${metal})"/></g>`;

  const slats = [31, 41, 51, 61, 71, 81, 91, 101, 111, 121];
  const reception = frame(18, 25, 25, 31, `<path d="${STAR}" transform="translate(12.5 16) scale(.38)" fill="#d1a146"/>`) + frame(118, 34, 30, 24, `<path d="M4 20 C8 10 12 12 15 15 C18 9 23 10 26 20 Z" fill="${C.aqua}"/><circle cx="20" cy="8" r="2.6" fill="${C.coral}"/>`) + beam(78, 32, 14, 46, 78) +
    ground(78, 127, 62) + `<path d="M26 84 H130 V121 C130 127 26 127 26 121 Z" fill="url(#${cream})"/>${slats.map((x) => `<rect x="${x}" y="87" width="6.4" height="${35.6 + Math.sin(((x - 26) / 104) * 3.14) * 2}" rx="3" fill="url(#${linen})" stroke="#dbb8aa" stroke-width=".7"/>`).join('')}<path d="M26 121 C26 127 130 127 130 121 V123.6 C130 129.4 26 129.4 26 123.6 Z" fill="url(#${metal})"/><path d="M26 83 H130 V87 H26 Z" fill="#4a2430" opacity=".18"/><rect x="20" y="75" width="116" height="8.4" rx="2.4" fill="#fff"/><rect x="20" y="80" width="116" height="3.4" rx="1.7" fill="#e5cbc0"/>${line('M34 77.4 C44 76 48 79 58 77.6 M84 78 C96 76.4 104 79.4 118 77.6', '#d8c3bd', 0.7)}` +
    `<path d="M96 75 L99 58.6 C99.2 57.4 100 57 101 57 H121 C122 57 122.6 57.8 122.4 58.8 L119.6 75 Z" fill="#5f545a"/><path d="M98 75 L101 59 H120.6 L118 75 Z" fill="#483e44"/><path d="${STAR}" transform="translate(109.6 67) scale(.13)" fill="#fff"/><rect x="92" y="74" width="30" height="1.8" rx=".9" fill="#8b7f86"/>` +
    jar(36, 66.2, 0.36, C.aqua) + bottle(53, 64, 0.38, C.coral) + `<path d="M70 75 C70 70 82 70 82 75 Z" fill="url(#${metal})"/><circle cx="76" cy="70.2" r="1.3" fill="#8f6a22"/>` + ground(152, 128, 17, 2.8) + plant(152, 109, 0.48);

  const chair = (x: number, side: 1 | -1) => `${ground(x, 128, 25, 3)}<g transform="translate(${x} 0) scale(${side} 1)">${legs('M-13 118 L-15 128 M13 118 L15 128')}<path d="M-19 84 C-19 70 9 70 9 86 L11 106 H-17 Z" fill="url(#${teal})"/>${line('M-10 79 C-10 88 -9 96 -8 103 M0 79 C0 88 1 96 2 103', '#1f423f', 0.9, 'opacity=".5"')}${line('M-15.6 82 C-14 75.6 -3 74 2 77', '#fff', 1.2, 'opacity=".4"')}<path d="M-14 101 H15 C20 101 20 111 15 111 H-14 Z" fill="${pale(C.teal, 0.28)}"/><path d="M-21 97 C-21 91 -11 91 -11 97 L-10 109 H18 C21 109 21 120 17 120 H-17 C-21 120 -21 112 -21 97 Z" fill="url(#${teal})"/>${line('M-17.6 96 C-17 94 -14 94 -13.6 96', '#fff', 1, 'opacity=".45"')}<path d="M-7 90 L6 87.4 L8.4 100 L-5 102.6 Z" fill="url(#${side === 1 ? brass : coral})"/></g>`;
  const consult = `<path d="M18 27 H74 V86 H18 Z" fill="url(#${sky})"/><path d="M18 74 C30 64 40 72 50 68 C60 64 68 68 74 66 V86 H18 Z" fill="#9cc3ae"/><path d="M20 28 H44 L20 58 Z" fill="url(#${glare})"/><path d="M18 27 H74 V86 H18 Z M46 27 V86 M18 56 H74" fill="none" stroke="#fffaf6" stroke-width="3.4"/><rect x="13" y="85" width="66" height="3.6" rx="1" fill="#fffaf6"/><rect x="15" y="88.6" width="62" height="1.6" fill="#4a2430" opacity=".18"/>` +
    legs('M6 24 H86', 2.6) + '<circle cx="5.6" cy="24" r="2.4" fill="#c08f36"/><circle cx="86.4" cy="24" r="2.4" fill="#c08f36"/>' + curtain(12, 1, 110) + curtain(80, -1, 110) +
    frame(122, 32, 38, 30, line('M7 9 H29 M7 15 H24', C.coral, 2) + line('M7 21.4 H18', C.teal, 2) + `<path d="${STAR}" transform="translate(29 20) scale(.17)" fill="#d1a146"/>`) + beam(104, 32, 14, 38, 100) + lamp(104, 18) +
    rug(87, 128, 62, '#e7b4ab') + chair(37, 1) + chair(137, -1) + ground(87, 129, 13, 2.2) + legs('M87 101 V126', 3) + `<path d="M77 129 C79 125.4 95 125.4 97 129 Z" fill="url(#${metal})"/><path d="M65 99 C65 103.4 109 103.4 109 99 Z" fill="#d9bcb0"/><ellipse cx="87" cy="99" rx="22" ry="3.4" fill="#fff"/><path d="M74 93 H83 C83 99 81.6 99.4 78.5 99.4 C75.4 99.4 74 99 74 93 Z" fill="url(#${coral})"/>${line('M83 94.6 C86 94.4 86 97.6 82.4 97.6', C.coral, 1.1)}<path d="M92 99.6 L94 90 H102 L100.4 99.6 Z" fill="url(#${linen})" stroke="#dcc3b8" stroke-width=".5"/>`;

  const cabinet = `<circle cx="41.5" cy="50.5" r="23" fill="#4a2430" opacity=".16"/><circle cx="40" cy="48" r="23" fill="url(#${metal})"/><circle cx="40" cy="48" r="20.6" fill="url(#${sky})"/><path d="M25 54 L46 28.6 H52 L28 60 Z M33 65 L58 38 L59.6 42 L37 67 Z" fill="#fff" opacity=".55"/><circle cx="40" cy="48" r="20.6" fill="none" stroke="#7a5a1e" stroke-width=".8" opacity=".6"/>` +
    `<rect x="78" y="52" width="26" height="2.6" rx="1" fill="url(#${wood})"/>${bottle(84, 45, 0.22, C.coral)}${jar(96, 47, 0.2, C.sun)}` + beam(118, 48, 13, 40, 90) + ground(86, 129, 74) +
    legs('M42 106 L36 128 M130 106 L136 128', 3.4) + line('M40 117 H132', '#c08f36', 1.6) + `<path d="M20 92 C20 82 32 80 44 84 L144 91 C152 92 152 107 144 107 H30 C22 107 20 100 20 92 Z" fill="url(#${cream})"/>${line('M24 100 H148', '#d3b1a4', 0.8)}<path d="M22 86 C22 76 52 76 53 84 C53 91 24 93 22 86 Z" fill="url(#${linen})"/>${line('M27 85 C33 81 42 81 48 83', '#e0c9bf', 0.9)}` +
    `<path d="M58 86 C76 74 90 84 104 81 C120 78 136 84 146 91 C151 95 150 108 144 111 C120 107 92 112 62 109 C60 102 60 94 58 86 Z" fill="url(#${coral})"/>${line('M72 84 C80 92 82 100 80 108 M98 82 C106 90 110 98 108 107 M122 83 C128 90 132 98 132 107', '#a9503f', 1, 'opacity=".38"')}${line('M64 86 C78 78 90 87 104 84 C118 81 130 85 140 90', '#fff', 1.2, 'opacity=".5"')}<path d="M58 86 C62 83 66 81 70 80 C68 90 70 100 72 109.4 L62 109 C60 102 60 94 58 86 Z" fill="#fff6f0" opacity=".85"/>` +
    line('M157 127 V46 C157 24 134 20 124 32', '#2d2529', 2.6) + line('M156.4 124 V46', '#8b7f86', 0.7) + '<ellipse cx="157" cy="127.6" rx="9" ry="2.2" fill="#2d2529"/>' + `<path d="M103 45 C102 28 130 25 134 40 Z" fill="url(#${brass})"/><path d="M103 45 C112 48.6 128 46 134 40 C126 40 112 41.4 103 45 Z" fill="#fffae6"/>`;

  const things = [[34, 'j', C.coral], [62, 'b', C.teal], [90, 'j', C.aqua], [117, 'b', C.coral], [40, 'b', C.sun], [68, 'j', C.teal], [97, 'b', C.aqua], [125, 'j', C.sun]] as const;
  const niche = (y: number) => { const g = uid(); return `<defs>${lin(g, ['#fff0bf', '#fff0bf'], 0, [0.9, 0.1])}</defs><rect x="12" y="${y}" width="147" height="45" fill="#e6c792"/><g class="a-glow"><rect x="12" y="${y}" width="147" height="45" fill="url(#${g})"/></g>`; };
  const shelf = ground(85, 129, 88) + `<path d="M6 17 C6 13 8 11 12 11 H159 C163 11 165 13 165 17 V128 H6 Z" fill="url(#${wood})"/><rect x="9" y="14" width="153" height="111" fill="#a06d55"/>${niche(15.5)}${niche(64.5)}` +
    things.map(([x, t, c], i) => { const y = i < 4 ? 60.5 : 109.5; return ground(x, y - 0.6, t === 'j' ? 15 : 11, 1.8) + (t === 'j' ? jar(x, y - 12.9, 0.53, c) : bottle(x, y - 12.6, 0.47, c)); }).join('') + plant(147, 47, 0.32) + star(147, 84, 0.26, '#fff') + star(18, 74, 0.2, '#fff') +
    [60.5, 109.5].map((y) => `<rect x="9" y="${y}" width="153" height="4" fill="#f3cdb2"/><rect x="9" y="${y + 3}" width="153" height="1.4" fill="#8f5f4c"/>`).join('') + `<rect x="12" y="114" width="72" height="11" rx="1" fill="url(#${wood})"/><rect x="87" y="114" width="72" height="11" rx="1" fill="url(#${wood})"/><rect x="42" y="118" width="12" height="2.2" rx="1.1" fill="url(#${metal})"/><rect x="117" y="118" width="12" height="2.2" rx="1.1" fill="url(#${metal})"/>`;

  const lounge = `<path d="M18 38 C18 12 74 12 74 38 V90 H18 Z" fill="url(#${dusk})"/><circle cx="50" cy="50" r="17" fill="#fff6d8" opacity=".4"/><circle cx="50" cy="50" r="9.5" fill="#fff9e4"/><path d="M18 70 C28 60 38 70 50 64 C60 59 68 62 74 64 V90 H18 Z" fill="#a9c6b2"/><path d="M18 80 C32 70 44 80 56 74 C64 71 70 74 74 75 V90 H18 Z" fill="#7dac95"/><path d="M18 38 C18 12 74 12 74 38 V90 H18 Z M46 18.6 V90 M18 52 H74" fill="none" stroke="#fffaf6" stroke-width="3.2"/><rect x="13" y="89" width="66" height="3.8" rx="1" fill="#fffaf6"/>` +
    beam(126, 38, 14, 44, 104) + lamp(126, 24) + rug(88, 129, 64, '#a9cdc5') + ground(94, 128, 60) + legs('M50 118 L47 128 M142 118 L145 128', 3) +
    `<path d="M50 76 C62 70 130 70 142 76 C146 78 146 98 144 104 H48 C46 98 46 78 50 76 Z" fill="url(#${coral})"/>${line('M96 74 V100', '#a9503f', 0.9, 'opacity=".5"')}${line('M54 78 C66 73.6 126 73.6 138 78', '#fff', 1.2, 'opacity=".5"')}<rect x="48" y="98" width="48" height="12" rx="4" fill="#f3b3a6"/><rect x="96" y="98" width="48" height="12" rx="4" fill="#f3b3a6"/>${line('M52 100.4 H90 M100 100.4 H140', '#fff', 1, 'opacity=".55"')}` +
    `<path d="M38 92 C38 84 52 84 52 92 V108 H140 V92 C140 84 154 84 154 92 V114 C154 119 150 120 146 120 H46 C42 120 38 119 38 114 Z" fill="url(#${coral})"/>${line('M41.6 91 C42 87.6 47.6 87.6 48.4 90 M143.6 90 C144.4 87.6 150 87.6 150.4 91', '#fff', 1, 'opacity=".5"')}<path d="M55 80 L72 77 L75 95 L58 98 Z" fill="url(#${brass})"/><path d="M118 78 L135 80 L133 98 L116 95.6 Z" fill="url(#${teal})"/>${line('M61 82 L69 93 M68.6 80.6 L62.4 94', '#fff', 0.9, 'opacity=".5"')}<path d="M86 97.6 C92 96 106 96.4 112 97.6 L115 113 C106 115 92 115 84 113 Z" fill="url(#${linen})"/>${line('M85 111 L86 116 M90 112 L90.6 117 M95 112 V117 M100 112.4 V117 M105 112 V117 M110 112 L109.6 117 M114 111 L113.4 116', '#f1ded5', 1)}` +
    ground(16, 128, 14, 2.6) + plant(16, 109, 0.46) + ground(163, 129, 8, 1.8) + `<rect x="158.6" y="116" width="9" height="12.4" rx="1.6" fill="url(#${linen})"/><rect x="158.6" y="120" width="9" height="4" fill="${C.coral}" opacity=".7"/>` + glowAt(163, 110, 13, '#ffcf6b', 0.8) + `<g class="a-flame"><path d="M163 116 C159.4 111.6 162 108.4 163 104.6 C164 108.4 166.6 111.6 163 116 Z" fill="#ffb03b"/><path d="M163 115.6 C161.4 113.4 162.6 111.6 163 110 C163.4 111.6 164.6 113.4 163 115.6 Z" fill="#fff6d8"/></g>`;

  const terrace = `<rect width="171" height="114" fill="url(#${dusk})"/><rect width="171" height="114" fill="url(#${air})"/>${glowAt(128, 44, 42, '#ffe9a8', 0.95)}<circle cx="128" cy="44" r="13" fill="url(#${noon})"/>${cloud(52, 46, 0.62, 0)}${cloud(116, 64, 0.42, 7, '#fff', 0.8)}<path d="M0 88 C22 72 40 80 58 76 C84 68 104 78 126 70 C146 64 160 70 171 68 V114 H0 Z" fill="#b9d3c6"/><path d="M0 98 C30 80 60 92 88 86 C120 78 148 90 171 82 V114 H0 Z" fill="#93bda6"/><path d="M0 106 C40 92 80 104 120 96 C144 92 160 98 171 96 V116 H0 Z" fill="#6f9f88"/>` +
    `<rect y="114" width="171" height="26" fill="url(#${wood})"/>${line('M0 119 H171 M0 125 H171 M0 132.4 H171', '#8f5f4c', 0.9, 'opacity=".5"')}<rect y="114" width="171" height="3" fill="#4a2430" opacity=".18"/>` +
    [6, 18, 30, 42, 54, 66, 78, 90, 102, 114, 126, 138, 150, 162].map((x) => `<rect x="${x}" y="92" width="2.8" height="24" fill="#fffaf6"/><rect x="${x + 1.9}" y="92" width=".9" height="24" fill="#d9c3b9"/>`).join('') + `<rect y="88" width="171" height="5" rx="1" fill="#fffaf6"/><rect y="92" width="171" height="1.4" fill="#d9c3b9"/><rect y="112" width="171" height="3.4" fill="#fffaf6"/>` +
    ground(86, 131, 42, 4) + legs('M68 114 L64 130 M104 114 L108 130', 2.6) + `<path d="M60 84 C60 74 112 74 112 84 L110 106 H62 Z" fill="url(#${linen})"/>${line('M70 79 V104 M80 77.4 V104 M92 77.4 V104 M102 79 V104', '#dfc6bb', 1)}<path d="M56 104 H116 C120 104 120 114 116 114 H56 C52 114 52 104 56 104 Z" fill="url(#${teal})"/>${line('M58 106 H112', '#fff', 1, 'opacity=".4"')}<path d="M66 88 L80 86 L82 103 L67 104 Z" fill="url(#${coral})"/>` +
    ground(22, 129, 19, 3) + plant(22, 106, 0.55) + ground(150, 129, 17, 3) + plant(150, 108, 0.48) +
    `<path d="M0 10 C20 25 40 25 57 10 C76 25 96 25 114 10 C132 25 152 25 171 10" fill="none" stroke="#7a5b52" stroke-width="1"/>${[14, 28, 44, 72, 86, 100, 128, 143, 157].map((x, i) => moving('twinkle', i * 0.6, `<circle cx="${x}" cy="22" r="6" fill="#ffe39a" opacity=".35"/><circle cx="${x}" cy="22" r="2.5" fill="#fff3c4"/><rect x="${x - 1}" y="17.6" width="2" height="2.6" fill="#7a5b52"/>`)).join('')}`;
  return defs + room(4, 4, '#cfe3ea', 'plain', terrace) + room(175, 4, '#efc3c8', 'arches', lounge) + room(4, 152, '#f2ddb4', 'plain', shelf) +
    room(175, 152, '#bcd6cf', 'leaves', cabinet) + room(4, 300, '#f3c4b8', 'stripes', reception + lamp(78, 18)) + room(175, 300, '#d5daea', 'panels', consult);
}

/* Treatment pictures, 334×190. */
function eye(brow: 'soft' | 'sharp' | 'comb', lash: number, bg = '#f1c3b7'): string {
  const hair = '#4a2a22', g = [0, 1, 2, 3, 4, 5].map(uid);
  const curve = (t: number, a: number[], b: number[], c: number[]) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]);
  let o = `<defs>${lin(g[0], ['#fde3d0', '#f3bf9f'], 0)}${lin(g[1], [pale(bg, 0.45), bg], 0)}${rad(g[2], ['#8cc4ba', '#4b8a82', '#234a47'], undefined, '50% 58% 52%')}${rad(g[3], ['#d98f7c', '#d98f7c'], [0.5, 0])}${lin(g[4], ['#e2cdca', '#ffffff'], 0)}<clipPath id="${g[5]}"><path d="M86 128 Q167 56 252 120 Q172 170 86 128 Z"/></clipPath></defs>`;
  o += `<rect width="334" height="190" fill="url(#${g[0]})"/><path d="M0 0 H334 V30 C230 4 100 4 0 36 Z" fill="url(#${g[1]})"/><ellipse cx="172" cy="96" rx="112" ry="42" fill="url(#${g[3]})"/><ellipse cx="300" cy="176" rx="70" ry="40" fill="url(#${g[3]})"/>`;
  const full = brow === 'comb' ? 1.25 : brow === 'sharp' ? 1 : 0.75;
  if (brow !== 'comb') o += `<path d="M66 72 C110 34 190 26 272 64 C196 48 124 50 72 88 Z" fill="${hair}" opacity="${brow === 'sharp' ? 0.85 : 0.32}"/>`;
  for (let k = 0; k < 46; k++) {
    const t = k / 45, [x, y] = curve(t, [68, 86], [150, 24], [266, 64]);
    const L = (brow === 'comb' ? 30 : 23) * full ** 0.4 * (1 - t * 0.62), a = ((-82 + t * 92) * Math.PI) / 180, j = ((k * 37) % 7) - 3;
    o += line(`M${x.toFixed(1)} ${(y + 4).toFixed(1)} q${(Math.cos(a) * L * 0.3).toFixed(1)} ${(Math.sin(a) * L * 0.75).toFixed(1)} ${(Math.cos(a) * L + 8 + j).toFixed(1)} ${(Math.sin(a) * L).toFixed(1)}`, k % 3 ? hair : '#6b4336', 2.1 * full, 'opacity=".9"');
  }
  o += `<g clip-path="url(#${g[5]})"><rect x="80" y="60" width="180" height="110" fill="url(#${g[4]})"/><g class="a-gaze-wide"><circle cx="168" cy="113" r="32" fill="url(#${g[2]})"/><circle cx="168" cy="113" r="31" fill="none" stroke="#17302e" stroke-width="3"/>`;
  for (let k = 0; k < 28; k++) o += `<path d="M168 97 V86" stroke="#c4e6de" stroke-width="1.3" opacity=".45" transform="rotate(${(k * 360) / 28} 168 113)"/>`;
  o += `<circle cx="168" cy="113" r="14" fill="#140d10"/><circle cx="179" cy="101" r="7" fill="#fff"/><circle cx="157" cy="124" r="3.4" fill="#fff" opacity=".7"/></g><path d="M80 134 Q167 62 256 124 L256 56 H80 Z" fill="#7a4a48" opacity=".22" transform="translate(0 5)"/></g>`;
  o += line('M92 104 Q167 38 250 98', '#c98a6e', 2.6) + line('M88 131 Q172 174 250 124', '#c98a6e', 2) + line('M150 158 Q200 160 236 142', '#c98a6e', 1.6, 'opacity=".5"');
  for (let k = 0; k < 22; k++) {
    const t = 0.03 + k * 0.0455, [x, y] = curve(t, [86, 128], [167, 56], [252, 120]);
    const a = ((-148 + t * 122) * Math.PI) / 180, L = lash * (0.66 + 0.45 * t + (k % 3) * 0.05);
    const dx = Math.cos(a) * L, dy = Math.sin(a) * L;
    o += `<path d="M${(x - 1.7).toFixed(1)} ${y.toFixed(1)} Q${(x + dx * 0.75).toFixed(1)} ${(y + dy * 0.35).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)} Q${(x + dx * 0.55 + 2).toFixed(1)} ${(y + dy * 0.3).toFixed(1)} ${(x + 1.7).toFixed(1)} ${y.toFixed(1)} Z" fill="#1d1418"/>`;
  }
  return o + `<path d="M84 130 Q167 52 254 119 L262 112 Q256 124 250 123 Q168 64 84 130 Z" fill="#1d1418"/>` + star(296, 42, 0.8, '#fff') + star(38, 122, 0.6, '#fff') + star(276, 150, 0.45, C.gold);
}

function bed(extra: string): string {
  const [w, b, f, t, m] = [0, 1, 2, 3, 4].map(uid);
  return `<defs>${lin(w, ['#d3e6e0', '#a9cbc2'], 0)}${lin(b, ['#ffffff', '#ead3c9'], 0)}${lin(f, ['#c08e74', '#dcae90'], 0)}${lin(t, ['#f6bdb0', '#e8998b', '#c26a5b'], 0)}${lin(m, ['#8f6a22', '#f5d98f', '#a87a28'], 1)}</defs><rect width="334" height="190" fill="url(#${w})"/>${at(0, -60, 1.96, wallpaper('leaves', '#bcd6cf'))}${glowAt(130, 60, 110, '#fff6dc', 0.75)}` +
    `<rect y="150" width="334" height="14" fill="#fffaf6"/><rect y="153" width="334" height="1.4" fill="#dcc3b8"/><rect y="164" width="334" height="26" fill="url(#${f})"/><rect y="164" width="334" height="4" fill="#4a2430" opacity=".18"/>${line('M0 176 H334 M40 164 L30 176 M120 164 L116 176 M210 164 L214 176 M300 164 L310 176 M76 176 L66 190 M166 176 V190 M260 176 L268 190', '#8f5f4c', 1, 'opacity=".45"')}${ground(28, 178, 26, 4)}${plant(28, 142, 0.8)}${ground(176, 180, 134, 6)}` +
    line('M88 146 L80 178 M262 146 L270 178', '#8f6a22', 6) + line('M87 146 L79 178 M261 146 L269 178', '#e9c06a', 2.4) + `<path d="M58 96 C54 76 82 70 116 72 C150 70 180 76 176 98 C178 122 56 122 58 96 Z" fill="url(#${b})"/>${line('M70 90 C76 82 84 80 92 80 M164 92 C158 84 150 81 142 80', '#dcc3b8', 1.6)}` + at(116, 72, 0.5, face('calm', COMPANIONS[0].look)) +
    `<rect x="46" y="120" width="248" height="30" rx="14" fill="url(#${b})"/>${line('M56 138 H284', '#d3b1a4', 1.2)}<path d="M62 122 C100 104 150 116 190 110 C226 106 262 112 288 124 C298 132 298 150 286 154 C230 148 130 156 72 151 C62 146 58 130 62 122 Z" fill="url(#${t})"/>${line('M112 113 C124 124 126 138 122 151 M170 113 C184 124 190 138 186 150 M228 109 C240 120 248 136 246 150', '#a9503f', 1.6, 'opacity=".35"')}${line('M150 116 C176 116 196 109 222 110 C246 111 268 117 284 127', '#fff', 2, 'opacity=".5"')}<path d="M62 122 C100 104 134 112 160 113 C164 116 164 122 160 125 C128 124 98 122 64 137 C60 132 60 126 62 122 Z" fill="#fff6f0"/>${line('M66 133 C98 119 128 121 159 122', '#e6cfc5', 1.2)}${extra}`;
}

export function treatmentArt(id: string): string {
  switch (id) {
    case 'henna': return eye('sharp', 15);
    case 'brows': return eye('comb', 15, '#d8dcea');
    case 'lift': return eye('soft', 31, '#efc3c8');
    case 'lashes': return eye('soft', 43, '#cfe3ea');
    case 'hydrogen': return bed([[206, 62, 0.9], [248, 36, 0.65], [286, 72, 1], [232, 92, 0.5]].map(([x, y, k], i) => at(x, y, 1, moving('float', i * 1.1, drop(0, 0, k, '#4f8f98')))).join('') + star(264, 98, 0.6, C.white));
    default: return bed(at(226, 66, 1, moving('float', 0.5, jar(0, 0, 1.1))) + at(278, 60, 1, moving('float', 2, mask(0, 0, 0.85))) + star(252, 28, 0.7, C.white) + star(196, 34, 0.45, C.gold));
  }
}

/** Pictures for the Mit czy fakt cards, 220×130. */
export function mythArt(id: string): string {
  const crop = (art: string, box: string) => { const c = uid(); return `<defs><clipPath id="${c}"><rect x="20" y="4" width="180" height="122" rx="16"/></clipPath></defs><g clip-path="url(#${c})"><svg x="20" y="4" width="180" height="122" viewBox="${box}">${art}</svg></g><rect x="20" y="4" width="180" height="122" rx="16" fill="none" stroke="#ecc27a" stroke-width="2"/>`; };
  const person = (i: number, mood: 'tired' | 'happy' | 'calm') => at(94, 58, 0.62, face(mood, COMPANIONS[i].look));
  const g = uid();
  switch (id) {
    case 'clouds': return `${glowAt(134, 48, 58, '#ffe39a', 0.9)}<circle cx="134" cy="48" r="27" fill="${C.sun}"/>${cloud(88, 78, 1.5, 0, '#b9c1da', 1)}${cloud(150, 96, 1.05, 6, '#d5daea', 1)}`;
    case 'oily': return person(3, 'happy') + moving('float', 0, drop(170, 40, 0.8, C.sun)) + moving('float', 1.5, drop(188, 80, 0.55, C.sun)) + star(34, 44, 0.7, C.gold);
    case 'both': return moving('float', 0, drop(80, 62, 2, C.sun)) + moving('float', 1.6, drop(142, 66, 2, '#4f8f98')) + star(184, 30, 0.6, C.gold);
    case 'brow': return `<g>${crop(treatmentArt('henna'), '50 4 246 167')}</g>`;
    case 'lash': return `<g>${crop(treatmentArt('lashes'), '50 4 246 167')}</g>`;
    case 'scrub': return brush(108, 74, 1.5) + [[52, 40, 13], [70, 82, 9], [40, 74, 6], [166, 36, 11], [182, 76, 15], [160, 104, 7]].map(([x, y, r], i) => moving('float', i, `<circle cx="${x}" cy="${y}" r="${r}" fill="#eaf5f5" stroke="${C.aqua}" stroke-width="2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff"/>`)).join('');
    case 'makeup': return `<defs>${glossy(g, C.gold)}</defs>${moon(168, 44, 1)}${star(120, 26, 0.4, C.gold)}${star(196, 88, 0.45, C.gold)}<rect x="60" y="74" width="34" height="48" rx="4" fill="${C.ink}"/><rect x="64" y="54" width="26" height="24" fill="url(#${g})"/><path d="M67 54 V28 C74 18 84 18 87 22 V54 Z" fill="#c4505a"/><path d="M70 50 V30" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>${mask(134, 92, 0.85)}`;
    case 'window': return `<rect x="52" y="8" width="108" height="112" rx="5" fill="#fff"/><rect x="60" y="16" width="92" height="96" fill="#bfe0ea"/>${glowAt(124, 44, 40, '#ffe39a', 1)}<circle cx="124" cy="44" r="16" fill="${C.sun}"/><path d="M116 56 L64 128 H132 Z" fill="#ffe39a" opacity=".5" class="a-glow"/>${line('M106 16 V112 M60 64 H152', '#fff', 5)}<path d="M50 6 H72 C76 44 70 84 52 122 Z M162 6 H140 C136 44 142 84 160 122 Z" fill="${C.coral}"/>`;
    case 'sleep': return person(2, 'calm') + moon(180, 40, 0.8) + star(30, 34, 0.5, C.gold) + ['146 44 14', '160 26 11'].map((z, i) => { const [x, y, s] = z.split(' '); return moving('float', i, `<text x="${x}" y="${y}" font-size="${+s * 1.6}" font-family="Cormorant Garamond, serif" font-weight="700" fill="${C.teal}">z</text>`); }).join('');
    default: return person(0, 'tired') + moving('float', 0, `<circle cx="164" cy="50" r="25" fill="#fff" fill-opacity=".75" stroke="${C.gold}" stroke-width="5"/><path d="M182 68 L200 90" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="162" cy="52" r="8" fill="#d9705f" opacity=".75"/><circle cx="159" cy="49" r="2.4" fill="#fff"/>`);
  }
}
