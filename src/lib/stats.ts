import config from '../content/config.json';

declare global {
  interface Window {
    goatcounter?: { count?: (v: { path: string; event?: boolean }) => void; no_onload?: boolean };
  }
}

const queue: string[] = [];
const send = (path: string) => window.goatcounter?.count?.({ path, event: true });

/** Loads GoatCounter only when a site code is set in content/config.json. No cookies. */
export function startStats(): void {
  if (!config.goatcounter || !import.meta.env.PROD) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${config.goatcounter}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(send);
  document.head.append(s);
}

export function track(event: string): void {
  if (!config.goatcounter || !import.meta.env.PROD) return;
  if (window.goatcounter?.count) send(event);
  else queue.push(event);
}
