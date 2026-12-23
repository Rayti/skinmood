<script lang="ts">
  import { at, face, star, bottle, mask, jar, COMPANIONS, C } from '../lib/art';
  import { progress, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import Head from '../ui/Head.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
  const tired = face('tired', { ...buddy.look });
  const clean = face('happy', buddy.look);
  const glowing = face('glow', buddy.look);
  const MASK = `<path d="M-52 -20 C-52 -62 52 -62 52 -20 C52 36 28 64 0 64 C-28 64 -52 36 -52 -20 Z" fill="${C.aqua}"/><g fill="#fff"><ellipse cx="-26" cy="0" rx="14" ry="10"/><ellipse cx="26" cy="0" rx="14" ry="10"/><ellipse cx="0" cy="42" rx="18" ry="10"/></g>`;
  const STEPS = [
    { name: 'Oczyszczanie', hint: 'Przesuwaj palcem po twarzy, aby ją oczyścić.', icon: bottle(30, 34, 0.75) },
    { name: 'Maska', hint: 'Teraz rozprowadź maskę na całej twarzy.', icon: mask(30, 30, 0.8) },
    { name: 'Krem', hint: 'Zmyj maskę i wklep krem, aż twarz zacznie lśnić.', icon: jar(30, 31, 0.85) },
  ];

  // Points on the face; a step is done when enough of them were touched.
  const POINTS: [number, number][] = [];
  for (let y = -60; y <= 60; y += 12)
    for (let x = -54; x <= 54; x += 12) if ((x / 60) ** 2 + (y / 68) ** 2 <= 1) POINTS.push([x, y]);
  const R = 24;

  let step = $state(0);
  let strokes = $state<[number, number][][]>([[], [], []]);
  let touched = new Set<number>();
  let painting = false;
  let svg: SVGSVGElement;
  const done = $derived(step >= STEPS.length);

  function paint(e: PointerEvent) {
    if (!painting || done) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    const x = p.x / 2, y = p.y / 2;
    strokes[step].push([x, y]);
    POINTS.forEach(([px, py], i) => { if ((px - x) ** 2 + (py - y) ** 2 < R * R) touched.add(i); });
    if (touched.size >= POINTS.length * 0.75) advance();
  }
  function down(e: PointerEvent) {
    painting = true;
    svg.setPointerCapture(e.pointerId);
    paint(e);
  }
  function advance() {
    step++;
    touched = new Set();
    painting = false;
    if (step >= STEPS.length) {
      complete('gabinet');
      track('room-gabinet');
    }
  }
  const dots = (i: number) => strokes[i].map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" fill="#fff"/>`).join('');
  const full = '<rect x="-100" y="-110" width="200" height="280" fill="#fff"/>';
</script>

<main class="screen fixed" style:background="#bcd6cf">
  <Head id="gabinet" title="Czas na blask" />
  <div class="stage">
    <svg bind:this={svg} viewBox="-190 -190 380 400" role="application" aria-label="Twarz: przesuwaj po niej palcem"
      onpointerdown={down} onpointermove={paint} onpointerup={() => (painting = false)} onpointercancel={() => (painting = false)}>
      <defs>
        {#each [0, 1, 2] as i (i)}
          <mask id="m{i}" maskUnits="userSpaceOnUse" x="-100" y="-110" width="200" height="280">{@html step > i ? full : dots(i)}</mask>
        {/each}
      </defs>
      <circle r="176" cy="10" fill="#dcebe7" />
      <g transform="scale(2)">
        {@html tired}
        <g mask="url(#m0)">{@html clean}</g>
        <g mask="url(#m1)">{@html MASK}</g>
        <g mask="url(#m2)">{@html glowing}</g>
      </g>
      {#if done}<g>{@html star(-140, -130, 1.2) + star(-160, -10, 0.8, C.white) + star(150, -100, 1, C.white) + star(145, 60, 1.1)}</g>{/if}
    </svg>
  </div>
  <div class="sheet">
    <h1>{done ? `${buddy.name} lśni!` : 'Zetrzyj zmęczenie'}</h1>
    <p aria-live="polite">{done ? 'Trzy kroki pielęgnacji zaliczone.' : STEPS[step].hint}</p>
    <ol>
      {#each STEPS as s, i (s.name)}
        <li class={{ now: i === step }}>
          <svg viewBox="0 0 60 56" width="48" height="45" aria-hidden="true">{@html s.icon}</svg>
          {s.name}{i < step ? ' ✓' : ''}
        </li>
      {/each}
    </ol>
    {#if done}
      <button class="btn" onclick={() => go('mapa')}>Dalej</button>
    {:else}
      <button class="link" onclick={advance}>Pomiń ten krok</button>
    {/if}
  </div>
</main>

<style>
  .stage svg { touch-action: none; user-select: none; }
  h1 { font-size: 30px; }
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  li { display: flex; flex-direction: column; align-items: center; gap: 2px; border: 3px solid var(--blush); background: var(--blush); border-radius: 18px; padding: 6px 2px; font-weight: 600; font-size: 14px; }
  li.now { border-color: var(--ink); }
</style>
