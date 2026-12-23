<script lang="ts">
  import { at, host, mask, star, treatmentArt, C } from '../lib/art';
  import { questionsFor, suggest, type Area, type Last } from '../lib/checkup';
  import { downloadCalendar } from '../lib/ics';
  import { track } from '../lib/stats';
  import data from '../content/checkup.json';
  import treatments from '../content/treatments.json';
  import config from '../content/config.json';

  let area = $state<Area | null>(null);
  let last = $state<Last | null>(null);
  let answers = $state<number[]>([]);
  let atDesk = $state(false);

  const step = $derived(!area ? 0 : !last ? 1 : 2 + answers.length);
  const result = $derived(area && last && answers.length === 2 ? suggest(area, last, answers) : null);
  const treatment = $derived(treatments.find((t) => t.id === result?.id));
  const question = $derived(step === 0 ? 'Czym zajmiemy się dziś?' : step === 1 ? data.last[area!] : step < 4 ? questionsFor(area!)[step - 2].q : '');
  const PICS: Record<string, string> = { brwi: 'henna', rzesy: 'lashes', skora: 'moist' };

  function answer(i: number) {
    answers.push(i);
    if (answers.length === 2) track(`checkup-${area}`);
  }
  function back() {
    if (atDesk) atDesk = false;
    else if (answers.length) answers.pop();
    else if (last) last = null;
    else area = null;
  }
</script>

{#if result && treatment}
  <main class="screen" style:background={C.teal}>
    <div class="pad center white"><p>Propozycja dla Ciebie</p></div>
    <div class="stage">
      <svg viewBox="45 30 300 300" aria-hidden="true">
        <circle cx="195" cy="180" r="150" fill="#527f7a" />{@html mask(195, 190, 2.7) + star(80, 120, 1) + star(312, 140, 1.2, C.white) + star(300, 250, 0.7)}
      </svg>
    </div>
    <div class="sheet">
      {#if atDesk}
        <p>Pokaż ten ekran w recepcji:</p>
        <h1>{treatment.name}</h1>
        <p>{result.when}. Chcę zapytać o ten zabieg.</p>
        <button class="btn soft" onclick={back}>Wróć</button>
      {:else}
        <h1>{treatment.name}</h1>
        <p>{result.because}</p>
        <div class="when">
          <p>Najlepszy termin</p>
          <h2>{result.when}</h2>
          <p>potem {treatment.every}</p>
        </div>
        <button class="btn" onclick={() => downloadCalendar(treatment.name, result.inDays)}>Dodaj do kalendarza</button>
        <button class="btn soft" onclick={() => (atDesk = true)}>Zapytam w recepcji</button>
        <a class="center" href="#/zabiegi/{treatment.id}">Więcej o zabiegu</a>
        <p class="small">{config.sample ? 'Przykładowy wynik. ' : ''}To nie jest porada medyczna.</p>
      {/if}
      <a class="center" href="#/">Wróć na start</a>
    </div>
  </main>
{:else}
  <main class="screen" style:background={C.blush}>
    <div class="intro">
      <div class="pad">
        <p><strong>Pytanie {step + 1} z 4</strong></p>
        <h1>{question}</h1>
      </div>
      <svg viewBox="250 80 140 170" aria-hidden="true">{@html at(318, 150, 0.66, host())}</svg>
    </div>
    <div class="pad">
      {#if step === 0}
        {#each data.areas as a (a.id)}
          <button class="area" onclick={() => (area = a.id as Area)}>
            <svg viewBox="50 6 234 168" width="112" height="80" aria-hidden="true">{@html treatmentArt(PICS[a.id])}</svg>
            <span><strong>{a.name}</strong>{a.sub}</span>
          </button>
        {/each}
      {:else if step === 1}
        {#each data.lastOptions as o (o.id)}
          <button class="opt" onclick={() => (last = o.id as Last)}>{o.text}</button>
        {/each}
      {:else}
        {#key step}
          {#each questionsFor(area!)[step - 2].options as o, i (o.text)}
            <button class="opt" onclick={() => answer(i)}>{o.text}</button>
          {/each}
        {/key}
      {/if}
    </div>
    <div class="foot grow center">
      <p class="small">Odpowiedzi zostają w tym telefonie. Nigdzie ich nie wysyłamy.</p>
      {#if step === 0}<a href="#/">Wróć na start</a>{:else}<button class="link" onclick={back}>Wstecz</button>{/if}
    </div>
  </main>
{/if}

<style>
  h1 { font-size: 32px; }
  .white { color: #fff; font-weight: 600; font-size: 18px; }
  .when { background: var(--sun); border-radius: 20px; padding: 12px 18px; }
  .small { font-size: 14px; text-align: center; }
  .intro { display: grid; grid-template-columns: 1fr 120px; align-items: end; background: var(--coral); }
  .intro .pad { align-self: center; padding: 22px 0 22px 24px; }
  .intro svg { width: 100%; }
  .area { display: flex; align-items: center; gap: 16px; padding: 12px; border: 0; border-radius: 24px; background: #fff; text-align: left; }
  .area svg { flex: none; border-radius: 16px; }
  .area span { display: flex; flex-direction: column; font-size: 15px; }
  .area strong { font: 700 27px/1.1 var(--serif); }
</style>
