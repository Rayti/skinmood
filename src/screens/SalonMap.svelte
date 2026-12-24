<script lang="ts">
  import { onMount } from 'svelte';
  import { at, face, building, COMPANIONS, C } from '../lib/art';
  import { lin } from '../lib/paint';
  import { progress, glow, nextRoom, ROOMS } from '../lib/progress.svelte';
  import { aimCamera, go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { calmMotion } from '../lib/sparks';
  import Meter from '../ui/Meter.svelte';
  import SoundButton from '../ui/SoundButton.svelte';

  const buddy = $derived(COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0]);
  const next = $derived(nextRoom());
  // Corner of each room on the doll house, in journey order.
  const CELLS = [[4, 300], [175, 300], [175, 152], [4, 152], [4, 4], [175, 4]];
  const TOP = 58, HEIGHT = 510, WIDTH = 366;

  // The companion walks from the last finished room to the next one, and its light comes on.
  const goal = ROOMS.findIndex((r) => r.id === next?.id);
  const target = goal < 0 ? ROOMS.length - 1 : goal;
  let here = $state(calmMotion() ? target : Math.max(0, target - 1));
  const arrived = $derived(here === target);
  const spot = (i: number) => `translate(${CELLS[i][0] + (CELLS[i][0] > 100 ? 78 : 92)}px, ${CELLS[i][1] + 81}px)`;

  let house: HTMLElement;
  let rx = $state(0), ry = $state(0);
  const tilt = (e: PointerEvent) => { ry = (e.clientX / innerWidth - 0.5) * 9; rx = (0.5 - e.clientY / innerHeight) * 6; };

  onMount(() => {
    const timer = setTimeout(() => { if (!arrived) play('sparkle', 2); here = target; }, 850);
    return () => clearTimeout(timer);
  });
  function enter(i: number) {
    const r = house.children[i + 1].getBoundingClientRect();
    aimCamera(r.left + r.width / 2, r.top + r.height / 2);
  }
</script>

<svelte:window onpointermove={tilt} />

<main class="screen">
  <div class="pad">
    <div class="title"><h1>Twoja podróż</h1><SoundButton /></div>
    <Meter value={glow()} />
    <p>{next ? `Pokoje za Tobą: ${progress.done.length} z 6. ${buddy.name} czeka.` : `Wszystkie pokoje za Tobą. ${buddy.name} promienieje!`}</p>
  </div>
  <div class="scene">
    <div class="house" bind:this={house} style:transform="rotateX({rx}deg) rotateY({ry}deg)">
      <svg viewBox="-8 {-TOP} {WIDTH} {HEIGHT}" aria-hidden="true">
        <defs>{@html lin('wall', ['#fffaf5', '#ecd3c6'], 0) + lin('roof', ['#eba899', '#c46f60'], 0) + lin('sign', ['#f7e2ac', '#d1a146'], 0)}</defs>
        <path d="M-8 -4 L22 -48 H328 L358 -4 Z" fill="url(#roof)" />
        <path d="M2 -18 H348 M12 -33 H338" stroke="#fff" stroke-width="1.4" opacity=".35" />
        <rect x="100" y="-56" width="150" height="38" rx="19" fill="#fffaf5" stroke="url(#sign)" stroke-width="2.4" />
        <text x="175" y="-29.5" text-anchor="middle" font-family="Cormorant Garamond, serif" font-weight="700" font-size="25" letter-spacing="1.5" fill={C.ink}>Skin Mood</text>
        <rect x="-8" y="-5" width="366" height="457" rx="6" fill="url(#wall)" />
        {@html building()}
        <path d="M175 4 V144 M175 152 V292 M175 300 V440" stroke="#fffaf5" stroke-width="6" />
        {#each CELLS as [x, y], i (i)}
          <g class={['night', { day: progress.done.includes(ROOMS[i].id) || (i === target && arrived) }]}>
            <rect {x} {y} width="171" height="140" fill="#2d2350" opacity=".56" />
            <g transform="translate({x + 85} {y + 74})" fill="#fff" opacity=".9"><rect x="-13" y="-4" width="26" height="20" rx="5" /><path d="M-7 -4 V-10 A7 7 0 0 1 7 -10 V-4" fill="none" stroke="#fff" stroke-width="3.6" /></g>
          </g>
        {/each}
        <g class="walker" style:transform={spot(here)}>
          <g class={{ hop: !arrived }}><g class="a-float">{@html at(0, 0, 0.38, face(next ? 'happy' : 'glow', buddy.look))}</g></g>
        </g>
      </svg>
      {#each ROOMS as r, i (r.id)}
        {const done = $derived(progress.done.includes(r.id))}
        {const current = $derived(next?.id === r.id)}
        <a class={['spot', { done, current }]} style:left="{((CELLS[i][0] + 8) / WIDTH) * 100}%" style:top="{((CELLS[i][1] + TOP) / HEIGHT) * 100}%"
          href={done || current ? `#/${r.route}` : undefined} aria-disabled={!done && !current} onclick={() => enter(i)}>
          <span>{i + 1} {r.name}{done ? ' ✓' : ''}</span>
        </a>
      {/each}
    </div>
  </div>
  <div class="foot grow">
    {#if next}
      <button class="btn" onclick={() => { enter(target); go(next.route); }}>{next.enter}</button>
    {:else}
      <button class="btn" onclick={() => go('final')}>Zobacz pełny blask</button>
    {/if}
    <p class="center note">Zapisane w tym telefonie. <a href="#/">Wróć na start</a></p>
  </div>
</main>

<style>
  .title { display: flex; justify-content: space-between; align-items: center; }
  .pad { padding-bottom: 8px; gap: 10px; }
  .scene { perspective: 900px; margin: 0 auto; width: min(100% - 32px, 86vh - 260px); }
  .house { position: relative; transform-style: preserve-3d; transition: transform 0.5s ease-out; filter: drop-shadow(0 18px 22px rgb(94 45 40 / 0.28)); }
  .house svg { display: block; width: 100%; }
  .night { transition: opacity 1.1s; }
  .night.day { opacity: 0; }
  .walker { transition: transform 1.2s cubic-bezier(0.45, 0, 0.3, 1); }
  .hop { animation: hop 0.4s ease-in-out infinite alternate; }
  .spot { position: absolute; width: 46.7%; height: 27.4%; border-radius: 6px; text-decoration: none; }
  .spot span { position: absolute; left: 6px; top: 6px; padding: 5px 9px; border-radius: 13px; background: rgb(255 255 255 / 0.88); color: var(--ink); font-weight: 600; font-size: clamp(11px, 3.3vw, 13px); white-space: nowrap; box-shadow: 0 2px 6px rgb(45 35 80 / 0.2); }
  .spot.done span { background: #fbe6b2; }
  .spot.current { box-shadow: 0 0 0 3px var(--gold), 0 0 26px 4px rgb(255 214 120 / 0.8); animation: call 2.2s ease-in-out infinite; }
  .spot.current span { background: var(--ink); color: #fff; }
  .foot { padding-top: 16px; padding-bottom: calc(12px + env(safe-area-inset-bottom)); gap: 6px; }
  .note { font-size: 14px; }
  .note a { display: inline-block; padding: 8px 2px; font-weight: 600; }
  @keyframes hop { to { transform: translateY(-9px); } }
  @keyframes call { 50% { box-shadow: 0 0 0 3px var(--gold), 0 0 12px 1px rgb(255 214 120 / 0.5); } }
</style>
