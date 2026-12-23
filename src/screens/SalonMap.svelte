<script lang="ts">
  import { at, face, building, COMPANIONS, C } from '../lib/art';
  import { progress, glow, nextRoom, ROOMS } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import Meter from '../ui/Meter.svelte';

  const buddy = $derived(COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0]);
  const next = $derived(nextRoom());
  // Label position of each room on the doll house, in journey order: left, top.
  const SPOTS = [[1, 66], [50, 66], [50, 34], [1, 34], [1, 2], [50, 2]];
</script>

<main class="screen" style:background="#d9e8ee">
  <div class="pad">
    <h1>Twoja podróż</h1>
    <Meter value={glow()} />
    <p>{next ? `Pokoje za Tobą: ${progress.done.length} z 6. ${buddy.name} czeka.` : `Wszystkie pokoje za Tobą. ${buddy.name} promienieje!`}</p>
  </div>
  <div class="house">
    <svg viewBox="-6 -4 362 456" aria-hidden="true">
      <rect x="-6" y="-4" width="362" height="456" rx="8" fill={C.ink} />
      <g transform="translate(0 2)">{@html building()}</g>
      {@html at(290, 236, 0.42, face(next ? 'happy' : 'glow', buddy.look))}
    </svg>
    {#each ROOMS as r, i (r.id)}
      {const done = $derived(progress.done.includes(r.id))}
      {const current = $derived(next?.id === r.id)}
      <a class={['spot', { done, current }]} style:left="{SPOTS[i][0]}%" style:top="{SPOTS[i][1]}%"
        href={done || current ? `#/${r.route}` : undefined} aria-disabled={!done && !current}>
        {i + 1} {r.name}{done ? ' ✓' : ''}
      </a>
    {/each}
  </div>
  <div class="foot grow">
    {#if next}
      <button class="btn white" onclick={() => go(next.route)}>{next.enter}</button>
    {:else}
      <button class="btn white" onclick={() => go('final')}>Zobacz pełny blask</button>
    {/if}
    <a class="home" href="#/">Wróć na start</a>
    <p class="center note">Zapisane w tym telefonie. Dokończysz przy następnej wizycie.</p>
  </div>
</main>

<style>
  .house { position: relative; margin: 0 20px; }
  .house svg { display: block; width: 100%; }
  .spot { position: absolute; margin: 6px; padding: 5px 9px; border-radius: 13px; background: #fff; font-weight: 600; font-size: 13px; text-decoration: none; }
  .spot.done { background: var(--sun); }
  .spot.current { background: var(--ink); color: #fff; }
  .foot { background: #5c8370; margin-top: auto; }
  .home { align-self: center; color: #fff; font-weight: 600; padding: 4px 8px; }
  .note { color: #fff; font-size: 14px; }
</style>
