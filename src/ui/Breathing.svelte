<script lang="ts">
  import { onMount } from 'svelte';
  import { at, face, star, C, type Look } from '../lib/art';
  let { look, rounds = 4 }: { look: Look; rounds?: number } = $props();

  const IN = 4000, OUT = 6000;
  let elapsed = $state(0);
  const round = $derived(Math.floor(elapsed / (IN + OUT)));
  const t = $derived(elapsed % (IN + OUT));
  const finished = $derived(round >= rounds);
  const inhale = $derived(t < IN);
  const angle = $derived(finished ? 0 : inhale ? (t / IN) * 180 : 180 + ((t - IN) / OUT) * 180);
  const size = $derived(finished ? 1 : 0.9 + 0.18 * (inhale ? t / IN : 1 - (t - IN) / OUT));
  const left = $derived(rounds - round);
  const leftText = $derived(left === 1 ? 'Ostatni spokojny oddech.' : `Spokojne oddechy przed Tobą: ${left}.`);

  onMount(() => {
    const start = performance.now();
    const timer = setInterval(() => (elapsed = performance.now() - start), 50);
    return () => clearInterval(timer);
  });
</script>

<div class="stage">
  <svg viewBox="0 180 390 400" aria-hidden="true">
    <circle cx="195" cy="380" r="182" fill="#f4d3d7" />
    <circle cx="195" cy="380" r={146 * size} fill="#f9e4e6" />
    <circle cx="195" cy="380" r="110" fill="#fff" />
    <defs><clipPath id="ring"><circle cx="195" cy="380" r="110" /></clipPath></defs>
    <g clip-path="url(#ring)">{@html at(195, 388, 0.95, face('glow', look))}</g>
    {@html star(48, 210, 0.9, C.white) + star(346, 540, 1, C.white)}
    <g transform="rotate({angle} 195 380)"><circle cx="195" cy="198" r="12" fill={C.ink} /></g>
  </svg>
</div>
<div class="pad center" aria-live="polite">
  <h1>{finished ? 'Pięknie' : inhale ? 'Wdech' : 'Wydech'}</h1>
  <p>{finished ? 'Zostań w tym spokoju tak długo, jak chcesz.' : `Podążaj wzrokiem za kropką. ${leftText}`}</p>
</div>
