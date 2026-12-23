import { burst, confetti } from './sparks';
import { play } from './sound.svelte';

/** A finished room: chimes, paper cannons and a burst of gold. */
export function celebrate(big = false): void {
  play('win');
  navigator.vibrate?.([30, 60, 30]);
  confetti(big ? 150 : 80);
  burst(innerWidth / 2, innerHeight * 0.38, 26, 1.7);
}
