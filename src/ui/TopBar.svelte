<script lang="ts">
  let { title }: { title: string } = $props();
</script>

<header class="pad">
  <h1>{title}</h1>
  <a href="#/">Start</a>
</header>

<style>
  header { flex-direction: row; justify-content: space-between; align-items: center; }
  a { min-height: 44px; display: flex; align-items: center; font-weight: 600; }
</style>
