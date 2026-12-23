<script lang="ts">
  import { onMount } from 'svelte';
  import { host, DROP, STAR, C } from '../lib/art';
  import { complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import Head from '../ui/Head.svelte';

  const DURATION = 30;
  let canvas: HTMLCanvasElement;
  let playing = $state(false);
  let over = $state(false);
  let caught = $state(0);
  let left = $state(DURATION);

  let time = DURATION;
  let target = 0.5; // basket position, 0..1 of the width
  let x = 0.5;
  type Falling = { x: number; y: number; speed: number; kind: 'drop' | 'sun' | 'star' };
  let items: Falling[] = [];

  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    target = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') target = Math.max(0, target - 0.12);
    if (e.key === 'ArrowRight') target = Math.min(1, target + 0.12);
  }
  function start() {
    caught = 0;
    left = DURATION;
    items = [];
    over = false;
    time = DURATION;
    playing = true;
    canvas.focus();
  }

  onMount(() => {
    const ctx = canvas.getContext('2d')!;
    const sylwia = new Image();
    sylwia.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="212" height="276" viewBox="-106 -116 212 276">${host()}</svg>`)}`;
    const drop = new Path2D(DROP), sparkle = new Path2D(STAR);
    let raf = 0, then = performance.now(), spawn = 0, flash = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000); // a hidden tab pauses instead of jumping
      then = now;
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = devicePixelRatio || 1;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      x += (target - x) * Math.min(1, dt * 14);
      const bx = 45 + x * (W - 90), by = H - 62;

      if (playing) {
        time -= dt;
        left = Math.max(0, Math.ceil(time));
        spawn -= dt;
        if (spawn <= 0) {
          spawn = 0.55;
          const r = Math.random();
          items.push({ x: 24 + Math.random() * (W - 48), y: -30, speed: 130 + Math.random() * 90, kind: r < 0.2 ? 'sun' : r < 0.28 ? 'star' : 'drop' });
        }
        items = items.filter((i) => {
          i.y += i.speed * dt;
          if (i.y > by - 16 && i.y < by + 24 && Math.abs(i.x - bx) < 58) {
            if (i.kind === 'sun') {
              caught = Math.max(0, caught - 2);
              flash = 0.3;
              navigator.vibrate?.(60);
            } else caught += i.kind === 'star' ? 3 : 1;
            return false;
          }
          return i.y < H + 30;
        });
        if (time <= 0) {
          playing = false;
          over = true;
          items = [];
          complete('taras');
          track('room-taras');
        }
      }

      for (const i of items) {
        ctx.save();
        ctx.translate(i.x, i.y);
        if (i.kind === 'sun') {
          ctx.strokeStyle = '#e4572e';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          for (let k = 0; k < 8; k++) {
            ctx.rotate(Math.PI / 4);
            ctx.beginPath(); ctx.moveTo(0, -27); ctx.lineTo(0, -33); ctx.stroke();
          }
          ctx.fillStyle = '#ff7043';
          ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 3;
          ctx.stroke(new Path2D('M-10 -5 L-4 -2 M10 -5 L4 -2 M-7 9 C-3 4 3 4 7 9'));
        } else {
          ctx.fillStyle = i.kind === 'star' ? C.sun : C.teal;
          ctx.fill(i.kind === 'star' ? sparkle : drop);
        }
        ctx.restore();
      }

      if (sylwia.complete) ctx.drawImage(sylwia, bx - 53, by - 104, 106, 138);
      ctx.fillStyle = flash > 0 ? '#ff7043' : C.coral;
      flash -= dt;
      ctx.beginPath(); ctx.moveTo(bx - 58, by + 6); ctx.bezierCurveTo(bx - 52, by + 50, bx + 52, by + 50, bx + 58, by + 6); ctx.fill();
      ctx.fillStyle = C.teal;
      ctx.beginPath(); ctx.roundRect?.(bx - 62, by, 124, 12, 6); ctx.fill();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });
</script>

<svelte:window onkeydown={key} />

<main class="screen fixed" style:background="#cfe3ea">
  <Head id="taras" title="Złap serum" />
  <div class="score"><span>Krople: {caught}</span><span>0:{String(left).padStart(2, '0')}</span></div>
  <div class="field">
    <canvas bind:this={canvas} tabindex="-1" aria-label="Gra: przesuwaj palcem, aby łapać krople"
      onpointerdown={aim} onpointermove={aim}></canvas>
    {#if !playing}
      <div class="panel">
        <h1>{over ? 'Koszyk pełen blasku' : 'Łap krople serum'}</h1>
        <p>{over ? `Twój wynik: ${caught}. Pamiętaj o ochronie przed słońcem!` : 'Przesuwaj palcem w lewo i prawo. Unikaj słońca, a za gwiazdkę dostaniesz więcej.'}</p>
        {#if over}
          <button class="btn" onclick={() => go('mapa')}>Dalej</button>
          <button class="link" onclick={start}>Zagraj jeszcze raz</button>
        {:else}
          <button class="btn" onclick={start}>Start</button>
        {/if}
      </div>
    {/if}
  </div>
</main>

<style>
  .score { display: flex; justify-content: space-between; padding: 0 20px 6px; font-weight: 600; font-size: 22px; }
  .field { position: relative; flex: 1; min-height: 0; border-bottom: 28px solid #b98672; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
  .panel { position: absolute; left: 24px; right: 24px; top: 16%; background: #fff; border-radius: 28px; padding: 22px; display: flex; flex-direction: column; gap: 14px; text-align: center; }
</style>
