<script lang="ts">
  import { restart, progress } from '../lib/progress.svelte';
  import config from '../content/config.json';
  import { host } from '../lib/art';
  import TopBar from '../ui/TopBar.svelte';

  let cleared = $state(false);
  function clear() {
    restart();
    progress.seenMyths = [];
    progress.bestDrops = 0;
    localStorage.removeItem('skinmood-v1');
    cleared = true;
  }
</script>

<main class="screen">
  <TopBar title="Prywatność" />
  <div class="pad">
    <p>Nie ma tu kont ani formularzy z Twoimi danymi.</p>
    <p>Postęp w grze, nastrój i ustawienie dźwięku są zapisane tylko w tym telefonie. Odpowiedzi z testu skóry nie są nigdzie wysyłane ani zapisywane.</p>
    {#if config.goatcounter}
      <p>Liczymy anonimowo odwiedziny, ukończone pokoje i otwarte zabiegi (w tym nastrój przed i po grze oraz wybraną w teście część: brwi, rzęsy lub skórę) w usłudze GoatCounter. Nie używa ona plików cookie.</p>
    {/if}
    <button class="btn" onclick={clear} disabled={cleared}>{cleared ? 'Usunięto' : 'Usuń zapisany postęp'}</button>
  </div>
  <svg class="host" viewBox="-150 -100 300 252" aria-hidden="true">{@html host()}</svg>
</main>

<style>
  .host { display: block; margin-top: auto; width: 100%; max-height: 34vh; }
</style>
