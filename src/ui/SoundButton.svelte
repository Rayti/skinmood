<script lang="ts">
  import { sound, toggleSound } from '../lib/sound.svelte';
</script>

<button class={{ on: sound.on }} onclick={toggleSound} aria-pressed={sound.on} aria-label="Muzyka i dźwięki">
  <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true">
    <path d="M1 7 H5 L10 2.5 V17.5 L5 13 H1 Z" fill="currentColor" />
    {#if sound.on}
      <path d="M13.4 6.6 C15.2 8.4 15.2 11.6 13.4 13.4 M16.2 3.8 C19.6 7 19.6 13 16.2 16.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
    {:else}
      <path d="M13.8 7 L19.8 13 M19.8 7 L13.8 13" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
    {/if}
  </svg>
</button>

<style>
  button { width: 44px; height: 44px; flex: none; border: 0; border-radius: 22px; background: rgb(255 255 255 / 0.82); display: flex; align-items: center; justify-content: center; box-shadow: var(--lift); }
  .on { animation: hum 3.6s ease-in-out infinite; }
  @keyframes hum { 50% { box-shadow: 0 0 0 5px rgb(255 255 255 / 0.35), var(--lift); } }
</style>
