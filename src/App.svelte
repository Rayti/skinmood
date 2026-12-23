<script lang="ts">
  import { route } from './lib/router.svelte';
  import { progress } from './lib/progress.svelte';
  import Start from './screens/Start.svelte';
  import Reception from './screens/Reception.svelte';
  import SalonMap from './screens/SalonMap.svelte';
  import Myth from './screens/Myth.svelte';
  import GlowUp from './screens/GlowUp.svelte';
  import Memory from './screens/Memory.svelte';
  import Drops from './screens/Drops.svelte';
  import Breathe from './screens/Breathe.svelte';
  import Puzzle from './screens/Puzzle.svelte';
  import Finale from './screens/Finale.svelte';
  import CheckUp from './screens/CheckUp.svelte';
  import Treatments from './screens/Treatments.svelte';
  import Calm from './screens/Calm.svelte';
  import Backdrop from './ui/Backdrop.svelte';
  import Privacy from './screens/Privacy.svelte';

  const rooms = { mit: Myth, gabinet: GlowUp, polka: Memory, taras: Drops, oddech: Breathe, ukladanka: Puzzle, final: Finale, mapa: SalonMap };
  const open = { recepcja: Reception, test: CheckUp, zabiegi: Treatments, chwila: Calm, prywatnosc: Privacy };

  const Screen = $derived(
    route.name in open ? open[route.name as keyof typeof open]
    : route.name in rooms ? (progress.companion ? rooms[route.name as keyof typeof rooms] : Reception)
    : Start,
  );
</script>

<Backdrop />
{#key route.name}
  <Screen />
{/key}
