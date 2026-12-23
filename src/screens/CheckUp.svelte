<script lang="ts">
  import { at, host, mask, star, treatmentArt, C } from '../lib/art';
  import { questionsFor, suggest, type Area, type Last } from '../lib/checkup';
  import { downloadCalendar } from '../lib/ics';
  import { track } from '../lib/stats';
  import data from '../content/checkup.json';
  import treatments from '../content/treatments.json';
  import config from '../content/config.json';
  import SoundButton from '../ui/SoundButton.svelte';
  import { play } from '../lib/sound.svelte';
  import { burst } from '../lib/sparks';

  let area = $state<Area | null>(null);
  let last = $state<Last | null>(null);
  let answers = $state<number[]>([]);
  let atDesk = $state(false);

  const step = $derived(!area ? 0 : !last ? 1 : 2 + answers.length);
  const result = $derived(area && last && answers.length === 2 ? suggest(area, last, answers) : null);
  const treatment = $derived(treatments.find((t) => t.id === result?.id));
  const question = $derived(step === 0 ? 'Czym zajmiemy się dziś?' : step === 1 ? data.last[area!] : step < 4 ? questionsFor(area!)[step - 2].q : '');
  const sylwia = host();
  const PICS: Record<string, string> = { brwi: 'henna', rzesy: 'lashes', skora: 'moist' };

  function answer(i: number) {
    answers.push(i);
    if (answers.length === 2) {
      track(`checkup-${area}`);
      play('win');
      setTimeout(() => burst(innerWidth / 2, innerHeight * 0.25, 40, 1.8), 200);
    }
  }
  function back() {
    if (atDesk) atDesk = false;
    else if (answers.length) answers.pop();
    else if (last) last = null;
    else area = null;
  }
</script>

{#if result && treatment}
  <main class="screen" style:background="radial-gradient(circle at 50% 24%, #6fa39c, {C.teal} 60%)">
    <div class="pad white"><p>Propozycja dla Ciebie</p><SoundButton /></div>
    <div class="stage">
      <svg viewBox="45 30 300 300" aria-hidden="true">
        <g class="a-glow"><circle cx="195" cy="180" r="138" fill="#fff" opacity=".16" /><circle cx="195" cy="180" r="106" fill="#fff" opacity=".16" /></g><g class="a-float">{@html mask(195, 186, 3.1)}</g>{@html star(80, 120, 1) + star(312, 140, 1.2, C.white) + star(300, 250, 0.7)}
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
  <main class="screen">
    <div class="intro">
      <div class="pad">
        <div class="count"><SoundButton /><strong>Pytanie {step + 1} z 4</strong></div>
        <div class="steps" aria-hidden="true">{#each [0, 1, 2, 3] as i (i)}<i class={{ on: i <= step }}></i>{/each}</div>
        {#key step}<h1>{question}</h1>{/key}
      </div>
      <svg viewBox="244 80 150 170" aria-hidden="true">{@html at(318, 152, 0.66, sylwia)}</svg>
    </div>
    {#key step}<div class="pad answers">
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
          {#each questionsFor(area!)[step - 2].options as o, i (o.text)}
            <button class="opt" onclick={() => answer(i)}>{o.text}</button>
          {/each}
      {/if}
    </div>{/key}
    <div class="foot grow center">
      <p class="small">Odpowiedzi zostają w tym telefonie. Nigdzie ich nie wysyłamy.</p>
      {#if step === 0}<a href="#/">Wróć na start</a>{:else}<button class="link" onclick={back}>Wstecz</button>{/if}
    </div>
  </main>
{/if}

<style>
  h1 { font-size: 32px; }
  .white { color: #fff; font-weight: 600; font-size: 18px; flex-direction: row; justify-content: space-between; align-items: center; }
  .count { display: flex; align-items: center; gap: 12px; }
  .steps { display: flex; gap: 6px; }
  .steps i { flex: 1; height: 5px; border-radius: 3px; background: rgb(255 255 255 / 0.45); transition: background-color 0.5s; }
  .steps .on { background: #fff; }
  .intro h1 { animation: slip 0.45s; }
  .answers > :global(*) { animation: slip 0.45s cubic-bezier(0.2, 0.9, 0.3, 1) backwards; }
  .answers > :global(:nth-child(2)) { animation-delay: 0.07s; }
  .answers > :global(:nth-child(3)) { animation-delay: 0.14s; }
  .answers > :global(:nth-child(4)) { animation-delay: 0.21s; }
  @keyframes slip { from { opacity: 0; transform: translateX(34px); } }
  .when { background: var(--sun); border-radius: 20px; padding: 12px 18px; }
  .small { font-size: 14px; text-align: center; }
  .intro { display: grid; grid-template-columns: 1fr 120px; align-items: end; background: linear-gradient(120deg, #eda394, #dd8576); border-radius: 0 0 28px 28px; box-shadow: var(--lift); overflow: hidden; }
  .intro .pad { align-self: center; padding: 22px 0 22px 24px; }
  .intro svg { width: 100%; }
  .area { display: flex; align-items: center; gap: 16px; padding: 12px; border: 0; border-radius: 24px; background: #fff; box-shadow: var(--lift); text-align: left; }
  .area svg { flex: none; border-radius: 16px; }
  .area span { display: flex; flex-direction: column; font-size: 15px; }
  .area strong { font: 700 27px/1.1 var(--serif); }
</style>
