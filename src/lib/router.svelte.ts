import { flushSync } from 'svelte';
import { calmMotion } from './sparks';
import { play } from './sound.svelte';

const read = () => {
  const [name = '', arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  return { name, arg };
};

export const route = $state(read());

const ROOM_SCREENS = ['recepcja', 'mit', 'gabinet', 'polka', 'taras', 'oddech'];

/** Sets the point of the screen the camera flies into, given in window coordinates. */
export function aimCamera(x: number, y: number): void {
  const screen = document.querySelector('.screen')!.getBoundingClientRect();
  document.documentElement.style.setProperty('--cam', `${x - screen.left}px ${y - screen.top}px`);
}

addEventListener('hashchange', () => {
  const to = read();
  const show = () => {
    flushSync(() => Object.assign(route, to));
    scrollTo(0, 0);
  };
  if (to.name === route.name || !document.startViewTransition || calmMotion()) return show();
  // From the map the camera flies into the room; back on the map it flies out again.
  document.documentElement.dataset.move =
    route.name === 'mapa' && ROOM_SCREENS.includes(to.name) ? 'into' : to.name === 'mapa' ? 'out' : 'soft';
  play('swish');
  document.startViewTransition(show);
});

export const go = (path: string) => {
  location.hash = `/${path}`;
};
