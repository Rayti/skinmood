<script lang="ts">
  import { at, host, C } from '../lib/art';
  import { progress, save, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import myths from '../content/myths.json';
  import Head from '../ui/Head.svelte';

  // Unseen cards first, so a returning client gets new ones.
  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const unseen = myths.filter((m) => !progress.seenMyths.includes(m.id));
  const cards = [...shuffle(unseen), ...shuffle(myths.filter((m) => !unseen.includes(m)))].slice(0, 5);

  let index = $state(0);
  let answer = $state<boolean | null>(null);
  let stars = $state(0);
  let finished = $state(false);
  let drag = $state(0);
  let from: number | null = null;
  const card = $derived(cards[index]);

  function choose(fact: boolean) {
    if (answer !== null) return;
    answer = fact;
    drag = 0;
    stars += fact === card.fact ? 1 : 0.5;
  }
  function next() {
    if (!progress.seenMyths.includes(card.id)) progress.seenMyths.push(card.id);
    if (progress.seenMyths.length >= myths.length) progress.seenMyths = [];
    save();
    if (index < cards.length - 1) {
      index++;
      answer = null;
    } else {
      finished = true;
      complete('konsultacja');
      track('room-konsultacja');
    }
  }
  function down(e: PointerEvent) {
    if (answer !== null) return;
    from = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (from !== null) drag = e.clientX - from;
  }
  function up() {
    if (from === null) return;
    from = null;
    if (Math.abs(drag) > 80) choose(drag > 0);
    else drag = 0;
  }
</script>

<main class="screen" style:background="#d8dcea">
  <Head id="konsultacja" title="Mit czy fakt" />
  <div class="pad">
    {#if finished}
      <div class="card">
        <h1>Konsultacja zaliczona</h1>
        <p>Twoje gwiazdki: {stars.toLocaleString('pl')} z {cards.length}.</p>
        <p>Następnym razem czekają nowe karty.</p>
        <a href="#/zabiegi/{card.treatment}">Zobacz pasujący zabieg</a>
      </div>
    {:else}
      <div class="card swipe" role="group" aria-label="Karta {index + 1}" style:transform="translateX({drag}px) rotate({drag / 20}deg)"
        onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up}>
        {#if answer === null}
          <svg viewBox="0 0 150 110" width="150" height="110" aria-hidden="true">
            <circle cx="98" cy="42" r="30" fill={C.sun} /><path d="M30 96 C4 96 4 62 32 62 C36 34 80 34 86 60 C116 56 120 96 92 96 Z" fill="#a5afcf" />
          </svg>
          <h1>{card.text}</h1>
          <p>{drag > 30 ? 'Fakt?' : drag < -30 ? 'Mit?' : `Karta ${index + 1} z ${cards.length}`}</p>
        {:else}
          <p class="verdict">{answer === card.fact ? 'Dobrze! Cała gwiazdka' : 'Prawie! Pół gwiazdki'}</p>
          <h1>To {card.fact ? 'fakt' : 'mit'}</h1>
          <p><strong>Sylwia wyjaśnia:</strong> {card.why}</p>
        {/if}
      </div>
    {/if}
    {#if finished}
      <button class="btn" onclick={() => go('mapa')}>Dalej</button>
    {:else if answer === null}
      <div class="row">
        <button class="btn" onclick={() => choose(false)}>← Mit</button>
        <button class="btn white" onclick={() => choose(true)}>Fakt →</button>
      </div>
    {:else}
      <button class="btn" onclick={next}>{index < cards.length - 1 ? 'Następna karta' : 'Zobacz wynik'}</button>
    {/if}
  </div>
  <svg class="host" viewBox="80 590 230 210" aria-hidden="true">{@html at(195, 686, 0.72, host())}</svg>
</main>

<style>
  h1 { font-size: 30px; }
  .card { min-height: 320px; border-radius: 28px; background: #fff; box-shadow: 8px 8px 0 var(--coral); margin: 0 8px 8px 0; padding: 26px; display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center; gap: 14px; }
  .swipe { touch-action: pan-y; user-select: none; }
  .verdict { font-weight: 700; color: var(--teal); }
  .host { margin-top: auto; width: 100%; max-height: 22vh; background: #a5afcf; }
</style>
