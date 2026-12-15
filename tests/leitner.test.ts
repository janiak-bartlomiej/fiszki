import { describe, expect, it } from 'vitest';
import { addDays, plural } from '../src/services/dates';
import { applyAnswer, isDue, nextDueDate } from '../src/services/leitner';
import type { Card } from '../src/types';

const card = (over: Partial<Card> = {}): Card => ({
  id: '1', deckId: 'd', front: 'a', back: 'b', phonetic: '', example: '',
  box: 1, dueDate: '2026-12-15', createdAt: 0, ...over,
});

describe('system Leitnera', () => {
  it('dobra odpowiedź przenosi fiszkę do następnego pudełka', () => {
    expect(applyAnswer(card({ box: 2 }), true, '2026-12-15')).toMatchObject({ box: 3, dueDate: '2026-12-19' });
  });
  it('zła odpowiedź cofa fiszkę do pierwszego pudełka', () => {
    expect(applyAnswer(card({ box: 4 }), false, '2026-12-15')).toMatchObject({ box: 1, dueDate: '2026-12-16' });
  });
  it('nie wychodzi poza ostatnie pudełko', () => {
    expect(applyAnswer(card({ box: 5 }), true, '2026-12-15')).toMatchObject({ box: 5, dueDate: '2026-12-31' });
  });
  it('rozpoznaje fiszki do powtórki, także zaległe', () => {
    expect(isDue(card({ dueDate: '2026-12-10' }), '2026-12-15')).toBe(true);
    expect(isDue(card({ dueDate: '2026-12-16' }), '2026-12-15')).toBe(false);
  });
  it('podaje najbliższy termin', () => {
    expect(nextDueDate([card({ dueDate: '2026-12-20' }), card({ dueDate: '2026-12-17' })])).toBe('2026-12-17');
    expect(nextDueDate([])).toBeNull();
  });
});

describe('daty i odmiana', () => {
  it('przechodzi przez koniec roku i zmianę czasu', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
  });
  it('odmienia rzeczowniki', () => {
    const form = (n: number) => plural(n, 'fiszka', 'fiszki', 'fiszek');
    expect([1, 3, 5, 12, 22].map(form)).toEqual(['1 fiszka', '3 fiszki', '5 fiszek', '12 fiszek', '22 fiszki']);
  });
});
