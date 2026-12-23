<script lang="ts">
  import { at, host, mythArt, STAR } from '../lib/art';
  import { celebrate } from '../lib/celebrate';
  import { progress, save, complete } from '../lib/progress.svelte';
  import { go } from '../lib/router.svelte';
  import { play } from '../lib/sound.svelte';
  import { burstFrom } from '../lib/sparks';
  import { track } from '../lib/stats';
  import myths from '../content/myths.json';
  import Head from '../ui/Head.svelte';

  // Unseen cards first, so a returning client gets new ones.
  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const unseen = myths.filter((m) => !progress.seenMyths.includes(m.id));
  const cards = [...shuffle(unseen), ...shuffle(myths.filter((m) => !unseen.includes(m)))].slice(0, 5);

  let index = $state(0);
  let answer = $state<boolean | null>(null);
  let earned = $state<number[]>([]);
  let finished = $state(false);
  let drag = $state(0);
  let held = $state(false);
  let from = 0;
  let element = $state<HTMLElement>();
  const card = $derived(cards[index]);
  const right = $derived(answer === card.fact);
  const stars = $derived(earned.reduce((a, b) => a + b, 0));
  const smile = host(), laugh = host(false, 'glow');

  function choose(fact: boolean) {
    if (answer !== null) return;
    answer = fact;
    drag = 0;
    const good = fact === card.fact;
    earned.push(good ? 1 : 0.5);
    play('flip');
    setTimeout(() => {
      play(good ? 'match' : 'miss');
      if (good) burstFrom(element, 26, 1.4);
    }, 300);
  }
  function next() {
    if (!progress.seenMyths.includes(card.id)) progress.seenMyths.push(card.id);
    if (progress.seenMyths.length >= myths.length) progress.seenMyths = [];
    save();
    if (index < cards.length - 1) {
      index++;
      answer = null;
      play('swish');
    } else {
      finished = true;
      complete('konsultacja');
      track('room-konsultacja');
      celebrate();
    }
  }
  function down(e: PointerEvent) {
    if (answer !== null) return;
    held = true;
    from = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (held) drag = e.clientX - from;
  }
  function up() {
    if (!held) return;
    held = false;
    if (Math.abs(drag) > 80) choose(drag > 0);
    else drag = 0;
  }
  const stamp = (v: number) => Math.min(1, Math.max(0, v / 80));
</script>

<main class="screen">
  <Head id="konsultacja" title="Mit czy fakt" />
  <div class="pad">
    <div class="stars" role="img" aria-label="Gwiazdki: {stars.toLocaleString('pl')}">
      {#each cards as c, i (c.id)}
        <svg class={{ got: earned[i] }} viewBox="-22 -26 44 52" width="26" height="30"><path d={STAR} fill="#fff" opacity=".75" />{#if earned[i]}<path d={STAR} fill="#dcae52" style:clip-path={earned[i] < 1 ? 'inset(0 50% 0 0)' : 'none'} />{/if}</svg>
      {/each}
    </div>
    {#if finished}
      <div class="face done">
        <svg viewBox="0 0 220 130" aria-hidden="true">{@html mythArt('both')}</svg>
        <h1>Konsultacja zaliczona</h1>
        <p>Twoje gwiazdki: {stars.toLocaleString('pl')} z {cards.length}.</p>
        <p>Następnym razem czekają nowe karty.</p>
        <a href="#/zabiegi/{card.treatment}">Zobacz pasujący zabieg</a>
      </div>
    {:else}
      <div class="deck">
        {#if index < cards.length - 2}<div class="under two"></div>{/if}
        {#if index < cards.length - 1}<div class="under"></div>{/if}
        {#key index}
          <div class={['card', { held, flipped: answer !== null }]} bind:this={element} role="group" aria-label="Karta {index + 1}"
            style:--x="{drag}px" style:--r="{drag / 18}deg"
            onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up}>
            <div class="face front" aria-hidden={answer !== null}>
              <svg viewBox="0 0 220 130" aria-hidden="true">{@html mythArt(card.id)}</svg>
              <h1>{card.text}</h1>
              <p>Karta {index + 1} z {cards.length}</p>
              <b class="stamp fact" style:opacity={stamp(drag)}>Fakt</b>
              <b class="stamp myth" style:opacity={stamp(-drag)}>Mit</b>
            </div>
            <div class="face behind" aria-live="polite">
              {#if answer !== null}
                <p class="verdict">{right ? 'Dobrze! Cała gwiazdka' : 'Prawie! Pół gwiazdki'}</p>
                <h1 class="truth">To {card.fact ? 'fakt' : 'mit'}</h1>
                <p><strong>Sylwia wyjaśnia:</strong> {card.why}</p>
              {/if}
            </div>
          </div>
        {/key}
      </div>
    {/if}
    {#if finished}
      <button class="btn" onclick={() => go('mapa')}>Dalej</button>
    {:else if answer === null}
      <div class="row" data-quiet>
        <button class="btn" onclick={() => choose(false)}>← Mit</button>
        <button class="btn white" onclick={() => choose(true)}>Fakt →</button>
      </div>
    {:else}
      <button class="btn" onclick={next}>{index < cards.length - 1 ? 'Następna karta' : 'Zobacz wynik'}</button>
    {/if}
  </div>
  <svg class={['host', { cheer: answer !== null && right }]} viewBox="70 590 250 200" preserveAspectRatio="xMidYMin meet" aria-hidden="true">{@html at(195, 676, 0.76, finished || (answer !== null && right) ? laugh : smile)}</svg>
</main>

<style>
  h1 { font-size: 29px; }
  .stars { display: flex; justify-content: center; gap: 10px; height: 30px; }
  .stars .got { animation: pop 0.5s 0.4s backwards; }
  .deck { position: relative; perspective: 1100px; }
  .under { position: absolute; inset: 0; border-radius: 28px; background: #fffaf5; box-shadow: var(--lift); transform: translateY(9px) scale(0.955) rotate(1.4deg); }
  .under.two { transform: translateY(18px) scale(0.91) rotate(-1.6deg); opacity: 0.8; }
  .card { position: relative; display: grid; transform-style: preserve-3d; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; transform: translateX(var(--x)) rotate(var(--r)); transition: transform 0.6s cubic-bezier(0.3, 1.1, 0.4, 1); animation: deal 0.5s cubic-bezier(0.2, 1, 0.3, 1); }
  .card.held { transition: none; }
  .card.flipped { transform: rotateY(180deg); }
  .face { grid-area: 1 / 1; min-height: 330px; border-radius: 28px; background: linear-gradient(#fff, #fff8f3); box-shadow: var(--lift); padding: 18px 24px 20px; display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center; gap: 12px; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
  .face svg { width: min(210px, 80%); }
  .behind { transform: rotateY(180deg); justify-content: center; gap: 18px; background: linear-gradient(#fffdf6, #fdeecb); }
  .done { animation: pop 0.5s; }
  .stamp { position: absolute; top: 22px; padding: 4px 14px; border: 4px solid; border-radius: 12px; background: #fff; font: 700 32px/1.1 var(--serif); text-transform: uppercase; }
  .fact { left: 18px; color: var(--teal); transform: rotate(-12deg); }
  .myth { right: 18px; color: #b84a45; transform: rotate(12deg); }
  .verdict { font-weight: 700; color: var(--teal); }
  .truth { font-size: 46px; }
  .host { margin-top: auto; width: 100%; height: 21vh; max-height: 190px; }
  .cheer { animation: cheer 0.5s 2; transform-origin: 50% 100%; }
  @keyframes deal { from { transform: translateY(12px) scale(0.93); opacity: 0.4; } }
  @keyframes cheer { 40% { transform: translateY(-9px) scale(1.02, 1.04); } }
</style>
