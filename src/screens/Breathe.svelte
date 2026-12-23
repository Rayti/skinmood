<script lang="ts">
  import { COMPANIONS } from '../lib/art';
  import { progress } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import Head from '../ui/Head.svelte';
  import Breathing from '../ui/Breathing.svelte';

  const buddy = COMPANIONS.find((c) => c.id === progress.companion) ?? COMPANIONS[0];
</script>

<main class="screen fixed" style:background="#efc3c8">
  <Head id="relaks" title="Chwila spokoju" />
  <Breathing look={buddy.look} />
  <div class="foot"><button class="btn" onclick={() => go('ukladanka')}>Do ostatniej układanki</button></div>
</main>
