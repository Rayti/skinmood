/** Gold sparks and confetti drawn above the page. The canvas only runs while something is flying. */
import { DROP, STAR } from './art';
import { C } from './paint';

export const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type Shape = 'star' | 'dot' | 'paper' | 'drop';
interface Bit { x: number; y: number; vx: number; vy: number; r: number; spin: number; turn: number; life: number; age: number; color: string; shape: Shape; fall: number }

const GOLD = ['#f3cf7d', '#dcae52', '#fff3cf', '#ffffff'];
const PARTY = ['#f3cf7d', C.coral, C.teal, C.aqua, '#ffffff', '#dcae52'];
let bits: Bit[] = [];
let ctx: CanvasRenderingContext2D | null = null;
let raf = 0, then = 0;
let star: Path2D, drop: Path2D;

function frame(now: number): void {
  const g = ctx!, dt = Math.min(0.04, (now - then) / 1000);
  then = now;
  const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (g.canvas.width !== Math.round(W * dpr) || g.canvas.height !== Math.round(H * dpr)) {
    g.canvas.width = Math.round(W * dpr);
    g.canvas.height = Math.round(H * dpr);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  bits = bits.filter((b) => (b.age += dt) < b.life && b.y < H + 40);
  for (const b of bits) {
    const drag = Math.exp(-dt * (b.shape === 'paper' ? 1.6 : 2.4));
    b.vx *= drag;
    b.vy = b.vy * drag + b.fall * dt;
    b.x += b.vx * dt + (b.shape === 'paper' ? Math.sin(b.age * 5 + b.turn) * 0.7 : 0);
    b.y += b.vy * dt;
    b.turn += b.spin * dt;
    const fade = 1 - b.age / b.life;
    g.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr);
    g.rotate(b.turn);
    g.globalAlpha = Math.min(1, fade * 2.5);
    g.fillStyle = b.color;
    if (b.shape === 'paper') {
      g.scale(1, Math.cos(b.age * 7 + b.spin));
      g.fillRect(-b.r, -b.r * 0.55, b.r * 2, b.r * 1.1);
    } else if (b.shape === 'dot') {
      g.beginPath();
      g.arc(0, 0, b.r * 0.5 * (0.4 + fade), 0, 7);
      g.fill();
    } else {
      const k = (b.r / 20) * (0.35 + fade * 0.75);
      g.scale(k, k);
      g.fill(b.shape === 'star' ? star : drop);
    }
  }
  raf = bits.length ? requestAnimationFrame(frame) : 0;
  if (!raf) g.clearRect(-99, -99, 1, 1);
}

function fly(more: Bit[]): void {
  if (!ctx || calmMotion()) return;
  bits.push(...more);
  if (bits.length > 260) bits.splice(0, bits.length - 260);
  if (!raf) {
    then = performance.now();
    raf = requestAnimationFrame(frame);
  }
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** A burst from a point in window coordinates. */
export function burst(x: number, y: number, n = 14, power = 1, colors = GOLD, shape?: Shape): void {
  fly(Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2, v = (60 + Math.random() * 230) * power;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * power, r: 4 + Math.random() * 9, spin: Math.random() * 6 - 3, turn: Math.random() * 6, life: 0.5 + Math.random() * 0.7, age: 0, color: pick(colors), shape: shape ?? (Math.random() < 0.6 ? 'star' : 'dot'), fall: 160 };
  }));
}
/** A burst from the middle of an element. */
export function burstFrom(el: Element | null | undefined, n = 18, power = 1): void {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n, power);
}
/** Two paper cannons from the lower corners, for finished rooms. */
export function confetti(n = 90): void {
  fly(Array.from({ length: n }, (_, i) => {
    const left = i % 2 === 0, a = -Math.PI / 2 + (left ? 1 : -1) * (0.12 + Math.random() * 0.55), v = 620 + Math.random() * 900;
    return { x: left ? -5 : innerWidth + 5, y: innerHeight * 0.72, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 5, spin: Math.random() * 8 - 4, turn: Math.random() * 6, life: 2.4 + Math.random() * 1.6, age: 0, color: pick(PARTY), shape: Math.random() < 0.7 ? 'paper' : 'star', fall: 420 };
  }));
}

export function attach(canvas: HTMLCanvasElement): () => void {
  ctx = canvas.getContext('2d');
  star = new Path2D(STAR);
  drop = new Path2D(DROP);
  return () => { cancelAnimationFrame(raf); raf = 0; bits = []; ctx = null; };
}
