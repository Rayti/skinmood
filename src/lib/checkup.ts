import data from '../content/checkup.json';
import treatments from '../content/treatments.json';

export type Area = 'brwi' | 'rzesy' | 'skora';
export type Last = 'recent' | 'mid' | 'old' | 'never';
export interface Option { text: string; pick: string | null; because?: string }
export interface Suggestion { id: string; because: string; inDays: number; when: string }

export const questionsFor = (area: Area) => data.questions[area] as { q: string; options: Option[] }[];

/** The first question decides; the second one can only break a tie toward the same answer or add to the reason. */
export function suggest(area: Area, last: Last, answers: number[]): Suggestion {
  const [main, extra] = questionsFor(area).map((q, i) => q.options[answers[i]]);
  const id = main.pick!;
  const treatment = treatments.find((t) => t.id === id)!;
  let inDays: number;
  if (last === 'recent') inDays = treatment.weeks * 7;
  else if (last === 'mid') inDays = 14;
  else inDays = 7;
  const when =
    last === 'recent' ? `Za około ${treatment.weeks} ${weeksWord(treatment.weeks)}` :
    last === 'mid' ? 'W ciągu dwóch tygodni' : 'W najbliższym tygodniu';
  const since =
    last === 'recent' ? 'Od ostatniego zabiegu minęło jeszcze niewiele czasu.' :
    last === 'never' ? 'To dobry moment na pierwszą wizytę.' : 'Od ostatniego zabiegu minęło już trochę czasu.';
  const agrees = extra && extra.pick === id ? ' Twoje odpowiedzi dobrze do siebie pasują.' : '';
  return { id, because: `${main.because} ${since}${agrees}`, inDays, when };
}

export function weeksWord(n: number): string {
  if (n === 1) return 'tydzień';
  const d = n % 10, h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'tygodnie' : 'tygodni';
}
