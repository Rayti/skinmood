<script lang="ts">
  import { star, C } from '../lib/art';
  let { value }: { value: number } = $props();
</script>

<div class="meter" role="img" aria-label="Poziom blasku {value} procent">
  <span>Blask</span>
  <div class="bar"><div style:width="{value}%"></div></div>
  <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">{@html star(12, 14, 0.55, C.ink)}</svg>
</div>

<style>
  .meter { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; }
  .bar { flex: 1; height: 16px; border-radius: 8px; background: #fff; border: 2px solid var(--ink); overflow: hidden; }
  .bar div { height: 100%; background: var(--sun); transition: width 0.6s; }
</style>
