<script lang="ts">
  import { at, host, star, C } from '../lib/art';
  import { progress, nextRoom, restart } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';

  const started = $derived(progress.done.length > 0 && !!nextRoom());
  const finished = $derived(!nextRoom());

  function journey() {
    if (finished) restart();
    go(progress.companion ? 'mapa' : 'recepcja');
  }
</script>

<main class="screen">
  <div class="logo"><img src="{import.meta.env.BASE_URL}logo.png" alt="Skin Mood. Kosmetologia Sylwia Faszczewska" width="942" height="245" /></div>
  <div class="stage">
    <svg viewBox="30 110 330 410" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <circle cx="195" cy="330" r="215" fill="#f1c3b7" />
      <circle cx="195" cy="330" r="160" fill={C.coral} />
      {@html star(62, 196, 1) + star(334, 232, 1.3, C.white) + star(316, 150, 0.7) + at(203, 303, 1.45, host(true))}
    </svg>
  </div>
  <div class="sheet">
    <h1>Odkryj swój blask, zanim zaczniemy</h1>
    <p>Sześć pokoi, każdy na około minutę. Możesz przerwać w dowolnej chwili.</p>
    <button class="btn" onclick={journey}>{finished ? 'Zagraj jeszcze raz' : started ? 'Kontynuuj podróż' : 'Zacznij podróż'}</button>
    <nav>
      <a class="btn soft small" href="#/test">Sprawdź skórę</a>
      <a class="btn soft small" href="#/zabiegi">Zabiegi</a>
      <a class="btn soft small" href="#/chwila">Chwila spokoju</a>
    </nav>
    <a class="privacy" href="#/prywatnosc">Prywatność</a>
  </div>
</main>

<style>
  .logo { padding: 22px 24px 4px; text-align: center; }
  .logo img { width: min(300px, 100%); height: auto; mix-blend-mode: multiply; }
  .stage { min-height: 210px; }
  .sheet { position: relative; }
  nav { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  nav a { font-size: 14px; line-height: 1.15; }
  .privacy { align-self: center; font-size: 13px; padding: 6px; }
</style>
