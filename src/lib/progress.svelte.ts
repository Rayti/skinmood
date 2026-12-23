export const ROOMS = [
  { id: 'recepcja', name: 'Recepcja', route: 'recepcja', enter: 'Wejdź do recepcji' },
  { id: 'konsultacja', name: 'Konsultacja', route: 'mit', enter: 'Wejdź na konsultację' },
  { id: 'gabinet', name: 'Gabinet', route: 'gabinet', enter: 'Wejdź do gabinetu' },
  { id: 'polka', name: 'Półka z kremami', route: 'polka', enter: 'Podejdź do półki' },
  { id: 'taras', name: 'Taras', route: 'taras', enter: 'Wyjdź na taras' },
  { id: 'relaks', name: 'Pokój relaksu', route: 'oddech', enter: 'Wejdź do pokoju relaksu' },
] as const;
export type RoomId = (typeof ROOMS)[number]['id'];

interface Progress {
  companion: string | null;
  done: RoomId[];
  moodBefore: string | null;
  moodAfter: string | null;
  seenMyths: string[];
  bestDrops: number;
}

const KEY = 'skinmood-v1';
const fresh = (): Progress => ({ companion: null, done: [], moodBefore: null, moodAfter: null, seenMyths: [], bestDrops: 0 });

function load(): Progress {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return fresh(); // private mode or damaged data
  }
}

export const progress = $state(load());

export function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* the journey still works, it just will not be remembered */
  }
}

export const glow = () => Math.round((progress.done.length / ROOMS.length) * 100);
export const nextRoom = () => ROOMS.find((r) => !progress.done.includes(r.id));

export function complete(id: RoomId): void {
  if (!progress.done.includes(id)) progress.done.push(id);
  save();
}

/** Starts the journey over, keeping which myth cards were already shown and the best score. */
export function restart(): void {
  Object.assign(progress, fresh(), { seenMyths: [...progress.seenMyths], bestDrops: progress.bestDrops });
  save();
}
