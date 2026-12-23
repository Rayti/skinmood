<script lang="ts">
  import { star, C } from '../lib/art';
  let { value }: { value: number } = $props();
</script>

<div class="meter" role="img" aria-label="Poziom blasku {value} procent">
  <span>Blask</span>
  <div class="bar"><div style:width="{value}%"></div></div>
  <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">{@html star(12, 14, 0.55, C.gold)}</svg>
</div>

<style>
  .meter { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; }
  .bar { flex: 1; height: 16px; border-radius: 8px; background: #fff; box-shadow: inset 0 1px 4px rgb(94 45 40 / 0.22); padding: 3px; overflow: hidden; }
  .bar div { height: 100%; border-radius: 6px; background: linear-gradient(90deg, #f1b9a9, #f3cf7d 60%, #dcae52); transition: width 1s cubic-bezier(0.2, 0.8, 0.3, 1); }
</style>
