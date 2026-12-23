<script lang="ts">
  import { building, C } from '../lib/art';
  import { complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import { EMPTY, shuffled, slide, solved } from '../lib/puzzle';
  import Head from '../ui/Head.svelte';

  const art = building();
  let board = $state(shuffled());
  let skipped = $state(false);
  const done = $derived(skipped || solved(board));

  function finish() {
    complete('relaks');
    track('room-relaks');
    track('journey-finished');
    go('final');
  }
</script>

<main class="screen" style:background="#efc3c8">
  <Head id="relaks" title="Układanka" />
  <div class="board">
    {#each board as tile, cell (tile)}
      {#if tile !== EMPTY || done}
        <button style:left="{(cell % 3) * 33.333}%" style:top="{Math.floor(cell / 3) * 33.333}%"
          aria-label="Kafelek {tile + 1}, rząd {Math.floor(cell / 3) + 1}, kolumna {(cell % 3) + 1}"
          disabled={done} onclick={() => (board = slide(board, cell))}>
          <svg viewBox="{4 + (tile % 3) * 114} {4 + Math.floor(tile / 3) * 145} 114 145" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{@html art}</svg>
        </button>
      {/if}
    {/each}
  </div>
  <div class="sheet grow" style:--c={C.ink}>
    <h1>{done ? 'Nasz salon w komplecie!' : 'Ułóż nasz salon'}</h1>
    <p>{done ? 'Ostatni pokój za Tobą.' : 'Dotknij kafelka obok pustego pola, aby go przesunąć.'}</p>
    {#if done}
      <button class="btn" onclick={finish}>Zakończ podróż</button>
    {:else}
      <button class="link" onclick={() => (skipped = true)}>Ułóż za mnie</button>
    {/if}
  </div>
</main>

<style>
  .board { position: relative; width: calc(100% - 32px); max-width: 52vh; aspect-ratio: 1; margin: 0 auto 16px; background: var(--ink); border-radius: 22px; border: 8px solid var(--ink); }
  button:not(.btn, .link) { position: absolute; width: 33.333%; height: 33.333%; padding: 2px; border: 0; background: none; transition: left 0.15s, top 0.15s; }
  .board button svg { display: block; width: 100%; height: 100%; border-radius: 12px; }
</style>
