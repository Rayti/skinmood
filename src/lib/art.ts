/** Drawings ported from the screen sketches. Each function returns SVG markup. */
export const C = {
  ink: '#231f21', coral: '#e8998b', apricot: '#f7dcd3', blush: '#f9ebe6',
  teal: '#3d6a66', aqua: '#a9d0c9', sun: '#f3cf7d', white: '#ffffff',
};

export const at = (x: number, y: number, k: number, s: string) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;

export interface Look { skin: string; shade: string; hair: string; top: string }
export type Mood = 'tired' | 'happy' | 'glow';

export const COMPANIONS = [
  { id: 'roza', name: 'Róża', acc: 'Różę', look: { skin: '#e9a57d', shade: '#cc825b', hair: '#7a2f1d', top: C.coral } },
  { id: 'kaja', name: 'Kaja', acc: 'Kaję', look: { skin: '#8a5236', shade: '#6e3d26', hair: '#22131c', top: C.sun } },
  { id: 'mila', name: 'Miła', acc: 'Miłę', look: { skin: '#ffd9c2', shade: '#eeb294', hair: '#e39a3b', top: C.teal } },
  { id: 'iga', name: 'Iga', acc: 'Igę', look: { skin: '#d99467', shade: '#b97548', hair: '#3c4a78', top: C.aqua } },
] as const;

export function face(mood: Mood, { skin, shade, hair, top }: Look): string {
  let s = `<path d="M-78 -10 C-84 -96 84 -96 78 -10 C92 50 82 92 62 96 L-62 96 C-82 92 -92 50 -78 -10 Z" fill="${hair}"/>`;
  s += `<path d="M-86 150 C-84 96 -44 86 0 86 C44 86 84 96 86 150 Z" fill="${top}"/>`;
  s += `<path d="M-20 50 H20 V88 C20 104 -20 104 -20 88 Z" fill="${shade}"/>`;
  s += `<ellipse cx="-61" cy="4" rx="11" ry="15" fill="${shade}"/><ellipse cx="61" cy="4" rx="11" ry="15" fill="${skin}"/>`;
  s += `<path d="M-60 -12 C-60 -78 60 -78 60 -12 C60 42 30 72 0 72 C-30 72 -60 42 -60 -12 Z" fill="${skin}"/>`;
  s += `<path d="M-62 -8 C-66 -88 66 -88 62 -8 C52 -36 30 -46 6 -50 C-14 -34 -44 -34 -62 -8 Z" fill="${hair}"/>`;
  s += `<path d="M-2 6 C-6 18 -6 22 4 22" fill="none" stroke="${shade}" stroke-width="4" stroke-linecap="round"/>`;
  if (mood === 'tired') {
    s += `<path d="M-38 2 H-16 M16 2 H38" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M-36 14 C-30 19 -24 19 -18 14 M18 14 C24 19 30 19 36 14" fill="none" stroke="${shade}" stroke-width="4" stroke-linecap="round"/><path d="M-13 46 C-5 40 5 40 13 46" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><g fill="${shade}"><circle cx="-40" cy="32" r="4"/><circle cx="36" cy="36" r="5"/><circle cx="24" cy="-24" r="4"/><circle cx="-14" cy="-26" r="3"/></g>`;
  } else {
    s += mood === 'glow'
      ? `<path d="M-38 4 C-32 -7 -22 -7 -16 4 M16 4 C22 -7 32 -7 38 4" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`
      : `<g fill="${C.ink}"><circle cx="-26" cy="0" r="6"/><circle cx="26" cy="0" r="6"/></g><g fill="#fff"><circle cx="-24" cy="-2" r="2"/><circle cx="28" cy="-2" r="2"/></g>`;
    s += `<ellipse cx="-38" cy="24" rx="12" ry="8" fill="${C.coral}" opacity=".6"/><ellipse cx="38" cy="24" rx="12" ry="8" fill="${C.coral}" opacity=".6"/><path d="M-19 36 C-12 56 12 56 19 36 Z" fill="${C.ink}"/><path d="M-13 38 H13 L11 43 H-11 Z" fill="#fff"/>`;
  }
  return s;
}

/** Cartoon Sylwia. With `brush` she holds her three brushes. */
export function host(brush = false): string {
  const H1 = '#231a22', H2 = '#43323f', SK = '#f6cdb2', SH = '#e0a98b';
  let s = `<path d="M-66 10 C-84 -108 84 -112 78 0 C82 60 100 100 96 150 H-74 C-82 100 -62 60 -66 10 Z" fill="${H1}"/>`;
  s += `<path d="M-84 150 C-84 104 -52 92 -22 88 H22 C52 92 86 104 88 150 Z" fill="#fff"/><path d="M22 88 C52 92 86 104 88 150 H52 C54 124 42 104 22 88 Z" fill="#ead9d3"/><path d="M-26 88 C-16 114 16 114 26 88 Z" fill="${SK}"/>`;
  s += `<path d="M-19 50 H19 V88 C19 102 -19 102 -19 88 Z" fill="${SH}"/>`;
  s += `<path d="M-56 -12 C-56 -78 58 -78 58 -12 C58 38 30 73 1 73 C-28 73 -56 38 -56 -12 Z" fill="${SK}"/>`;
  s += `<path d="M12 -66 C-20 -66 -46 -46 -52 -12 C-54 24 -56 60 -66 92 C-84 40 -84 -98 6 -90 C96 -98 92 10 90 60 C90 100 92 130 84 150 H40 C62 100 62 40 56 4 C52 -26 38 -52 12 -66 Z" fill="${H1}"/><path d="M34 -66 C72 -48 72 20 74 70 C75 100 74 126 66 148" fill="none" stroke="${H2}" stroke-width="5" stroke-linecap="round"/><path d="M-28 -66 C-58 -46 -62 -10 -62 26" fill="none" stroke="${H2}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M-40 -14 C-32 -23 -22 -23 -13 -17 M14 -18 C23 -25 35 -24 42 -14" fill="none" stroke="${H1}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<g fill="#fff"><ellipse cx="-25" cy="1" rx="11" ry="8"/><ellipse cx="28" cy="1" rx="11" ry="8"/></g><g fill="${H1}"><circle cx="-24" cy="1" r="6.5"/><circle cx="29" cy="1" r="6.5"/></g><g fill="#fff"><circle cx="-22" cy="-1" r="2"/><circle cx="31" cy="-1" r="2"/></g><path d="M-38 1 C-34 -9 -18 -10 -13 1 M16 1 C20 -10 36 -9 42 0 L46 -4" fill="none" stroke="${H1}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M0 6 C-4 18 -4 23 6 22" fill="none" stroke="${SH}" stroke-width="4" stroke-linecap="round"/><ellipse cx="-35" cy="24" rx="11" ry="7" fill="${C.coral}" opacity=".5"/><ellipse cx="38" cy="24" rx="11" ry="7" fill="${C.coral}" opacity=".5"/>`;
  s += `<path d="M-23 34 C-10 38 14 38 26 33 C20 60 -14 60 -23 34 Z" fill="#c4505a"/><path d="M-17 37 C-6 40 10 40 20 37 C14 49 -10 49 -17 37 Z" fill="#fff"/>`;
  if (brush) {
    const b = (a: number, c: string) =>
      `<g transform="rotate(${a})"><rect x="-4" y="-52" width="8" height="54" rx="3" fill="${C.ink}"/><rect x="-6" y="-62" width="12" height="14" fill="${C.sun}"/><path d="M-6 -62 C-16 -78 -10 -92 0 -94 C10 -92 16 -78 6 -62 Z" fill="${c}"/></g>`;
    s += `<path d="M-84 150 C-92 134 -100 120 -98 106 L-78 104 C-74 120 -60 134 -56 150 Z" fill="#fff"/><g transform="translate(-88 100)">${b(-24, C.coral)}${b(0, '#fff')}${b(22, C.teal)}<path d="M-16 -8 C-16 -18 14 -18 16 -8 V8 C14 18 -12 18 -16 8 Z" fill="${SK}"/><path d="M-13 -3 H12 M-13 5 H12" stroke="${SH}" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  return s;
}

export const DROP = 'M0 -24 C8 -8 17 0 17 11 A17 17 0 0 1 -17 11 C-17 0 -8 -8 0 -24 Z';
export const STAR = 'M0 -24 C2 -6 5 -3 20 0 C5 3 2 6 0 24 C-2 6 -5 3 -20 0 C-5 -3 -2 -6 0 -24 Z';
export const drop = (x: number, y: number, k = 1, c = C.teal) =>
  at(x, y, k, `<path d="${DROP}" fill="${c}"/><path d="M-9 10 A9 9 0 0 0 -2 19" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);
export const star = (x: number, y: number, k = 1, c = C.sun) => at(x, y, k, `<path d="${STAR}" fill="${c}"/>`);
export const sun = (x: number, y: number, k = 1) =>
  at(x, y, k, '<g stroke="#e4572e" stroke-width="6" stroke-linecap="round"><path d="M0 -34 V-27 M0 27 V34 M-34 0 H-27 M27 0 H34 M-24 -24 L-19 -19 M19 19 L24 24 M-24 24 L-19 19 M19 -19 L24 -24"/></g><circle r="20" fill="#ff7043"/><path d="M-10 -5 L-4 -2 M10 -5 L4 -2 M-7 9 C-3 4 3 4 7 9" stroke="#231f21" stroke-width="3" fill="none" stroke-linecap="round"/>');
export const plant = (x: number, y: number, k = 1) =>
  at(x, y, k, '<path d="M0 0 C-4 -40 -34 -50 -40 -70 C-14 -70 0 -50 0 -20 C2 -60 16 -84 40 -88 C42 -56 20 -36 4 0 Z" fill="#5c8370"/><path d="M-22 0 H22 L16 38 H-16 Z" fill="#fff"/><path d="M4 0 H22 L16 38 H4 Z" fill="#ecd3c6"/>');
export const jar = (x: number, y: number, k = 1, c = C.coral) =>
  at(x, y, k, `<rect x="-20" y="-26" width="40" height="14" rx="4" fill="${C.ink}"/><rect x="-24" y="-12" width="48" height="34" rx="8" fill="${c}"/><rect x="-24" y="0" width="48" height="12" fill="#fff"/>`);
export const bottle = (x: number, y: number, k = 1, c = C.teal) =>
  at(x, y, k, `<rect x="-6" y="-44" width="12" height="16" rx="4" fill="${C.ink}"/><path d="M-16 -20 C-16 -28 16 -28 16 -20 V18 C16 24 -16 24 -16 18 Z" fill="${c}"/><rect x="-16" y="-8" width="32" height="16" fill="#fff"/>`);
export const mask = (x: number, y: number, k = 1) =>
  at(x, y, k, `<path d="M-24 -10 C-24 -36 24 -36 24 -10 C24 14 12 28 0 28 C-12 28 -24 14 -24 -10 Z" fill="${C.aqua}"/><ellipse cx="-10" cy="-8" rx="6" ry="4" fill="#fff"/><ellipse cx="10" cy="-8" rx="6" ry="4" fill="#fff"/><path d="M-7 12 C-3 16 3 16 7 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
export const roller = (x: number, y: number, k = 1) =>
  at(x, y, k, `<g transform="rotate(35)"><rect x="-4" y="-6" width="8" height="38" rx="4" fill="${C.ink}"/><rect x="-18" y="-26" width="36" height="20" rx="10" fill="#5c8370"/></g>`);
export const brush = (x: number, y: number, k = 1) =>
  at(x, y, k, `<g transform="rotate(30)"><rect x="-4" y="-4" width="8" height="36" rx="3" fill="${C.ink}"/><rect x="-6" y="-14" width="12" height="14" fill="${C.sun}"/><path d="M-6 -14 C-16 -30 -10 -40 0 -42 C10 -40 16 -30 6 -14 Z" fill="${C.coral}"/></g>`);

/** Memory card pictures, drawn in a 70×70 box. */
export const ITEMS: Record<string, string> = {
  mask: mask(35, 38, 1.05), bottle: bottle(35, 45, 1), jar: jar(35, 37, 1.1),
  drop: drop(35, 36, 1.15), brush: brush(35, 40, 0.85), roller: roller(35, 34, 1.05),
};

/* The salon as a doll house, 350×450. Used on the map and in the puzzle. */
const room = (x: number, y: number, c: string, s: string) =>
  `<g transform="translate(${x} ${y})"><rect width="171" height="140" fill="${c}"/><rect y="124" width="171" height="16" fill="#b98672"/>${s}</g>`;

export function building(): string {
  const desk = `<rect x="30" y="80" width="86" height="44" rx="6" fill="${C.ink}"/><rect x="24" y="72" width="98" height="12" rx="4" fill="#fff"/>`;
  const bed = `<rect x="26" y="84" width="112" height="16" rx="8" fill="#fff"/><path d="M40 100 V124 M124 100 V124" stroke="${C.ink}" stroke-width="7"/><circle cx="130" cy="34" r="16" fill="${C.sun}"/><path d="M130 50 V84" stroke="${C.ink}" stroke-width="5"/>`;
  const shelf = `<rect x="18" y="58" width="134" height="7" fill="${C.ink}"/><rect x="18" y="112" width="134" height="7" fill="${C.ink}"/>${jar(44, 38, 0.85)}${bottle(84, 40, 0.8)}${jar(124, 38, 0.85, C.aqua)}${bottle(48, 94, 0.8, C.coral)}${jar(88, 92, 0.85, C.sun)}${bottle(128, 94, 0.8)}`;
  const chairs = `<path d="M24 76 H56 V124 H24 Z M112 76 H144 V124 H112 Z" fill="${C.teal}"/><rect x="66" y="92" width="36" height="8" rx="3" fill="#fff"/><path d="M84 100 V124" stroke="#fff" stroke-width="6"/><rect x="58" y="18" width="54" height="38" rx="5" fill="#fff"/><path d="M68 30 H100 M68 42 H90" stroke="${C.coral}" stroke-width="5"/>`;
  const terrace = `<circle cx="130" cy="34" r="20" fill="${C.sun}"/>${plant(40, 84, 0.8)}<path d="M0 90 H171 M66 90 V124 M96 90 V124 M126 90 V124 M156 90 V124" stroke="#fff" stroke-width="6"/>`;
  const relax = `<path d="M30 94 C30 64 72 64 80 94 L142 98 V114 H30 Z" fill="${C.coral}"/><path d="M126 20 V50" stroke="${C.ink}" stroke-width="4"/><path d="M106 58 C106 38 146 38 146 58 Z" fill="${C.sun}"/>${plant(24, 86, 0.6)}`;
  return room(4, 4, '#cfe3ea', terrace) + room(175, 4, '#efc3c8', relax) + room(4, 152, '#f0dbb0', shelf) +
    room(175, 152, '#bcd6cf', bed) + room(4, 300, '#f3c4b8', desk + plant(146, 86, 0.7)) + room(175, 300, '#d8dcea', chairs);
}

/* Treatment illustrations, 334×190. */
function eye(brow: 'soft' | 'sharp' | 'comb', lash: number, bg = '#f1c3b7'): string {
  const skin = '#f6cdb2', shade = '#e0a98b', hair = '#4a2a22';
  let o = `<rect width="334" height="190" fill="${skin}"/><path d="M0 0 H334 V34 C230 6 100 6 0 40 Z" fill="${bg}"/>`;
  if (brow === 'comb') {
    const shape = 'M62 76 C104 22 190 14 272 62 C196 50 122 58 70 92 Z';
    o += `<defs><clipPath id="brow"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="#9a6b5a"/><g clip-path="url(#brow)">`;
    for (let k = 0; k < 22; k++) {
      const x = 52 + k * 9.6;
      o += `<path d="M${x.toFixed(0)} 98 C${(x + 4).toFixed(0)} 72 ${(x + 16).toFixed(0)} 48 ${(x + 44).toFixed(0)} 22" fill="none" stroke="${hair}" stroke-width="4.5"/>`;
    }
    o += '</g>';
  } else if (brow === 'sharp') {
    o += `<path d="M66 70 C110 32 190 24 270 64 C196 46 124 48 72 88 Z" fill="${hair}"/>`;
  } else {
    o += `<path d="M72 74 C116 42 190 36 262 64 C194 50 124 56 76 84 Z" fill="${hair}" opacity=".75"/>`;
  }
  o += `<defs><clipPath id="lid"><path d="M86 128 Q167 56 252 120 Q172 170 86 128 Z"/></clipPath></defs><g clip-path="url(#lid)"><rect x="80" y="60" width="180" height="110" fill="#fff"/><circle cx="168" cy="114" r="31" fill="${C.teal}"/><circle cx="168" cy="114" r="15" fill="${C.ink}"/><circle cx="178" cy="103" r="7" fill="#fff"/></g>`;
  o += `<path d="M94 106 Q167 42 246 100" fill="none" stroke="${shade}" stroke-width="4" stroke-linecap="round"/><path d="M86 128 Q172 170 252 120" fill="none" stroke="${shade}" stroke-width="4"/>`;
  for (let k = 0; k < 13; k++) {
    const t = 0.04 + k * 0.077;
    const x = (1 - t) ** 2 * 86 + 2 * t * (1 - t) * 167 + t * t * 252;
    const y = (1 - t) ** 2 * 128 + 2 * t * (1 - t) * 56 + t * t * 120;
    const a = ((-150 + t * 125) * Math.PI) / 180;
    const L = lash * (0.72 + 0.4 * t);
    o += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} Q${(x + Math.cos(a) * L * 0.7).toFixed(0)} ${(y + Math.sin(a) * L * 0.35).toFixed(0)} ${(x + Math.cos(a) * L).toFixed(0)} ${(y + Math.sin(a) * L).toFixed(0)}" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  }
  return o + `<path d="M86 128 Q167 56 252 120" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
}
const bedPic = (extra: string) =>
  `<rect width="334" height="190" fill="#bcd6cf"/><rect y="164" width="334" height="26" fill="#b98672"/><rect x="50" y="120" width="234" height="26" rx="13" fill="#fff"/><path d="M76 146 V174 M258 146 V174" stroke="${C.ink}" stroke-width="10"/>${at(116, 70, 0.52, face('glow', COMPANIONS[0].look))}${extra}`;

export function treatmentArt(id: string): string {
  switch (id) {
    case 'henna': return eye('sharp', 14);
    case 'brows': return eye('comb', 14, '#d8dcea');
    case 'lift': return eye('soft', 32, '#efc3c8');
    case 'lashes': return eye('soft', 44, '#cfe3ea');
    case 'hydrogen': return bedPic(drop(214, 60, 1) + drop(252, 36, 0.7) + drop(284, 74, 1.1) + star(238, 92, 0.7, C.white));
    default: return bedPic(`<circle cx="270" cy="42" r="24" fill="${C.sun}"/><path d="M270 66 V120" stroke="${C.ink}" stroke-width="7"/>`);
  }
}
