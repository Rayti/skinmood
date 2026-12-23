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

/* The salon as a doll house, 350×450. Used on the map and in the puzzle. */
function room(x: number, y: number, wall: string, art: string, light = ''): string {
  const w = uid(), f = uid(), s = uid(), c = uid();
  return `<g transform="translate(${x} ${y})"><defs>${lin(w, [pale(wall, 0.12), wall, dark(wall, 0.1)], 0)}${lin(f, ['#d9a88c', '#a87661'], 0)}${lin(s, ['#4a2430', '#4a2430'], 0, [0.2, 0])}<clipPath id="${c}"><rect width="171" height="140"/></clipPath></defs><g clip-path="url(#${c})"><rect width="171" height="140" fill="url(#${w})"/>` +
    `<rect y="119" width="171" height="5" fill="#fff" opacity=".7"/><rect y="124" width="171" height="16" fill="url(#${f})"/>${line('M30 124 L22 140 M66 124 L62 140 M102 124 L104 140 M140 124 L148 140', '#8f5f4c', 1, 'opacity=".5"')}${art}<rect width="171" height="16" fill="url(#${s})"/>${light}</g></g>`;
}
const glowAt = (x: number, y: number, r: number, c = '#fff1c4', o = 0.8) => {
  const g = uid();
  return `<defs>${rad(g, [c, c], [o, 0])}</defs><circle class="a-glow" cx="${x}" cy="${y}" r="${r}" fill="url(#${g})"/>`;
};
const frame = (x: number, y: number, w: number, h: number, inner: string) =>
  `<g transform="translate(${x} ${y})"><rect x="1.5" y="2.5" width="${w}" height="${h}" rx="2" fill="#4a2430" opacity=".18"/><rect width="${w}" height="${h}" rx="2" fill="#fffaf6" stroke="#d1a146" stroke-width="1.6"/>${inner}</g>`;

export function building(): string {
  const id = [0, 1, 2, 3, 4, 5, 6, 7].map(uid);
  const defs = `<defs>${lin(id[0], ['#fffaf7', '#ecd2c7'], 0)}${lin(id[1], ['#5b8f88', '#2f5753'], 0)}${lin(id[2], ['#f0ad9f', '#c9705f'], 0)}${lin(id[3], ['#fbe1a5', '#d9a84a'], 0)}${lin(id[4], ['#dcaa8e', '#a8745c'], 0)}${lin(id[5], ['#fdf3e2', '#fbdca2', '#f4b8a6'], 0)}${lin(id[6], ['#e9f6f8', '#a9cfdb'], 0)}${lin(id[7], ['#ffffff', '#ffffff'], 0.6, [0.55, 0])}</defs>`;
  const lamp = (x: number, len: number) => `${line(`M${x} 0 V${len}`, C.ink, 1.6)}<path d="M${x - 15} ${len + 14} C${x - 14} ${len - 4} ${x + 14} ${len - 4} ${x + 15} ${len + 14} Z" fill="url(#${id[3]})"/><ellipse cx="${x}" cy="${len + 14}" rx="15" ry="2.6" fill="#fff6d8"/>`;

  const reception = frame(16, 40, 34, 40, `<path d="${STAR}" transform="translate(17 20) scale(.55)" fill="#d1a146"/>`) +
    `<ellipse cx="78" cy="124" rx="58" ry="4" fill="#4a2430" opacity=".22"/><path d="M26 82 H128 V120 C128 124 26 124 26 120 Z" fill="url(#${id[0]})"/>${[38, 50, 62, 74, 86, 98, 110, 122].map((x) => line(`M${x} 86 V121`, '#dbb8aa', 2)).join('')}<rect x="20" y="75" width="114" height="8" rx="3" fill="${C.ink}"/>` +
    bottle(42, 64, 0.42, C.coral) + jar(60, 66, 0.4, C.aqua) + `<path d="M98 75 L102 58 H122 L118 75 Z" fill="#4a3f45"/>` + line('M108 66 H113', '#fff', 1.4) + plant(151, 105, 0.5);
  const consult = `<path d="M18 28 H74 V84 H18 Z" fill="url(#${id[6]})" stroke="#fff" stroke-width="4"/>${line('M46 28 V84 M18 56 H74', '#fff', 2.6)}<path d="M20 30 H44 L22 54 Z" fill="url(#${id[7]})"/>` +
    `<path d="M10 24 H26 C28 50 24 70 13 88 H10 Z M82 24 H66 C64 50 68 70 79 88 H82 Z" fill="url(#${id[2]})" opacity=".9"/>${line('M6 24 H86', '#d1a146', 2.4)}` + frame(108, 30, 46, 34, line('M8 10 H36 M8 17 H30', C.coral, 2.6) + line('M8 25 H22', C.teal, 2.6)) +
    `<ellipse cx="87" cy="126" rx="68" ry="4.5" fill="#4a2430" opacity=".22"/><path d="M22 84 C22 74 50 74 50 84 V104 H58 V118 H22 Z M152 84 C152 74 124 74 124 84 V104 H116 V118 H152 Z" fill="url(#${id[1]})"/>${line('M27 118 V125 M53 118 V125 M147 118 V125 M121 118 V125', '#b98a3a', 2.6)}<ellipse cx="87" cy="95" rx="22" ry="3.8" fill="url(#${id[0]})"/>${line('M87 98 V122 M78 124 H96', '#c9a08c', 3)}` + `<path d="M80 91 C80 86 90 86 90 91 Z" fill="${C.coral}"/>`;
  const cabinet = `<circle cx="40" cy="52" r="24" fill="#fff" stroke="#d1a146" stroke-width="2.4"/><circle cx="40" cy="52" r="20" fill="url(#${id[6]})"/><path d="M27 58 L48 36 M33 64 L55 42" stroke="#fff" stroke-width="3" opacity=".7"/>` +
    `<ellipse cx="84" cy="126" rx="70" ry="4.5" fill="#4a2430" opacity=".22"/><path d="M22 92 C22 82 34 80 44 84 L142 90 C150 90 150 103 142 103 H30 C24 103 22 98 22 92 Z" fill="url(#${id[0]})"/><path d="M58 87 C80 76 112 82 140 90 C146 92 146 98 140 99 H62 Z" fill="url(#${id[2]})" opacity=".85"/><rect x="24" y="78" width="26" height="11" rx="5.5" fill="#fff"/>${line('M44 103 L38 125 M126 103 L132 125', '#b98a3a', 3.4)}` +
    `${line('M150 124 V44 C150 26 132 22 122 32', C.ink, 2.6)}<path d="M108 40 C108 26 132 22 136 34 Z" fill="url(#${id[3]})"/>${glowAt(118, 48, 34)}`;
  const things = [[36, 42, 'j', C.coral], [66, 40, 'b', C.teal], [96, 42, 'j', C.aqua], [124, 40, 'b', C.coral], [42, 92, 'b', C.sun], [72, 94, 'j', C.teal], [102, 92, 'b', C.aqua], [132, 94, 'j', C.sun]] as const;
  const shelf = [57, 109].map((y) => `<rect x="14" y="${y}" width="143" height="6" rx="2" fill="url(#${id[4]})"/><rect x="18" y="${y + 6}" width="135" height="4" fill="#4a2430" opacity=".13"/>${line(`M26 ${y + 6} V${y + 13} M145 ${y + 6} V${y + 13}`, '#b98a3a', 2.6)}`).join('') +
    things.map(([x, y, t, c]) => (t === 'j' ? jar(x, y, 0.62, c) : bottle(x, y + 2, 0.6, c))).join('') + star(150, 40, 0.3, '#fff') + star(18, 88, 0.26, '#fff');
  const lounge = `<path d="M20 34 C20 14 74 14 74 34 V88 H20 Z" fill="url(#${id[5]})" stroke="#fff" stroke-width="4"/><circle cx="47" cy="52" r="10" fill="#fff6d8"/><path d="M22 74 C34 64 46 76 58 68 C66 64 70 68 72 70 V86 H22 Z" fill="#8fb3a4"/>${line('M47 20 V88', '#fff', 2.2)}` +
    `<ellipse cx="96" cy="126" rx="62" ry="4.5" fill="#4a2430" opacity=".22"/><path d="M40 82 C36 66 62 62 68 80 L74 96 L146 98 C154 98 154 112 146 112 H50 C42 112 42 92 40 82 Z" fill="url(#${id[2]})"/><path d="M58 84 C64 76 80 82 80 94 H64 Z" fill="${C.sun}"/>${line('M54 112 L50 125 M140 112 L144 125', '#b98a3a', 3)}` + lamp(122, 26) + glowAt(122, 46, 36) + plant(20, 108, 0.42) +
    `<rect x="152" y="112" width="8" height="12" rx="2" fill="#fff"/><g class="a-flame"><path d="M156 112 C152 107 155 104 156 100 C157 104 160 107 156 112 Z" fill="#ffb03b"/></g>`;
  const terrace = `<rect width="171" height="124" fill="url(#${id[6]})"/>${glowAt(132, 36, 38, '#ffe9a8', 0.95)}<circle cx="132" cy="36" r="14" fill="url(#${id[3]})"/>${cloud(66, 48, 0.62, 0)}${cloud(120, 66, 0.44, 7, '#fff', 0.75)}<path d="M0 100 C30 78 60 90 88 84 C120 74 148 88 171 80 V124 H0 Z" fill="#9cc3ae"/><path d="M0 110 C40 94 80 106 120 98 C144 94 160 100 171 98 V124 H0 Z" fill="#7dac95"/>` +
    [8, 24, 40, 56, 72, 88, 104, 120, 136, 152, 168].map((x) => line(`M${x} 94 V124`, '#fffaf6', 2.6)).join('') + `<rect y="90" width="171" height="5.5" rx="2.6" fill="#fffaf6"/>` + plant(24, 104, 0.5) + plant(150, 108, 0.38) +
    `<path d="M0 8 C20 22 40 22 57 8 C76 22 96 22 114 8 C132 22 152 22 171 8" fill="none" stroke="#7a5b52" stroke-width="1.2"/>${[14, 28, 44, 72, 86, 100, 128, 143, 157].map((x, i) => moving('twinkle', i * 0.6, `<circle cx="${x}" cy="19" r="2.6" fill="#ffd978"/>`)).join('')}`;
  return defs + room(4, 4, '#cfe3ea', terrace) + room(175, 4, '#efc3c8', lounge) + room(4, 152, '#f2ddb4', shelf) +
    room(175, 152, '#bcd6cf', cabinet) + room(4, 300, '#f3c4b8', reception + lamp(77, 16) + glowAt(77, 36, 36)) + room(175, 300, '#d5daea', consult + lamp(96, 8));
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
  const w = uid(), b = uid(), f = uid(), t = uid();
  return `<defs>${lin(w, ['#dcebe6', '#a9cbc2'], 0)}${lin(b, ['#fff', '#ead3c9'], 0)}${lin(f, ['#d9a88c', '#a87661'], 0)}${lin(t, ['#f3b5a8', '#d17f70'], 0)}</defs><rect width="334" height="190" fill="url(#${w})"/><circle cx="116" cy="74" r="66" fill="#fff" opacity=".35"/><rect y="164" width="334" height="26" fill="url(#${f})"/>${plant(26, 134, 0.7)}<ellipse cx="172" cy="172" rx="130" ry="6" fill="#4a2430" opacity=".2"/>` +
    line('M84 146 V170 M262 146 V170', '#b98a3a', 6) + at(116, 74, 0.5, face('calm', COMPANIONS[0].look)) + `<rect x="48" y="118" width="244" height="30" rx="15" fill="url(#${b})"/><path d="M62 128 C100 108 230 112 280 120 C296 124 296 146 280 148 H70 C54 148 52 134 62 128 Z" fill="url(#${t})"/>${line('M78 134 C130 122 220 124 274 132', '#fff', 1.6, 'opacity=".5"')}${extra}`;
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
  const crop = (art: string, box: string) => `<svg x="20" y="4" width="180" height="122" viewBox="${box}">${art}</svg>`;
  const person = (i: number, mood: 'tired' | 'happy' | 'calm') => at(94, 58, 0.62, face(mood, COMPANIONS[i].look));
  const g = uid();
  switch (id) {
    case 'clouds': return `${glowAt(134, 48, 58, '#ffe39a', 0.9)}<circle cx="134" cy="48" r="27" fill="${C.sun}"/>${cloud(88, 78, 1.5, 0, '#b9c1da', 1)}${cloud(150, 96, 1.05, 6, '#d5daea', 1)}`;
    case 'oily': return person(3, 'happy') + moving('float', 0, drop(170, 40, 0.8, C.sun)) + moving('float', 1.5, drop(188, 80, 0.55, C.sun)) + star(34, 44, 0.7, C.gold);
    case 'both': return moving('float', 0, drop(80, 62, 2, C.sun)) + moving('float', 1.6, drop(142, 66, 2, '#4f8f98')) + star(184, 30, 0.6, C.gold);
    case 'brow': return `<g>${crop(treatmentArt('henna'), '50 10 234 158')}</g>`;
    case 'lash': return `<g>${crop(treatmentArt('lashes'), '60 20 234 158')}</g>`;
    case 'scrub': return brush(108, 74, 1.5) + [[52, 40, 13], [70, 82, 9], [40, 74, 6], [166, 36, 11], [182, 76, 15], [160, 104, 7]].map(([x, y, r], i) => moving('float', i, `<circle cx="${x}" cy="${y}" r="${r}" fill="#eaf5f5" stroke="${C.aqua}" stroke-width="2"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff"/>`)).join('');
    case 'makeup': return `<defs>${glossy(g, C.gold)}</defs>${moon(168, 44, 1)}${star(120, 26, 0.4, C.gold)}${star(196, 88, 0.45, C.gold)}<rect x="60" y="74" width="34" height="48" rx="4" fill="${C.ink}"/><rect x="64" y="54" width="26" height="24" fill="url(#${g})"/><path d="M67 54 V28 C74 18 84 18 87 22 V54 Z" fill="#c4505a"/><path d="M70 50 V30" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>${mask(134, 92, 0.85)}`;
    case 'window': return `<rect x="52" y="8" width="108" height="112" rx="5" fill="#fff"/><rect x="60" y="16" width="92" height="96" fill="#bfe0ea"/>${glowAt(124, 44, 40, '#ffe39a', 1)}<circle cx="124" cy="44" r="16" fill="${C.sun}"/><path d="M116 56 L64 128 H132 Z" fill="#ffe39a" opacity=".5" class="a-glow"/>${line('M106 16 V112 M60 64 H152', '#fff', 5)}<path d="M50 6 H72 C76 44 70 84 52 122 Z M162 6 H140 C136 44 142 84 160 122 Z" fill="${C.coral}"/>`;
    case 'sleep': return person(2, 'calm') + moon(180, 40, 0.8) + star(30, 34, 0.5, C.gold) + ['146 44 14', '160 26 11'].map((z, i) => { const [x, y, s] = z.split(' '); return moving('float', i, `<text x="${x}" y="${y}" font-size="${+s * 1.6}" font-family="Cormorant Garamond, serif" font-weight="700" fill="${C.teal}">z</text>`); }).join('');
    default: return person(0, 'tired') + moving('float', 0, `<circle cx="164" cy="50" r="25" fill="#fff" fill-opacity=".75" stroke="${C.gold}" stroke-width="5"/><path d="M182 68 L200 90" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="162" cy="52" r="8" fill="#d9705f" opacity=".75"/><circle cx="159" cy="49" r="2.4" fill="#fff"/>`);
  }
}
