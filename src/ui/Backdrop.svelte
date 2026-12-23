<script lang="ts">
  /** Flowing silk (WebGL) with drifting gold dust. It changes color with the room and ripples where you touch. */
  import { onMount } from 'svelte';
  import { route } from '../lib/router.svelte';
  import { STAR } from '../lib/art';
  import { attach, burst, calmMotion } from '../lib/sparks';

  // Two silk tones and the color of the light on the folds, per screen.
  const TONES: Record<string, [string, string, string]> = {
    recepcja: ['#f7cfc3', '#eda999', '#fff1e6'], mit: ['#dfe3f2', '#b4bfde', '#ffffff'], gabinet: ['#cfe6df', '#96c4b9', '#ffffff'],
    polka: ['#f7e6c2', '#e7c585', '#fffaf0'], taras: ['#d8ecf3', '#a3cddb', '#ffffff'], oddech: ['#f7d8dc', '#e3a8b6', '#fff3f0'],
    ukladanka: ['#f4d0d6', '#dca3b5', '#fff3f0'], final: ['#fae3a9', '#edb95c', '#fffbe8'], mapa: ['#f6cfc0', '#b9a5cf', '#fff0d6'],
    test: ['#fbe9e3', '#efbcae', '#ffffff'], zabiegi: ['#fae3da', '#efbeb0', '#ffffff'], chwila: ['#f7d8dc', '#dfa9bd', '#fff3f0'],
  };
  const HOME: [string, string, string] = ['#fadfd5', '#eeb2a2', '#fff6ea'];
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const tones = $derived((TONES[route.name] ?? HOME).flatMap(rgb));

  let silk: HTMLCanvasElement, dust: HTMLCanvasElement, sparks: HTMLCanvasElement;

  const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAGMENT = `precision highp float;
uniform vec2 size;uniform float t;uniform vec3 a,b,c;uniform vec3 touch;
void main(){
  vec2 uv=gl_FragCoord.xy/size.y;
  vec2 d=uv-touch.xy;float far=length(d);
  uv+=normalize(d+.0001)*sin(far*26.-touch.z*9.)*exp(-far*3.5-touch.z*1.7)*.05;
  vec2 q=uv*vec2(1.7,1.25);
  for(float i=1.;i<5.;i++){
    q.x+=.42/i*sin(i*1.9*q.y+t*.21+i*1.3);
    q.y+=.38/i*cos(i*1.6*q.x-t*.17+i*2.1);
  }
  float w=sin(q.x*2.1+q.y*1.6);
  float fold=pow(.5+.5*sin(q.x*3.4-q.y*2.2+w),5.);
  float shade=smoothstep(-1.,1.,w);
  vec3 col=mix(a,b,shade*.62);
  col=mix(col,c,fold*.62);
  col-=pow(.5+.5*cos(q.x*3.4-q.y*2.2+w+.7),10.)*.045;
  gl_FragColor=vec4(col,1.);
}`;

  onMount(() => {
    const detach = attach(sparks);
    const still = calmMotion();
    const gl = silk.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    let program: WebGLProgram | null = null;
    const where: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      program = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(program, s);
      }
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(p);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        for (const u of ['size', 't', 'a', 'b', 'c', 'touch']) where[u] = gl.getUniformLocation(program, u);
      } else program = null;
    }
    if (!program) silk.style.display = 'none'; // the CSS gradient behind stays

    const g = dust.getContext('2d')!;
    const star = new Path2D(STAR);
    const motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() ** 2 * 6, v: 0.006 + Math.random() * 0.018, p: Math.random() * 7, dx: 0, dy: 0 }));
    const color = [...tones];
    const touch = { x: 0.3, y: 0.6, at: -9 };
    let raf = 0, last = 0, slow = 0, frozen = false;
    const t0 = performance.now() - Math.random() * 60000;

    const resize = () => {
      const k = Math.min(1, 520 / innerHeight); // silk is soft, so a small picture scaled up looks the same
      silk.width = Math.round(innerWidth * k);
      silk.height = Math.round(innerHeight * k);
      const dpr = Math.min(2, devicePixelRatio || 1);
      dust.width = Math.round(innerWidth * dpr);
      dust.height = Math.round(innerHeight * dpr);
    };
    const drawSilk = (now: number) => {
      if (!gl || !program) return;
      gl.viewport(0, 0, silk.width, silk.height);
      gl.uniform2f(where.size, silk.width, silk.height);
      gl.uniform1f(where.t, (now - t0) / 1000);
      gl.uniform3f(where.a, color[0], color[1], color[2]);
      gl.uniform3f(where.b, color[3], color[4], color[5]);
      gl.uniform3f(where.c, color[6], color[7], color[8]);
      gl.uniform3f(where.touch, touch.x / innerHeight, 1 - touch.y / innerHeight, Math.min(9, (now - touch.at) / 1000));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const gap = now - last;
      if (gap < 30) return; // about 30 frames a second is enough for silk and saves battery
      last = now;
      const dt = Math.min(0.1, gap / 1000);
      let moved = 0;
      tones.forEach((v, i) => { moved += Math.abs(v - color[i]); color[i] += (v - color[i]) * Math.min(1, dt * 3.5); });
      slow = gap > 75 && gap < 1000 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 25) frozen = true; // a slow phone keeps a still picture and the dust
      if (!frozen || moved > 0.02) drawSilk(now);

      const W = dust.width, H = dust.height, dpr = W / innerWidth;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, W, H);
      const pull = Math.exp(-(now - touch.at) / 900);
      for (const m of motes) {
        m.y -= m.v * dt;
        if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); }
        const x = m.x * innerWidth + Math.sin(now / 2600 + m.p) * 14, y = m.y * innerHeight;
        const ax = x - touch.x, ay = y - touch.y, d = Math.hypot(ax, ay) + 1;
        const push = pull * Math.max(0, 1 - d / 190) * 260;
        m.dx = (m.dx + (ax / d) * push * dt) * 0.97;
        m.dy = (m.dy + (ay / d) * push * dt) * 0.97;
        const k = (m.r / 20) * dpr, glow = 0.35 + 0.65 * Math.abs(Math.sin(now / 1100 + m.p));
        g.setTransform(k, 0, 0, k, (x + m.dx) * dpr, (y + m.dy) * dpr);
        g.globalAlpha = glow * 0.8;
        g.fillStyle = m.p > 3.5 ? '#fffaf0' : '#e2b04a';
        g.fill(star);
      }
    };
    const down = (e: PointerEvent) => {
      Object.assign(touch, { x: e.clientX, y: e.clientY, at: performance.now() });
      burst(e.clientX, e.clientY, 7, 0.45);
    };
    resize();
    addEventListener('resize', resize);
    if (still) {
      const once = () => { color.splice(0, 9, ...tones); drawSilk(t0 + 20000); };
      once();
      addEventListener('hashchange', once);
      return () => { removeEventListener('resize', resize); removeEventListener('hashchange', once); detach(); };
    }
    addEventListener('pointerdown', down);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointerdown', down);
      detach();
    };
  });
</script>

<div class="backdrop" aria-hidden="true"><canvas bind:this={silk}></canvas><canvas bind:this={dust}></canvas></div>
<canvas class="sparks" bind:this={sparks} aria-hidden="true"></canvas>

<style>
  .backdrop { position: fixed; inset: 0; z-index: -1; background: linear-gradient(160deg, #fadfd5, #f1bfb0); view-transition-name: backdrop; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .sparks { position: fixed; z-index: 20; pointer-events: none; view-transition-name: sparks; }
</style>
