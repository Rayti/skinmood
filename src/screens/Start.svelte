<script lang="ts">
  import { onMount } from 'svelte';
  import { at, host, star, jar, bottle, drop, mask, C } from '../lib/art';
  import { lin, rad } from '../lib/paint';
  import { progress, nextRoom, restart } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burst, calmMotion } from '../lib/sparks';
  import SoundButton from '../ui/SoundButton.svelte';

  const started = $derived(progress.done.length > 0 && !!nextRoom());
  const finished = $derived(!nextRoom());

  function journey() {
    if (finished) restart();
    go(progress.companion ? 'mapa' : 'recepcja');
  }

  // Layers of the picture move by different amounts, which gives it depth.
  let x = $state(0), y = $state(0);
  let look = $state({ x: 0, y: 0 });
  const layer = (depth: number) => `transform: translate(${(x * depth).toFixed(2)}px, ${(y * depth * 0.6).toFixed(2)}px)`;
  onMount(() => {
    if (calmMotion()) return;
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      x += (look.x + Math.sin(now / 2700) * 0.45 - x) * 0.05;
      y += (look.y + Math.cos(now / 3500) * 0.45 - y) * 0.05;
    });
    return () => cancelAnimationFrame(raf);
  });
  const aim = (e: PointerEvent) => (look = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 });

  // Tap Sylwia and she laughs.
  let laughing = $state(false);
  let timer: ReturnType<typeof setTimeout>;
  const calm = host(true), laugh = host(true, 'glow');
  function hello(e: MouseEvent) {
    laughing = true;
    play('bonus');
    burst(e.clientX, e.clientY, 22, 1.2);
    clearTimeout(timer);
    timer = setTimeout(() => (laughing = false), 1900);
  }
  const float = (cx: number, cy: number, delay: number, art: string) => at(cx, cy, 1, `<g class="a-float" style="animation-delay:${-delay}s">${art}</g>`);
</script>

<svelte:window onpointermove={aim} />

<main class="screen">
  <div class="corner"><SoundButton /></div>
  <div class="logo"><img src="{import.meta.env.BASE_URL}logo.png" alt="Skin Mood. Kosmetologia Sylwia Faszczewska" width="942" height="245" /></div>
  <div class="stage">
    <button class="hello" data-quiet onclick={hello} aria-label="Przywitaj się z Sylwią">
      <svg viewBox="30 100 330 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>{@html lin('arch', ['#fff7ec', '#f6c9ba', '#e8998b'], 0) + rad('halo', ['#fffaf0', '#fffaf0'], [0.95, 0]) + lin('rim', ['#f7e2ac', '#d1a146'], 0)}</defs>
        <g style={layer(-5)}>
          <path d="M52 540 V262 A143 143 0 0 1 338 262 V540 Z" fill="url(#arch)" />
          <path d="M52 540 V262 A143 143 0 0 1 338 262 V540" fill="none" stroke="url(#rim)" stroke-width="2.5" />
          <path d="M42 540 V262 A153 153 0 0 1 348 262 V540" fill="none" stroke="url(#rim)" stroke-width="1" opacity=".7" />
          <g class="a-glow"><circle cx="195" cy="262" r="140" fill="url(#halo)" /></g>
        </g>
        <g style={layer(-11)}>
          {@html float(74, 188, 0, bottle(0, 0, 0.72, C.coral)) + float(322, 186, 1.4, jar(0, 0, 0.72, C.aqua)) + float(110, 138, 2.4, drop(0, 0, 0.62)) + float(278, 128, 3.1, mask(0, 0, 0.5))}
        </g>
        <g style={layer(5)}>{@html at(206, 312, 1.42, laughing ? laugh : calm)}</g>
        <g style={layer(15)}>{@html star(52, 290, 0.8) + star(346, 262, 1.2, C.white) + star(196, 122, 0.6, C.white) + star(340, 410, 0.7) + star(60, 236, 0.5, C.white)}</g>
      </svg>
      {#if laughing}<span class="bubble">Cześć! Miło Cię widzieć.</span>{/if}
    </button>
  </div>
  <div class="sheet">
    <h1>Odkryj swój <em>blask</em>, zanim zaczniemy</h1>
    <p>Sześć pokoi, każdy na około minutę. Możesz przerwać w dowolnej chwili.</p>
    <button class="btn" onclick={journey}>{finished ? 'Zagraj jeszcze raz' : started ? 'Kontynuuj podróż' : 'Zacznij podróż'}</button>
    <nav>
      <a class="btn soft small" href="#/test">Sprawdź skórę</a>
      <a class="btn soft small" href="#/zabiegi">Zabiegi</a>
      <a class="btn soft small" href="#/chwila">Chwila spokoju</a>
    </nav>
    <a class="privacy" href="#/prywatnosc">Prywatność</a>
  </div>
</main>

<style>
  .screen { position: relative; }
  .corner { position: absolute; right: 14px; top: 92px; z-index: 2; }
  .logo { padding: 20px 24px 4px; text-align: center; animation: arrive 1s 0.1s backwards; }
  .logo img { width: min(290px, 100%); height: auto; }
  .stage { min-height: 230px; }
  .hello { position: relative; flex: 1 1 0; min-height: 0; width: 100%; display: flex; padding: 0; border: 0; background: none; }
  .hello svg { width: 100%; height: 100%; overflow: visible; animation: hero 1.1s cubic-bezier(0.2, 0.9, 0.25, 1) backwards; transform-origin: 50% 100%; }
  .bubble { position: absolute; left: 16px; top: 4px; font-size: 15px; font-weight: 600; animation: pop 0.35s; }
  .sheet { padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
  em { font-style: normal; background: linear-gradient(100deg, #a06a1c 20%, #e0b25a 45%, #a06a1c 70%) 0 0 / 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: gold 5s linear infinite; }
  nav { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  nav a { font-size: 14px; line-height: 1.15; }
  .privacy { align-self: center; font-size: 13px; padding: 6px; }
  @keyframes hero { from { transform: translateY(40px) scale(0.92); opacity: 0; } }
  @keyframes arrive { from { opacity: 0; transform: translateY(-14px); } }
  @keyframes gold { from { background-position: 125% 0; } to { background-position: -125% 0; } }
</style>
