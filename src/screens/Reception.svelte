<script lang="ts">
  import { at, face, host, plant, COMPANIONS } from '../lib/art';
  import { progress, save, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { track } from '../lib/stats';
  import { MOODS } from '../lib/moods';
  import Head from '../ui/Head.svelte';

  let picked = $state<string>(progress.companion ?? 'roza');
  let step = $state<'pick' | 'mood' | 'reply'>('pick');
  const buddy = $derived(COMPANIONS.find((c) => c.id === picked)!);
  const mood = $derived(MOODS.find((m) => m.id === progress.moodBefore));

  function choose() {
    progress.companion = picked;
    save();
    step = 'mood';
  }
  function answer(id: string) {
    progress.moodBefore = id;
    complete('recepcja');
    track('room-recepcja');
    step = 'reply';
  }
  const says = $derived(
    step === 'pick' ? 'Cześć, tu Sylwia! Komu pomożemy odzyskać blask?'
    : step === 'mood' ? 'Jaki masz dziś nastrój?'
    : (mood?.reply ?? ''),
  );
</script>

<main class="screen" style:background="#f3c4b8">
  <Head id="recepcja" title="Recepcja" />
  <div class="desk">
    <svg viewBox="0 120 390 170" aria-hidden="true">{@html at(92, 222, 0.72, host()) + plant(352, 256, 0.6)}<rect y="278" width="390" height="14" fill="#fff" /></svg>
    <p class="bubble" aria-live="polite">{says}</p>
  </div>
  <div class="lower pad">
    {#if step === 'pick'}
      <div class="row">
        {#each COMPANIONS as c (c.id)}
          <button class="pick" aria-pressed={picked === c.id} onclick={() => (picked = c.id)}>
            <svg viewBox="0 0 150 152" aria-hidden="true">{@html at(75, 72, 0.85, face('tired', c.look))}</svg>
            {c.name}
          </button>
        {/each}
      </div>
      <button class="btn grow" onclick={choose}>Wybieram {buddy.acc}</button>
    {:else if step === 'mood'}
      {#each MOODS as m (m.id)}
        <button class="opt" onclick={() => answer(m.id)}>{m.text}</button>
      {/each}
    {:else}
      <svg class="perk" viewBox="0 0 200 200" aria-hidden="true">{@html at(100, 96, 1, face('happy', buddy.look))}</svg>
      <p class="center">{buddy.name} czuje się już trochę lepiej. Pierwsza gwiazdka jest Wasza!</p>
      <button class="btn grow" onclick={() => go('mapa')}>Zobacz mapę salonu</button>
    {/if}
  </div>
</main>

<style>
  .desk { position: relative; }
  .desk svg { display: block; width: 100%; }
  .bubble { position: absolute; right: 16px; top: 4px; width: 46%; font-size: 15px; }
  .lower { flex: 1; background: var(--coral); padding-bottom: 24px; }
  .pick { border: 4px solid #fff; border-radius: 24px; background: #fff; padding: 6px 0 8px; font-weight: 600; font-size: 16px; }
  .pick[aria-pressed='true'] { border-color: var(--ink); background: var(--sun); }
  .pick svg { display: block; width: 100%; max-height: 13.5vh; }
  .perk { width: min(240px, 70%); align-self: center; }
</style>
