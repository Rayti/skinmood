/** Small helpers for drawing: palette, color mixing and gradients. */
export const C = {
  ink: '#231f21', coral: '#e8998b', apricot: '#f7dcd3', blush: '#f9ebe6',
  teal: '#3d6a66', aqua: '#a9d0c9', sun: '#f3cf7d', white: '#ffffff', gold: '#dcae52',
};

let count = 0;
/** Gradients and clip paths need ids that are unique in the page. */
export const uid = () => `p${++count}`;

const parts = (hex: string) =>
  hex.length === 4 ? [1, 2, 3].map((i) => parseInt(hex[i] + hex[i], 16)) : [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Blends color `a` towards `b`; both are #rgb or #rrggbb. */
export function mix(a: string, b: string, t: number): string {
  const y = parts(b);
  return '#' + parts(a).map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const stops = (colors: string[], alpha?: number[]) =>
  colors.map((c, i) => `<stop offset="${(i / (colors.length - 1)).toFixed(2)}" stop-color="${c}"${alpha ? ` stop-opacity="${alpha[i]}"` : ''}/>`).join('');

/** Linear gradient. `tilt` 0 runs top to bottom, 1 left to right. */
export const lin = (id: string, colors: string[], tilt = 0, alpha?: number[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${tilt}" y2="${1 - tilt}">${stops(colors, alpha)}</linearGradient>`;

/** Radial gradient. `where` is "cx cy r". */
export function rad(id: string, colors: string[], alpha?: number[], where = '50% 50% 50%'): string {
  const [x, y, r] = where.split(' ');
  return `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(colors, alpha)}</radialGradient>`;
}

export const at = (x: number, y: number, k: number, s: string) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
