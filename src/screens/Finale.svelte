<script lang="ts">
  import { onMount } from 'svelte';
  import { celebrate } from '../lib/celebrate';
  import { rad } from '../lib/paint';
  import SoundButton from '../ui/SoundButton.svelte';
  import { at, face, star, jar, drop, COMPANIONS, C } from '../lib/art';
  import { progress, save, glow, nextRoom } from '../lib/progress.svelte';
  import { track } from '../lib/stats';
  import { MOODS } from '../lib/moods';
  import Meter from '../ui/Meter.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
  const rays = Array.from({ length: 14 }, (_, i) => `<path d="M0 0 L-38 -420 L38 -420 Z" transform="rotate(${(i * 360) / 14})" fill="url(#ray)"/>`).join('');
  const portrait = at(195, 326, 1.18, face('glow', buddy.look));
  const float = (x: number, y: number, delay: number, art: string) => at(x, y, 1, `<g class="a-float" style="animation-delay:${-delay}s">${art}</g>`);
  const better = $derived(progress.moodAfter === 'calm' || progress.moodAfter === 'joy');

  onMount(() => {
    const timer = setTimeout(() => celebrate(true), 450);
    return () => clearTimeout(timer);
  });

  function mood(id: string) {
    progress.moodAfter = id;
    save();
    track(`mood-${progress.moodBefore}-to-${id}`);
  }
</script>

<main class="screen">
  <div class="pad top"><div class="bubble"><Meter value={glow()} /></div><SoundButton /></div>
  <div class="stage">
    <svg viewBox="20 130 350 400" aria-hidden="true">
      <defs>{@html rad('ray', ['#fffbe8', '#fffbe8'], [0.85, 0]).replace('<radialGradient', '<radialGradient gradientUnits="userSpaceOnUse"').replace('cx="50%" cy="50%" r="50%"', 'cx="0" cy="0" r="330"') + rad('disc', ['#ffffff', '#fff3d2'])}<clipPath id="medal"><path d="M35 330 A160 160 0 0 0 355 330 V80 H35 Z" /></clipPath></defs>
      <g transform="translate(195 330)"><g class="turn">{@html rays}</g></g>
      <circle cx="195" cy="330" r="160" fill="#dcae52" /><circle cx="195" cy="330" r="156" fill="url(#disc)" />
      <g clip-path="url(#medal)">{@html portrait}</g>
      {@html float(52, 470, 0, jar(0, 0, 0.8)) + float(342, 480, 1.7, drop(0, 0, 0.9)) + star(50, 190, 1.3, C.coral) + star(344, 206, 1.5, C.white) + star(334, 410, 1, C.coral) + star(40, 420, 1, C.white)}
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
  .top { flex-direction: row; align-items: center; }
  .bubble { flex: 1; }
  .stage svg { overflow: visible; animation: pop 0.8s; }
  .turn { animation: spin 50s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .opt { text-align: center; }
</style>
