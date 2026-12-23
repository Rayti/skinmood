<script lang="ts">
  import { at, face, host, plant, jar, star, COMPANIONS, C } from '../lib/art';
  import { progress, save, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burstFrom } from '../lib/sparks';
  import { track } from '../lib/stats';
  import { MOODS } from '../lib/moods';
  import Head from '../ui/Head.svelte';

  let picked = $state<string>(progress.companion ?? 'roza');
  let step = $state<'pick' | 'mood' | 'reply'>('pick');
  const buddy = $derived(COMPANIONS.find((c) => c.id === picked)!);
  const mood = $derived(MOODS.find((m) => m.id === progress.moodBefore));

  let perk = $state<Element>();
  const smile = host(), laugh = host(false, 'glow');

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
    play('win');
    setTimeout(() => burstFrom(perk, 30, 1.5), 250);
  }
  const says = $derived(
    step === 'pick' ? 'Cześć, tu Sylwia! Komu pomożemy odzyskać blask?'
    : step === 'mood' ? 'Jaki masz dziś nastrój?'
    : (mood?.reply ?? ''),
  );
</script>

<main class="screen">
  <Head id="recepcja" title="Recepcja" />
  <div class="desk">
    <svg viewBox="0 120 390 170" aria-hidden="true">{@html at(96, 210, 0.78, step === 'reply' ? laugh : smile) + plant(352, 255, 0.58) + jar(300, 267, 0.5, C.aqua)}<rect y="278" width="390" height="14" fill="#fffaf5" /><rect y="289" width="390" height="3" fill="#dcae52" /></svg>
    {#key says}<p class="bubble" aria-live="polite">{says}</p>{/key}
  </div>
  <div class="lower pad">
    {#if step === 'pick'}
      <div class="row">
        {#each COMPANIONS as c (c.id)}
          <button class="pick" aria-pressed={picked === c.id} onclick={() => (picked = c.id)}>
            <svg viewBox="0 0 150 152" aria-hidden="true">{@html at(75, 74, 0.6, face(picked === c.id ? 'happy' : 'tired', c.look))}</svg>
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
      <svg class="perk" bind:this={perk} viewBox="0 0 220 210" aria-hidden="true"><circle class="a-glow" cx="110" cy="106" r="96" fill="#fff" opacity=".5" />{@html at(110, 104, 0.82, face('glow', buddy.look)) + star(30, 50, 0.9) + star(192, 66, 1.1, C.white) + star(186, 160, 0.6)}</svg>
      <p class="center">{buddy.name} czuje się już trochę lepiej. Pierwsza gwiazdka jest Wasza!</p>
      <button class="btn grow" onclick={() => go('mapa')}>Zobacz mapę salonu</button>
    {/if}
  </div>
</main>

<style>
  .desk { position: relative; }
  .desk svg { display: block; width: 100%; }
  .bubble { position: absolute; right: 16px; top: 4px; width: 46%; font-size: 15px; animation: pop 0.4s 0.15s backwards; }
  .bubble::after { content: ''; position: absolute; left: -9px; top: 34px; border: 7px solid transparent; border-right-color: #fff; border-left: 0; border-right-width: 11px; }
  .lower { flex: 1; background: linear-gradient(rgb(232 153 139 / 0.92), rgb(214 120 108 / 0.92)); padding-bottom: 24px; }
  .pick { overflow: hidden; border: 3px solid transparent; border-radius: 24px; background: linear-gradient(#fff, #fdeee7); box-shadow: var(--lift); transition: transform 0.3s cubic-bezier(0.3, 1.8, 0.5, 1), background-color 0.3s; padding: 6px 0 8px; font-weight: 600; font-size: 16px; }
  .pick[aria-pressed='true'] { border-color: var(--gold); background: linear-gradient(#fffaf0, #fbdf9f); transform: scale(1.035); }
  .pick svg { display: block; width: 100%; max-height: 13.5vh; }
  .perk { width: min(290px, 80%); align-self: center; animation: pop 0.6s; }
</style>
