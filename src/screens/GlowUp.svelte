<script lang="ts">
  import { portrait, dullness, sheen, star, bottle, mask, jar, faceShape, COMPANIONS, C } from '../lib/art';
  import { lin, rad } from '../lib/paint';
  import { celebrate } from '../lib/celebrate';
  import { progress, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burst } from '../lib/sparks';
  import { track } from '../lib/stats';
  import Head from '../ui/Head.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
  const moods = { tired: portrait('tired', buddy.look), happy: portrait('happy', buddy.look), calm: portrait('calm', buddy.look), glow: portrait('glow', buddy.look) };
  const HOLES = '<g fill="#000"><ellipse cx="-24" cy="1" rx="21" ry="14"/><ellipse cx="24" cy="1" rx="21" ry="14"/><path d="M-23 41 C-10 34 10 34 23 41 C18 62 -18 62 -23 41 Z"/><path d="M-9 25 C-4 21 4 21 9 25 C6 31 -6 31 -9 25 Z"/></g>';
  const STEPS = [
    { name: 'Oczyszczanie', hint: 'Przesuwaj palcem po twarzy, aby ją oczyścić.', icon: bottle(30, 38, 0.72, C.teal), colors: ['#ffffff', '#dff2f2', '#a9d0c9'] },
    { name: 'Maska', hint: 'Teraz rozprowadź maskę na całej twarzy.', icon: mask(30, 28, 0.8), colors: ['#a9d0c9', '#e4f4f0', '#79b0a7'] },
    { name: 'Krem', hint: 'Zmyj maskę i wklep krem, aż twarz zacznie lśnić.', icon: jar(30, 30, 0.85), colors: ['#f3cf7d', '#ffffff', '#dcae52'] },
  ];

  // Points on the face; a step is done when enough of them were touched.
  const POINTS: [number, number][] = [];
  for (let y = -48; y <= 66; y += 11)
    for (let x = -50; x <= 50; x += 10) if ((x / (y > 20 ? 54 - (y - 20) * 0.75 : 54)) ** 2 + ((y - 6) / 68) ** 2 <= 1) POINTS.push([x, y]);
  const R = 19;

  let step = $state(0);
  let paths = $state(['', '', '']);
  let covered = $state(0);
  let finger = $state<{ x: number; y: number } | null>(null);
  let touched = new Set<number>();
  let last: [number, number] | null = null;
  let effectAt = 0, count = 0;
  let svg: SVGSVGElement;
  const done = $derived(step >= STEPS.length);
  const mood = $derived(done ? 'glow' : step > 0 ? 'calm' : covered > 0.45 ? 'happy' : 'tired');
  const base = moods.happy;

  function paint(e: PointerEvent) {
    if (!finger || done) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    const x = p.x / 2, y = p.y / 2;
    finger = { x: p.x, y: p.y };
    const [ax, ay] = last ?? [x, y];
    if (last && Math.hypot(x - ax, y - ay) < 2.5) return;
    paths[step] += last ? `L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}h.1`;
    last = [x, y];
    const before = touched.size;
    // Check along the whole stroke, so a quick swipe does not leave gaps.
    for (let k = 0; k <= 4; k++) {
      const sx = ax + ((x - ax) * k) / 4, sy = ay + ((y - ay) * k) / 4;
      POINTS.forEach(([px, py], i) => { if ((px - sx) ** 2 + (py - sy) ** 2 < R * R) touched.add(i); });
    }
    covered = touched.size / POINTS.length;
    if (e.timeStamp - effectAt > 85 && touched.size > before) {
      effectAt = e.timeStamp;
      play(step === 2 ? 'sparkle' : 'bubble', count++);
      burst(e.clientX, e.clientY, step === 2 ? 5 : 6, 0.45, STEPS[step].colors, step === 2 ? 'star' : 'dot');
    }
    if (covered >= 0.86) advance();
  }
  function down(e: PointerEvent) {
    if (done) return;
    svg.setPointerCapture(e.pointerId);
    last = null;
    finger = { x: 0, y: 0 };
    paint(e);
  }
  function lift() {
    finger = null;
    last = null;
  }
  function advance() {
    step++;
    touched = new Set();
    covered = 0;
    last = null;
    if (step >= STEPS.length) {
      finger = null;
      complete('gabinet');
      track('room-gabinet');
      celebrate();
    } else {
      play('match');
      const r = svg.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 22, 1.3);
    }
  }
  const stroke = (i: number, color: string) => `<path d="${paths[i]}" fill="none" stroke="${color}" stroke-width="${R * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = (color: string) => `<rect x="-100" y="-110" width="200" height="280" fill="${color}"/>`;
  const RING = 2 * Math.PI * 25;
</script>

<main class="screen fixed">
  <Head id="gabinet" title="Czas na blask" />
  <div class="stage">
    <svg bind:this={svg} viewBox="-190 -200 380 400" role="application" aria-label="Twarz: przesuwaj po niej palcem"
      onpointerdown={down} onpointermove={paint} onpointerup={lift} onpointercancel={lift}>
      <defs>
        {@html base.defs + moods.tired.defs + moods.calm.defs + moods.glow.defs}
        {@html lin('cream', ['#d9f0ea', '#a9d0c9', '#86bab0'], 0) + rad('aureole', ['#fffbe9', '#ffe7a6', '#ffe7a6'], [1, 0.7, 0])}
        <clipPath id="skin"><path d={faceShape(buddy.look)} /></clipPath>
        <mask id="dull" maskUnits="userSpaceOnUse" x="-100" y="-110" width="200" height="280">{@html step > 0 ? '' : fill('#fff') + stroke(0, '#000')}</mask>
        <mask id="paste" maskUnits="userSpaceOnUse" x="-100" y="-110" width="200" height="280">{@html (step > 1 ? fill('#fff') : stroke(1, '#fff')) + HOLES + stroke(2, '#000')}</mask>
        <mask id="lit" maskUnits="userSpaceOnUse" x="-100" y="-110" width="200" height="280">{@html done ? fill('#fff') : stroke(2, '#fff')}</mask>
      </defs>
      <circle class="a-glow" r={done ? 210 : 178} cy="0" fill={done ? 'url(#aureole)' : '#fff'} fill-opacity={done ? 1 : 0.42} />
      <g transform="scale(2)">
        {@html base.back + base.body + base.skin}
        <g mask="url(#dull)">{@html dullness(buddy.look)}</g>
        <g mask="url(#lit)">{@html sheen(buddy.look.style === 'curls' ? 0.6 : 0.95)}</g>
        {#if !done}
          <g clip-path="url(#skin)"><g mask="url(#paste)">
            <path d={faceShape(buddy.look)} fill="url(#cream)" /><path d="M-40 -34 C-20 -48 20 -48 40 -34 M-46 20 C-38 30 -32 40 -26 52 M46 20 C38 30 32 40 26 52 M-12 66 C-4 70 4 70 12 66" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" />
          </g></g>
        {/if}
        {#key mood}<g class="mood">{@html moods[mood].features}</g>{/key}
        {@html base.front}
      </g>
      {#if done}
        {@html star(-140, -120, 1.3) + star(-160, -10, 0.8, C.white) + star(150, -100, 1, C.white) + star(145, 60, 1.2) + star(-120, 90, 0.7) + star(96, -160, 0.7)}
      {:else if finger}
        <g class="tool" transform="translate({finger.x} {finger.y - 26})"><g transform="translate(-39 -36) scale(1.3)">{@html STEPS[step].icon}</g></g>
      {:else}
        <g class="guide"><circle r="24" fill="#fff" opacity=".55" /><circle r="13" fill="#fff" /></g>
      {/if}
    </svg>
  </div>
  <div class="sheet">
    <h1>{done ? `${buddy.name} lśni!` : 'Zetrzyj zmęczenie'}</h1>
    <p aria-live="polite">{done ? 'Trzy kroki pielęgnacji zaliczone.' : STEPS[step].hint}</p>
    <ol>
      {#each STEPS as s, i (s.name)}
        <li class={{ now: i === step, past: i < step }}>
          <svg viewBox="0 0 60 60" width="58" height="58" aria-hidden="true">
            <circle cx="30" cy="30" r="25" fill="#fff" stroke="#f0d9cf" stroke-width="4" />
            <circle class="ring" cx="30" cy="30" r="25" fill="none" stroke="#dcae52" stroke-width="4" stroke-linecap="round" transform="rotate(-90 30 30)"
              stroke-dasharray={RING} stroke-dashoffset={RING * (1 - (i < step ? 1 : i === step ? Math.min(1, covered / 0.86) : 0))} opacity={i > step || (i === step && !covered) ? 0 : 1} />
            <g transform="translate(9 9.5) scale(.7)">{@html s.icon}</g>
          </svg>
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
  .stage svg { overflow: visible; touch-action: none; user-select: none; -webkit-user-select: none; }
  h1 { font-size: 30px; }
  .sheet { padding-top: 18px; gap: 10px; }
  .mood { animation: mood 0.35s; }
  .tool { pointer-events: none; }
  .guide { pointer-events: none; animation: guide 2.6s ease-in-out infinite; }
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  li { display: flex; flex-direction: column; align-items: center; gap: 3px; font-weight: 600; font-size: 14px; opacity: 0.6; transition: opacity 0.4s; }
  li svg { transition: transform 0.4s cubic-bezier(0.3, 1.8, 0.5, 1); }
  li.now, li.past { opacity: 1; }
  li.now svg { transform: scale(1.12); }
  .ring { transition: stroke-dashoffset 0.25s; }
  @keyframes mood { from { opacity: 0.2; } }
  @keyframes guide { 0%, 100% { transform: translate(-62px, 40px); opacity: 0; } 20% { opacity: 0.9; } 50% { transform: translate(62px, 34px); } 80% { transform: translate(-50px, 84px); opacity: 0.9; } }
</style>
