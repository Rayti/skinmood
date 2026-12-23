<script lang="ts">
  import { treatmentArt } from '../lib/art';
  import { route, go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import treatments from '../content/treatments.json';
  import config from '../content/config.json';
  import TopBar from '../ui/TopBar.svelte';

  const index = $derived(Math.max(0, treatments.findIndex((t) => t.id === route.arg)));
  const t = $derived(treatments[index]);
  const AREAS = [['brwi', 'Brwi'], ['rzesy', 'Rzęsy'], ['skora', 'Skóra']];
  let from: number | null = null;

  const show = (i: number) => go(`zabiegi/${treatments[(i + treatments.length) % treatments.length].id}`);
  $effect(() => track(`treatment-${t.id}`));

  function up(e: PointerEvent) {
    if (from !== null && Math.abs(e.clientX - from) > 60) show(index + (e.clientX < from ? 1 : -1));
    from = null;
  }
</script>

<main class="screen">
  <TopBar title="Zabiegi" />
  <nav>
    {#each AREAS as [id, name] (id)}
      <a class={{ on: t.area === id }} aria-current={t.area === id} href="#/zabiegi/{treatments.find((x) => x.area === id)!.id}">{name}</a>
    {/each}
  </nav>
  {#key t.id}<article onpointerdown={(e) => (from = e.clientX)} onpointerup={up} onpointercancel={() => (from = null)}>
    <svg viewBox="0 0 334 190" aria-hidden="true">{@html treatmentArt(t.id)}</svg>
    <div>
      <h1>{t.name}</h1>
      <section><h2>Co daje</h2><p>{t.does}</p></section>
      <section><h2>Jakie to uczucie</h2><p>{t.feels}</p></section>
      <section><h2>Czas i częstotliwość</h2><p>{t.time}, {t.every}</p></section>
      <section><h2>Cena</h2><p>{t.price ?? 'Zapytaj w recepcji'}</p></section>
    </div>
  </article>{/key}
  <div class="foot grow">
    <div class="arrows">
      <button aria-label="Poprzedni zabieg" onclick={() => show(index - 1)}>‹</button>
      <a class="btn" href="#/test">Czy to dla mnie?</a>
      <button aria-label="Następny zabieg" onclick={() => show(index + 1)}>›</button>
    </div>
    <p class="center">Zabieg {index + 1} z {treatments.length}{config.sample ? ' · przykładowe informacje' : ''}</p>
  </div>
</main>

<style>
  nav { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 24px 16px; }
  nav a { display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 22px; background: rgb(255 255 255 / 0.85); box-shadow: var(--lift); font-weight: 600; text-decoration: none; }
  nav a.on { background: linear-gradient(#43393e, #1d191b); color: #fff; }
  article { margin: 0 24px; border-radius: 28px; background: #fff; box-shadow: var(--lift); overflow: hidden; touch-action: pan-y; animation: slip 0.45s cubic-bezier(0.2, 0.9, 0.3, 1); }
  @keyframes slip { from { opacity: 0; transform: translateX(40px) rotate(1.5deg); } }
  article svg { display: block; width: 100%; }
  article div { padding: 18px 24px; display: flex; flex-direction: column; gap: 12px; }
  article h1 { font-size: 31px; }
  h2 { font-size: 19px; }
  .arrows { display: flex; align-items: center; gap: 12px; }
  .arrows a { flex: 1; }
  .arrows button { width: 48px; height: 48px; flex: none; border: 0; border-radius: 24px; background: #fff; font-size: 30px; line-height: 1; }
</style>
