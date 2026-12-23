import { describe, expect, it } from 'vitest';
import { questionsFor, suggest, weeksWord, type Area, type Last } from '../src/lib/checkup';
import { calendarFile } from '../src/lib/ics';
import { EMPTY, neighbours, shuffled, slide, solved } from '../src/lib/puzzle';
import treatments from '../src/content/treatments.json';
import myths from '../src/content/myths.json';
import memory from '../src/content/memory.json';

const ids = treatments.map((t) => t.id);

describe('check-up', () => {
  it('suggests a treatment of the chosen area for every combination', () => {
    for (const area of ['brwi', 'rzesy', 'skora'] as Area[])
      for (const last of ['recent', 'mid', 'old', 'never'] as Last[]) {
        const [a, b] = questionsFor(area);
        a.options.forEach((_, i) =>
          b.options.forEach((_, j) => {
            const s = suggest(area, last, [i, j]);
            expect(treatments.find((t) => t.id === s.id)?.area).toBe(area);
            expect(s.inDays).toBeGreaterThan(0);
            expect(s.because).not.toContain('undefined');
          }),
        );
      }
  });
  it('declines Polish weeks', () => {
    expect([1, 3, 4, 7, 12, 22].map(weeksWord)).toEqual(['tydzień', 'tygodnie', 'tygodnie', 'tygodni', 'tygodni', 'tygodnie']);
  });
});

describe('content', () => {
  it('links only to existing treatments', () => {
    for (const item of [...myths, ...memory]) expect(ids).toContain(item.treatment);
  });
});

describe('calendar', () => {
  it('makes an all-day event on the right date', () => {
    const file = calendarFile('Zabieg nawilżający', 14, new Date(2026, 11, 23));
    expect(file).toContain('DTSTART;VALUE=DATE:20270106');
    expect(file).toContain('DTEND;VALUE=DATE:20270107');
  });
});

describe('puzzle', () => {
  it('shuffles into an unsolved board that keeps every tile', () => {
    for (let i = 0; i < 50; i++) {
      const board = shuffled();
      expect(solved(board)).toBe(false);
      expect([...board].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    }
  });
  it('moves only tiles next to the gap', () => {
    const board = [0, 1, 2, 3, 4, 5, 6, 7, EMPTY];
    expect(slide(board, 0)).toBe(board);
    expect(slide(board, neighbours(8)[0])[8]).not.toBe(EMPTY);
  });
});
