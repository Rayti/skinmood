<script lang="ts">
  import { ITEMS, star, C } from '../lib/art';
  import { complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import pairs from '../content/memory.json';
  import Head from '../ui/Head.svelte';

  const deck = pairs
    .flatMap((_, pair) => [pair, pair])
    .map((pair) => [Math.random(), pair])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);

  let open = $state<number[]>([]);
  let found = $state<number[]>([]);
  let last = $state<number | null>(null);
  let timer: ReturnType<typeof setTimeout>;
  const done = $derived(found.length === pairs.length);

  function flip(i: number) {
    if (found.includes(deck[i]) || open.includes(i)) return;
    if (open.length === 2) {
      clearTimeout(timer);
      open = [];
    }
    open.push(i);
    if (open.length < 2) return;
    if (deck[open[0]] === deck[open[1]]) {
      found.push(deck[i]);
      last = deck[i];
      open = [];
      if (found.length === pairs.length) {
        complete('polka');
        track('room-polka');
      }
    } else {
      timer = setTimeout(() => (open = []), 900);
    }
  }
</script>

<main class="screen" style:background="#f0dbb0">
  <Head id="polka" title="Znajdź pary" />
  <div class="grid">
    {#each deck as pair, i (i)}
      {const up = $derived(open.includes(i) || found.includes(pair))}
      <button class={{ up }} onclick={() => flip(i)} aria-label={up ? pairs[pair].title : `Zakryta karta ${i + 1}`}>
        <svg viewBox="0 0 70 70" aria-hidden="true">{@html up ? ITEMS[pairs[pair].art] : star(35, 35, 1.1, C.aqua)}</svg>
      </button>
    {/each}
  </div>
  <div class="sheet grow" aria-live="polite">
    {#if last === null}
      <h2>Znajdź sześć par</h2>
      <p>Każda para odkrywa ciekawostkę z gabinetu.</p>
    {:else}
      <h2>Para! {pairs[last].title}</h2>
      <p>{pairs[last].fact}</p>
      {#if done}
        <button class="btn" onclick={() => go('mapa')}>Dalej</button>
      {/if}
      <a class="more" href="#/zabiegi/{pairs[last].treatment}">Dowiedz się więcej</a>
    {/if}
  </div>
</main>

<style>
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 14px; padding: 0 24px 16px; }
  button:not(.btn) { height: min(112px, 11vh); min-height: 60px; border: 0; border-radius: 18px; background: var(--teal); padding: 6px; }
  button.up { background: #fff; }
  .grid svg { width: 100%; height: 100%; }
  .grow { min-height: 170px; }
  .more { font-weight: 600; align-self: center; padding: 6px; }
</style>
