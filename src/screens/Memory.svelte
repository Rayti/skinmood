<script lang="ts">
  import { ITEMS, STAR } from '../lib/art';
  import { celebrate } from '../lib/celebrate';
  import { complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burstFrom } from '../lib/sparks';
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
  let wrong = $state(false);
  let tries = $state(0);
  let last = $state<number | null>(null);
  let grid: HTMLElement;
  let timer: ReturnType<typeof setTimeout>;
  const done = $derived(found.length === pairs.length);
  const stars = $derived(tries <= 10 ? 3 : tries <= 15 ? 2 : 1);

  function flip(i: number) {
    if (found.includes(deck[i]) || open.includes(i)) return;
    if (open.length === 2) {
      clearTimeout(timer);
      open = [];
      wrong = false;
    }
    open.push(i);
    play('flip');
    if (open.length < 2) return;
    tries++;
    const [a, b] = open;
    if (deck[a] === deck[b]) {
      found.push(deck[i]);
      last = deck[i];
      open = [];
      setTimeout(() => {
        play('match');
        burstFrom(grid?.children[a], 14);
        burstFrom(grid?.children[b], 14);
      }, 320);
      if (found.length === pairs.length) {
        complete('polka');
        track('room-polka');
        setTimeout(celebrate, 900);
      }
    } else {
      setTimeout(() => { if (open.length === 2) { wrong = true; play('miss'); } }, 380);
      timer = setTimeout(() => { open = []; wrong = false; }, 1150);
    }
  }
</script>

<main class="screen">
  <Head id="polka" title="Znajdź pary" />
  <div class="grid" bind:this={grid} data-quiet>
    {#each deck as pair, i (i)}
      {const match = $derived(found.includes(pair))}
      {const up = $derived(open.includes(i) || match)}
      <button class={{ up, match, wrong: wrong && open.includes(i) }} style:--i={i} onclick={() => flip(i)} aria-label={up ? pairs[pair].title : `Zakryta karta ${i + 1}`}>
        <span class="card">
          <span class="side back">
            <svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="24" fill="none" stroke="#dcae52" stroke-width="1" /><circle cx="35" cy="35" r="27.5" fill="none" stroke="#dcae52" stroke-width=".5" stroke-dasharray="1.5 3" /><path d={STAR} transform="translate(35 35) scale(.8)" fill="#f3cf7d" /></svg>
          </span>
          <span class="side front"><svg viewBox="0 0 70 70" aria-hidden="true">{@html up ? ITEMS[pairs[pair].art] : ''}</svg></span>
        </span>
      </button>
    {/each}
  </div>
  <div class="sheet grow" aria-live="polite">
    {#if last === null}
      <h2>Znajdź sześć par</h2>
      <p>Każda para odkrywa ciekawostkę z gabinetu.</p>
    {:else}
      {#key last}
        <div class="fact">
          <svg viewBox="0 0 70 70" width="62" height="62" aria-hidden="true">{@html ITEMS[pairs[last].art]}</svg>
          <div><h2>Para! {pairs[last].title}</h2><p>{pairs[last].fact}</p></div>
        </div>
      {/key}
      {#if done}
        <p class="center result"><strong>{'★'.repeat(stars)}<i>{'★'.repeat(3 - stars)}</i></strong> Liczba prób: {tries}</p>
        <button class="btn" onclick={() => go('mapa')}>Dalej</button>
      {/if}
      <a class="more" href="#/zabiegi/{pairs[last].treatment}">Dowiedz się więcej</a>
    {/if}
  </div>
</main>

<style>
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 14px; padding: 0 24px 16px; }
  .grid button { height: min(112px, 11.5vh); min-height: 62px; border: 0; padding: 0; background: none; perspective: 500px; animation: deal 0.5s calc(var(--i) * 45ms + 0.25s) cubic-bezier(0.2, 1.2, 0.4, 1) backwards; }
  .card { position: relative; display: block; height: 100%; transform-style: preserve-3d; transition: transform 0.45s cubic-bezier(0.4, 0.1, 0.2, 1.25); }
  .up .card { transform: rotateY(180deg); }
  .side { position: absolute; inset: 0; border-radius: 18px; padding: 5px; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: var(--lift); }
  .back { background: linear-gradient(150deg, #578e87, #2c5450); border: 2px solid #f3dca4; }
  .front { background: linear-gradient(#fff, #fff4ea); transform: rotateY(180deg); }
  .side svg { width: 100%; height: 100%; }
  .match .front { box-shadow: 0 0 0 3px var(--gold), 0 6px 20px rgb(220 174 82 / 0.5); }
  .match { animation: joy 0.55s 0.3s; }
  .wrong { animation: no 0.4s; }
  .grow { min-height: 172px; }
  .fact { display: flex; gap: 14px; align-items: center; animation: pop 0.4s 0.3s backwards; }
  .fact svg { flex: none; }
  .fact div { display: flex; flex-direction: column; gap: 6px; }
  .result strong { color: #b98022; font-size: 22px; letter-spacing: 3px; }
  .result i { color: #ead9d0; }
  .more { font-weight: 600; align-self: center; padding: 6px; }
  @keyframes deal { from { opacity: 0; transform: translateY(-60px) rotate(-14deg) scale(0.7); } }
  @keyframes joy { 40% { transform: scale(1.12) rotate(3deg); } 70% { transform: scale(0.97) rotate(-2deg); } }
  @keyframes no { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
</style>
