<script lang="ts">
  import { onMount } from 'svelte';
  import { host, at, drop, star, sun, jar, C } from '../lib/art';
  import { celebrate } from '../lib/celebrate';
  import { progress, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burst } from '../lib/sparks';
  import { track } from '../lib/stats';
  import Head from '../ui/Head.svelte';

  const DURATION = 40;
  const SHIELD = 6;
  type Kind = 'drop' | 'gold' | 'sun' | 'star' | 'cream';
  type Falling = { x: number; y: number; speed: number; kind: Kind; swing: number; age: number };
  type Label = { x: number; y: number; age: number; text: string; color: string };

  let canvas: HTMLCanvasElement;
  let phase = $state<'ready' | 'count' | 'play' | 'over'>('ready');
  let caught = $state(0);
  let left = $state(DURATION);
  let combo = $state(0);
  let countdown = $state(3);
  let record = $state(false);
  let shieldLeft = $state(0);
  const times = $derived(combo >= 12 ? 3 : combo >= 6 ? 2 : 1);

  let time = DURATION, counting = 0, shield = 0;
  let target = 0.5; // basket position, 0..1 of the width
  let x = 0.5;
  let items: Falling[] = [];
  let labels: Label[] = [];

  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    target = Math.min(1, Math.max(0, (e.clientX - r.left - 50) / (r.width - 100)));
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') target = Math.max(0, target - 0.12);
    if (e.key === 'ArrowRight') target = Math.min(1, target + 0.12);
  }
  function start() {
    caught = combo = shield = shieldLeft = 0;
    left = time = DURATION;
    items = [];
    labels = [];
    record = false;
    countdown = 3;
    counting = 0;
    phase = 'count';
    play('count', 1);
    canvas.focus();
  }
  function finish() {
    phase = 'over';
    items = [];
    shield = shieldLeft = 0;
    record = caught > progress.bestDrops;
    if (record) progress.bestDrops = caught;
    complete('taras');
    track('room-taras');
    celebrate();
  }

  onMount(() => {
    const ctx = canvas.getContext('2d')!;
    /** Draws SVG art once into a small canvas, which is much faster to repeat than SVG. */
    const sprite = (art: string, box: string, w: number, h: number) => {
      const c = document.createElement('canvas'), img = new Image();
      c.width = w * 3;
      c.height = h * 3;
      img.onload = () => c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 3}" height="${h * 3}" viewBox="${box}">${art}</svg>`)}`;
      return { c, w, h };
    };
    const smile = sprite(host(), '-112 -100 224 229', 124, 126.8);
    const laugh = sprite(host(false, 'glow'), '-112 -100 224 229', 124, 126.8);
    const ART: Record<Kind, ReturnType<typeof sprite>> = {
      drop: sprite(drop(0, 0, 1, '#3f7f86'), '-26 -30 52 64', 42, 51.7),
      gold: sprite(drop(0, 0, 1, '#e8b64c'), '-26 -30 52 64', 48, 59),
      sun: sprite(sun(0, 0), '-42 -42 84 84', 66, 66),
      star: sprite(star(0, 0, 1.2, '#ffd978'), '-32 -32 64 64', 58, 58),
      cream: sprite(at(0, 2, 1, jar(0, 0, 1, C.coral)), '-32 -32 64 64', 58, 58),
    };
    let raf = 0, then = performance.now(), spawn = 0, hurt = 0, joy = 0, squash = 0, lean = 0, shake = 0;

    const cloud = (cx: number, cy: number, k: number, alpha: number) => {
      ctx.fillStyle = `rgb(255 255 255 / ${alpha})`;
      ctx.beginPath();
      for (const [dx, dy, r] of [[-34, 4, 17], [-12, -8, 24], [16, -4, 20], [36, 6, 14]]) {
        ctx.moveTo(cx + (dx + r) * k, cy + dy * k);
        ctx.arc(cx + dx * k, cy + dy * k, r * k, 0, 7);
      }
      ctx.roundRect?.(cx - 48 * k, cy + 2 * k, 96 * k, 18 * k, 9 * k);
      ctx.fill();
    };
    const hill = (W: number, H: number, base: number, size: number, shift: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-20, H);
      for (let px = -20; px <= W + 20; px += 12) ctx.lineTo(px, H - base - Math.sin(px / 74 + shift) * size - Math.sin(px / 31 + shift * 2) * size * 0.25);
      ctx.lineTo(W + 20, H);
      ctx.fill();
    };

    const hit = (i: Falling, px: number, py: number, rect: DOMRect) => {
      const say = (text: string, color: string) => labels.push({ x: i.x, y: py - 14, age: 0, text, color });
      const sx = rect.left + i.x, sy = rect.top + py;
      if (i.kind === 'sun') {
        if (shield > 0) {
          say('SPF!', C.teal);
          play('bonus');
          burst(sx, sy, 16, 1.1);
          return;
        }
        caught = Math.max(0, caught - 2);
        combo = 0;
        hurt = 0.45;
        shake = 1;
        say('−2', '#c2402a');
        play('ouch');
        navigator.vibrate?.(60);
        return;
      }
      combo++;
      const points = (i.kind === 'star' ? 3 : i.kind === 'gold' ? 2 : 1) * times;
      caught += points;
      squash = 1;
      joy = 0.8;
      say(`+${points}`, i.kind === 'drop' ? '#2f6a70' : '#a06a1c');
      if (i.kind === 'cream') {
        shield = SHIELD;
        play('bonus');
        burst(sx, sy, 20, 1.2);
      } else if (i.kind === 'star') {
        play('bonus');
        burst(sx, sy, 18, 1.1);
      } else {
        play('catch', combo % 8);
        burst(sx, sy, 6, 0.6, i.kind === 'gold' ? undefined : ['#3f7f86', '#a9d0c9', '#ffffff'], 'drop');
      }
      if (combo === 6 || combo === 12) labels.push({ x: px, y: py - 90, age: 0, text: `Seria ×${times}!`, color: '#a06a1c' });
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000); // a hidden tab pauses instead of jumping
      then = now;
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(2.5, devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      shake = Math.max(0, shake - dt * 3);
      ctx.setTransform(dpr, 0, 0, dpr, Math.sin(now / 18) * shake * 6 * dpr, 0);
      ctx.clearRect(-10, 0, W + 20, H);
      const before = x;
      x += (target - x) * Math.min(1, dt * 14);
      lean += ((x - before) / Math.max(dt, 0.001) * 0.11 - lean) * Math.min(1, dt * 12);
      const bx = 50 + x * (W - 100), by = H - 66;
      const side = (x - 0.5) * -1; // the view shifts against the player, which gives it depth

      // Clouds, hills and the terrace rail
      for (const [k, v, cy, a] of [[1.15, 9, 0.16, 0.85], [0.75, 6, 0.32, 0.6], [0.95, 12, 0.48, 0.5]])
        cloud(((now / 1000) * v + k * 260) % (W + 160) - 80 + side * 14 * k, H * cy, k, a);
      hill(W, H, 118, 15, 0.6 + side * 0.12, '#b5d5c4');
      hill(W, H, 84, 13, 2.4 + side * 0.26, '#94bfa9');
      ctx.fillStyle = '#fffaf5';
      for (let px = -30; px < W + 40; px += 30) ctx.fillRect(px + side * 34, H - 74, 5, 74);
      ctx.beginPath(); ctx.roundRect?.(-10, H - 82, W + 20, 10, 5); ctx.fill();

      if (phase === 'count') {
        counting += dt;
        if (counting >= 0.7) {
          counting = 0;
          countdown--;
          play('count', countdown);
          if (countdown <= 0) { phase = 'play'; spawn = 0; }
        }
      }
      if (phase === 'play') {
        time -= dt;
        shield = Math.max(0, shield - dt);
        shieldLeft = Math.ceil(shield);
        left = Math.max(0, Math.ceil(time));
        const rush = 1 - time / DURATION; // faster and denser towards the end
        spawn -= dt;
        if (spawn <= 0) {
          spawn = 0.62 - rush * 0.27;
          const r = Math.random();
          const kind: Kind = r < 0.16 + rush * 0.08 ? 'sun' : r < 0.31 ? 'star' : r < 0.36 && shield <= 0 ? 'cream' : r < 0.52 ? 'gold' : 'drop';
          items.push({ x: 30 + Math.random() * (W - 60), y: -36, speed: (125 + Math.random() * 80) * (1 + rush * 0.75), kind, swing: Math.random() * 7, age: 0 });
        }
        const rect = canvas.getBoundingClientRect();
        items = items.filter((i) => {
          i.age += dt;
          i.y += i.speed * dt;
          if (i.y > by - 18 && i.y < by + 26 && Math.abs(i.x - bx) < 60) {
            hit(i, bx, by, rect);
            return false;
          }
          if (i.y < H + 36) return true;
          if (i.kind !== 'sun') combo = 0;
          return false;
        });
        if (time <= 0) finish();
      }

      for (const i of items) {
        const s = ART[i.kind];
        if (i.kind === 'drop' || i.kind === 'gold') {
          const trail = ctx.createLinearGradient(0, i.y - 62, 0, i.y);
          trail.addColorStop(0, 'rgb(255 255 255 / 0)');
          trail.addColorStop(1, 'rgb(255 255 255 / 0.55)');
          ctx.fillStyle = trail;
          ctx.beginPath(); ctx.moveTo(i.x, i.y - 62); ctx.lineTo(i.x + 9, i.y); ctx.lineTo(i.x - 9, i.y); ctx.fill();
        }
        ctx.save();
        ctx.translate(i.x, i.y);
        if (i.kind === 'sun') ctx.rotate(i.age * 0.9);
        else if (i.kind === 'star') { const k = 1 + Math.sin(i.age * 7) * 0.12; ctx.rotate(i.age * 0.8); ctx.scale(k, k); }
        else if (i.kind === 'cream') ctx.rotate(Math.sin(i.age * 4 + i.swing) * 0.25);
        else { const k = Math.sin(i.age * 8 + i.swing) * 0.05; ctx.scale(1 - k, 1 + k); }
        ctx.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h);
        ctx.restore();
      }

      // Sylwia with the basket
      squash = Math.max(0, squash - dt * 5);
      joy = Math.max(0, joy - dt);
      hurt = Math.max(0, hurt - dt);
      const idle = Math.sin(now / 420) * 2;
      ctx.save();
      ctx.translate(bx, by + 34);
      ctx.rotate(Math.max(-0.2, Math.min(0.2, lean)));
      ctx.scale(1 + squash * 0.06, 1 - squash * 0.08);
      const s = joy > 0 && !hurt ? laugh : smile;
      ctx.drawImage(s.c, -s.w / 2, -s.h - 24 + idle, s.w, s.h);
      if (shield > 0) {
        const fade = Math.min(1, shield), bubble = ctx.createRadialGradient(0, -62, 50, 0, -62, 92);
        bubble.addColorStop(0, 'rgb(255 255 255 / 0)');
        bubble.addColorStop(0.85, `rgb(169 208 201 / ${0.4 * fade})`);
        bubble.addColorStop(1, `rgb(255 255 255 / ${0.9 * fade})`);
        ctx.fillStyle = bubble;
        ctx.beginPath(); ctx.arc(0, -62, 90 + Math.sin(now / 160) * 2, 0, 7); ctx.fill();
      }
      const weave = ctx.createLinearGradient(0, -34, 0, 14);
      weave.addColorStop(0, hurt > 0 ? '#ff8a5c' : '#e9b98f');
      weave.addColorStop(1, hurt > 0 ? '#d9492b' : '#a9744c');
      ctx.fillStyle = weave;
      ctx.beginPath(); ctx.moveTo(-60, -30); ctx.bezierCurveTo(-54, 18, 54, 18, 60, -30); ctx.fill();
      ctx.strokeStyle = 'rgb(110 66 38 / 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = -48; k <= 48; k += 12) { ctx.moveTo(k, -30); ctx.quadraticCurveTo(k * 0.95, -8, k * 0.78, 4); }
      ctx.moveTo(-56, -17); ctx.quadraticCurveTo(0, -8, 56, -17);
      ctx.moveTo(-48, -5); ctx.quadraticCurveTo(0, 5, 48, -5);
      ctx.stroke();
      ctx.fillStyle = '#fbe3cb';
      ctx.beginPath(); ctx.roundRect?.(-65, -37, 130, 12, 6); ctx.fill();
      ctx.fillStyle = C.coral;
      ctx.beginPath(); ctx.moveTo(0, -27); ctx.bezierCurveTo(-22, -42, -26, -14, 0, -25); ctx.bezierCurveTo(26, -14, 22, -42, 0, -27); ctx.fill();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.font = '700 25px Figtree, sans-serif';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      labels = labels.filter((l) => (l.age += dt) < 0.95);
      for (const l of labels) {
        const lx = Math.min(W - 60, Math.max(60, l.x));
        ctx.globalAlpha = Math.min(1, (0.95 - l.age) * 3);
        ctx.strokeStyle = '#fff';
        ctx.fillStyle = l.color;
        ctx.strokeText(l.text, lx, l.y - l.age * 62);
        ctx.fillText(l.text, lx, l.y - l.age * 62);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:window onkeydown={key} />

<main class="screen fixed">
  <Head id="taras" title="Złap serum" />
  <div class="score">
    <span>Krople: {#key caught}<b>{caught}</b>{/key}</span>
    {#if shieldLeft > 0}<i class="spf">SPF {shieldLeft} s</i>{:else if times > 1}<i>Seria ×{times}</i>{/if}
    <span class={{ hurry: phase === 'play' && left <= 5 }}>0:{String(left).padStart(2, '0')}</span>
  </div>
  <div class="field">
    <canvas bind:this={canvas} tabindex="-1" aria-label="Gra: przesuwaj palcem, aby łapać krople"
      onpointerdown={aim} onpointermove={aim}></canvas>
    {#if phase === 'count' && countdown > 0}
      {#key countdown}<div class="number" aria-hidden="true">{countdown}</div>{/key}
    {:else if phase === 'ready' || phase === 'over'}
      <div class="panel">
        <h1>{phase === 'over' ? 'Koszyk pełen blasku' : 'Łap krople serum'}</h1>
        {#if phase === 'over'}
          <p class="total">{caught}</p>
          <p>{record ? 'Nowy rekord! ' : `Twój rekord: ${progress.bestDrops}. `}Pamiętaj o ochronie przed słońcem!</p>
          <button class="btn" onclick={() => go('mapa')}>Dalej</button>
          <button class="link" onclick={start}>Zagraj jeszcze raz</button>
        {:else}
          <p>Przesuwaj palcem w lewo i prawo. Łap po kolei, a seria pomnoży punkty.</p>
          <ul>
            <li><svg viewBox="-42 -42 84 84" aria-hidden="true">{@html star(0, 0, 1.3)}</svg>+3 punkty</li>
            <li><svg viewBox="-42 -42 84 84" aria-hidden="true">{@html jar(0, 2, 1.1)}</svg>krem SPF chroni</li>
            <li><svg viewBox="-42 -42 84 84" aria-hidden="true">{@html sun(0, 0, 0.95)}</svg>unikaj słońca</li>
          </ul>
          <button class="btn" onclick={start}>Start</button>
        {/if}
      </div>
    {/if}
  </div>
</main>

<style>
  .score { display: flex; justify-content: space-between; align-items: center; padding: 0 20px 6px; font-weight: 600; font-size: 22px; font-variant-numeric: tabular-nums; }
  .score b { display: inline-block; animation: pop 0.25s; }
  .score i { padding: 3px 12px; border-radius: 14px; background: #fbe6b2; font-style: normal; font-size: 16px; animation: pop 0.3s; }
  .score .spf { background: var(--teal); color: #fff; }
  .hurry { color: #b5301b; animation: hurry 0.5s infinite alternate; }
  .field { position: relative; flex: 1; min-height: 0; border-bottom: 22px solid #b98672; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; outline: none; }
  .panel { position: absolute; left: 24px; right: 24px; top: 6%; background: linear-gradient(#fff, #fff8f3); border-radius: 28px; box-shadow: var(--lift), 0 24px 50px rgb(40 80 100 / 0.2); padding: 22px; display: flex; flex-direction: column; gap: 12px; text-align: center; animation: pop 0.45s; }
  .total { font: 700 68px/1 var(--serif); font-variant-numeric: lining-nums; color: #b98022; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; font-size: 14px; font-weight: 500; line-height: 1.2; }
  ul svg { display: block; width: 58px; margin: 0 auto 4px; }
  .number { position: absolute; inset: 0; display: grid; place-items: center; font: 700 150px/1 var(--serif); font-variant-numeric: lining-nums; color: #fff; text-shadow: 0 8px 30px rgb(40 80 100 / 0.45); pointer-events: none; animation: count 0.7s both; }
  @keyframes count { from { transform: scale(2); opacity: 0; } 35%, 70% { transform: none; opacity: 1; } to { transform: scale(0.7); opacity: 0; } }
  @keyframes hurry { to { transform: scale(1.14); } }
</style>
