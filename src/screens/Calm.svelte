<script lang="ts">
  import { COMPANIONS } from '../lib/art';
  import { progress } from '../lib/progress.svelte';
  import facts from '../content/facts.json';
  import TopBar from '../ui/TopBar.svelte';
  import Breathing from '../ui/Breathing.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
  let fact = $state(Math.floor(Math.random() * facts.length));
</script>

<main class="screen" style:background="#efc3c8">
  <TopBar title="Chwila spokoju" />
  <Breathing look={buddy.look} />
  <div class="sheet">
    <h2>Czy wiesz, że…</h2>
    <p aria-live="polite">{facts[fact]}</p>
    <button class="btn soft" onclick={() => (fact = (fact + 1) % facts.length)}>Kolejna ciekawostka</button>
  </div>
</main>
