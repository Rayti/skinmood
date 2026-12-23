<script lang="ts">
  import { at, face, star, COMPANIONS, C } from '../lib/art';
  import { progress, save, glow, nextRoom } from '../lib/progress.svelte';
  import { track } from '../lib/stats';
  import { MOODS } from '../lib/moods';
  import Meter from '../ui/Meter.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
  const rays = [[-60, -20, 40, -60], [150, -80, 240, -80], [350, -60, 450, -20], [480, 230, 480, 330], [480, 480, 480, 600], [-90, 230, -90, 330], [-90, 480, -90, 600]]
    .map(([x, y, x2, y2]) => `<path d="M195 330 L${x} ${y} L${x2} ${y2} Z" fill="#f9e2ac"/>`).join('');
  const better = $derived(progress.moodAfter === 'calm' || progress.moodAfter === 'joy');

  function mood(id: string) {
    progress.moodAfter = id;
    save();
    track(`mood-${progress.moodBefore}-to-${id}`);
  }
</script>

<main class="screen" style:background={C.sun}>
  <div class="pad"><div class="bubble"><Meter value={glow()} /></div></div>
  <div class="stage">
    <svg viewBox="20 130 350 400" aria-hidden="true">
      {@html rays}<circle cx="195" cy="330" r="150" fill="#fff" />
      {@html at(195, 326, 1.45, face('glow', buddy.look)) + star(50, 190, 1.3, C.coral) + star(344, 206, 1.5, C.white) + star(334, 410, 1, C.coral) + star(40, 420, 1, C.white)}
    </svg>
  </div>
  <div class="sheet">
    {#if !progress.moodAfter && !nextRoom()}
      <h1>A jak czujesz się teraz?</h1>
      <div class="row">
        {#each MOODS as m (m.id)}<button class="opt" onclick={() => mood(m.id)}>{m.text}</button>{/each}
      </div>
    {:else}
      <h1>{buddy.name} promienieje. Teraz pora na Twoją skórę.</h1>
      <p>{better ? 'Miło widzieć Twój lepszy nastrój! ' : ''}Cztery krótkie pytania, a potem propozycja zabiegu i najlepszy termin.</p>
      <a class="btn" href="#/test">Sprawdź moją skórę</a>
      <a class="btn soft" href="#/zabiegi">Zobacz zabiegi</a>
    {/if}
  </div>
</main>

<style>
  h1 { font-size: 32px; }
  .opt { text-align: center; }
</style>
