<script lang="ts">
  import SoundButton from './SoundButton.svelte';
  let { title }: { title: string } = $props();
</script>

<header class="pad">
  <h1>{title}</h1>
  <a href="#/">Start</a>
  <SoundButton />
</header>

<style>
  header { flex-direction: row; justify-content: space-between; align-items: center; }
  h1 { margin-right: auto; }
  a { min-height: 44px; display: flex; align-items: center; font-weight: 600; }
</style>
