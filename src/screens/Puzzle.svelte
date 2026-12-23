<script lang="ts">
  import { building } from '../lib/art';
  import { celebrate } from '../lib/celebrate';
  import { complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { track } from '../lib/stats';
  import { EMPTY, neighbours, shuffled, slide, solved } from '../lib/puzzle';
  import Head from '../ui/Head.svelte';

  const art = building();
  let board = $state(shuffled());
  let skipped = $state(false);
  let moves = $state(0);
  let stuck = $state(-1);
  const done = $derived(skipped || solved(board));
  const movable = $derived(neighbours(board.indexOf(EMPTY)));

  function move(cell: number) {
    const next = slide(board, cell);
    if (next === board) {
      stuck = board[cell];
      play('ouch');
      return;
    }
    stuck = -1;
    board = next;
    moves++;
    play('slide');
    if (solved(next)) celebrate();
  }
  function solve() {
    board = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    skipped = true;
    play('match');
  }
  function finish() {
    complete('relaks');
    track('room-relaks');
    track('journey-finished');
    go('final');
  }
</script>

<main class="screen">
  <Head id="relaks" title="Układanka" />
  <div class={['board', { done }]} data-quiet>
    {#each { length: 9 } as _, tile (tile)}
      {const cell = $derived(board.indexOf(tile))}
      {#if tile !== EMPTY || done}
        <button class={{ ready: movable.includes(cell), home: cell === tile, stuck: stuck === tile }} style:transform="translate({(cell % 3) * 100}%, {Math.floor(cell / 3) * 100}%)"
          aria-label="Kafelek {tile + 1}, rząd {Math.floor(cell / 3) + 1}, kolumna {(cell % 3) + 1}" onanimationend={() => (stuck = -1)}
          disabled={done} onclick={() => move(cell)}>
          <svg class={{ still: !done }} viewBox="{4 + (tile % 3) * 114} {4 + Math.floor(tile / 3) * 145.4} 114 145.4" preserveAspectRatio="none" aria-hidden="true">{@html art}</svg>
        </button>
      {/if}
    {/each}
  </div>
  <div class="sheet grow">
    <h1>{done ? 'Nasz salon w komplecie!' : 'Ułóż nasz salon'}</h1>
    {#if done}
      <p>{skipped ? 'Ostatni pokój za Tobą.' : `Liczba ruchów: ${moves}. Ostatni pokój za Tobą.`}</p>
      <button class="btn" onclick={finish}>Zakończ podróż</button>
    {:else}
      <div class="goal">
        <svg class="still" viewBox="0 0 350 444" width="84" role="img" aria-label="Gotowy obrazek">{@html art}</svg>
        <div><p>Dotknij kafelka obok pustego pola, aby go przesunąć. Złota ramka znaczy, że jest na miejscu.</p><p><strong>Ruchy: {moves}</strong></p></div>
      </div>
      <button class="link" onclick={solve}>Ułóż za mnie</button>
    {/if}
  </div>
</main>

<style>
  .board { position: relative; width: calc(100% - 40px); max-width: 36vh; aspect-ratio: 350 / 444; margin: 0 auto 16px; background: linear-gradient(160deg, #5a4650, #2c2228); border-radius: 20px; box-shadow: 0 0 0 7px #fffaf5, 0 0 0 9px var(--gold), 0 18px 40px rgb(94 45 40 / 0.35); overflow: hidden; }
  .board button { position: absolute; left: 0; top: 0; width: 33.333%; height: 33.333%; padding: 2.5px; border: 0; background: none; transition: transform 0.22s cubic-bezier(0.3, 1.3, 0.5, 1), padding 0.6s; }
  .board button svg { display: block; width: 100%; height: 100%; border-radius: 11px; box-shadow: 0 3px 8px rgb(0 0 0 / 0.35); transition: border-radius 0.6s; }
  .board .home svg { outline: 2px solid var(--gold); outline-offset: -2px; }
  .board .ready svg { animation: ready 2.4s ease-in-out infinite; }
  .board .stuck svg { animation: no 0.3s; }
  .done button { padding: 0; }
  .done button svg { border-radius: 0; box-shadow: none; outline: 0 !important; animation: none !important; }
  .done::after { content: ''; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 38%, rgb(255 240 200 / 0.85) 50%, transparent 62%); animation: sweep 1.5s 0.4s both; }
  .goal { display: flex; gap: 16px; align-items: center; }
  .goal svg { flex: none; border-radius: 8px; box-shadow: var(--lift); }
  .goal div { display: flex; flex-direction: column; gap: 8px; font-size: 15px; }
  @keyframes ready { 50% { transform: scale(0.965); } }
  @keyframes no { 25%, 75% { transform: translateX(-4px); } 50% { transform: translateX(4px); } }
  @keyframes sweep { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
</style>
