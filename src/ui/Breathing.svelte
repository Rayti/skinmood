<script lang="ts">
  import { onMount } from 'svelte';
  import { at, face, star, C, type Look } from '../lib/art';
  import { rad } from '../lib/paint';
  import { play } from '../lib/sound.svelte';
  import { calmMotion } from '../lib/sparks';
  let { look, rounds = 4 }: { look: Look; rounds?: number } = $props();

  const IN = 4000, OUT = 6000;
  let elapsed = $state(0);
  const round = $derived(Math.floor(elapsed / (IN + OUT)));
  const t = $derived(elapsed % (IN + OUT));
  const finished = $derived(round >= rounds);
  const inhale = $derived(t < IN);
  const angle = $derived(finished ? 0 : inhale ? (t / IN) * 180 : 180 + ((t - IN) / OUT) * 180);
  // 0 when empty, 1 when the lungs are full; eased so the turn between breaths is soft.
  const ease = (v: number) => (1 - Math.cos(Math.PI * v)) / 2;
  const air = $derived(finished ? 0.5 : ease(inhale ? t / IN : 1 - (t - IN) / OUT));
  const left = $derived(rounds - round);
  const leftText = $derived(left === 1 ? 'Ostatni spokojny oddech.' : `Spokojne oddechy przed Tobą: ${left}.`);
  const portrait = $derived(at(195, 376, 0.76, face('calm', look)));

  $effect(() => { if (!finished) play(inhale ? 'inhale' : 'exhale'); });

  onMount(() => {
    const start = performance.now();
    if (calmMotion()) {
      const timer = setInterval(() => (elapsed = performance.now() - start), 1000);
      return () => clearInterval(timer);
    }
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      elapsed = Math.max(0, now - start);
    });
    return () => cancelAnimationFrame(raf);
  });
</script>

<div class="stage">
  <svg viewBox="0 180 390 400" aria-hidden="true">
    <defs>
      {@html rad('petal', ['#ffffff', '#fbdfe0', '#e9a0ab'], [0.95, 0.75, 0.35], '50% 85% 90%') + rad('aura', ['#fffaf0', '#fffaf0'], [0.9, 0])}
      <clipPath id="ring"><circle cx="195" cy="380" r="92" /></clipPath>
    </defs>
    <circle cx="195" cy="380" r={150 + air * 50} fill="url(#aura)" />
    {#each [0, 1] as ring (ring)}
      <g transform="rotate({(ring ? -1 : 1) * air * 26 + ring * 22.5} 195 380)">
        {#each { length: 8 } as _, i (i)}
          <path d="M195 372 C{160 - air * 8} {318 - air * 6} {170 - air * 6} {268 - air * 34 + ring * 18} 195 {246 - air * 46 + ring * 22} C{220 + air * 6} {268 - air * 34 + ring * 18} {230 + air * 8} {318 - air * 6} 195 372 Z"
            transform="rotate({i * 45} 195 380)" fill="url(#petal)" stroke="#fff" stroke-width="1.2" stroke-opacity=".7" />
        {/each}
      </g>
    {/each}
    <circle cx="195" cy="380" r="96" fill={C.gold} opacity=".7" /><circle cx="195" cy="380" r="92" fill="#fff6f0" />
    <g clip-path="url(#ring)">{@html portrait}</g>
    {@html star(42, 214, 0.9, C.white) + star(352, 548, 1, C.white) + star(350, 226, 0.6) + star(36, 540, 0.6)}
    <circle cx="195" cy="380" r="190" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="1 9" stroke-linecap="round" />
    <g transform="rotate({angle} 195 380)"><circle cx="195" cy="190" r="15" fill="#fff" opacity=".6" /><circle cx="195" cy="190" r="8.5" fill={C.gold} /></g>
  </svg>
</div>
<div class="pad center" aria-live="polite">
  <h1 style:transform="scale({0.94 + air * 0.16})">{finished ? 'Pięknie' : inhale ? 'Wdech' : 'Wydech'}</h1>
  <p>{finished ? 'Zostań w tym spokoju tak długo, jak chcesz.' : `Podążaj wzrokiem za kropką. ${leftText}`}</p>
</div>
