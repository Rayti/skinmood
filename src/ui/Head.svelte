<script lang="ts">
  import { glow, ROOMS, type RoomId } from '../lib/progress.svelte';
  import SoundButton from './SoundButton.svelte';
  import Meter from './Meter.svelte';
  let { id, title }: { id: RoomId; title: string } = $props();
  const n = $derived(ROOMS.findIndex((r) => r.id === id) + 1);
</script>

<header class="pad">
  <div class="top">
    <a href="#/mapa" aria-label="Pauza, przejdź do mapy">
      <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><rect width="5" height="18" rx="2" /><rect x="11" width="5" height="18" rx="2" /></svg>
    </a>
    <div><strong>{title}</strong><span>Pokój {n} z 6</span></div>
    <SoundButton />
  </div>
  <Meter value={glow()} />
</header>

<style>
  .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  a { width: 44px; height: 44px; border-radius: 22px; background: rgb(255 255 255 / 0.82); box-shadow: var(--lift); display: flex; align-items: center; justify-content: center; fill: var(--ink); }
  .top div { display: flex; flex-direction: column; align-items: center; }
  strong { font: 700 25px/1 var(--serif); }
  span { font-weight: 500; font-size: 13px; }
</style>
