import { describe, expect, it } from 'vitest';
import { parseEntries } from '../src/services/dictionary';
import { accuracy, cardsPerBox, reviewsPerDay, streak } from '../src/services/stats';
import { validateCard, validateDeckName } from '../src/services/validation';
import type { Card, Review } from '../src/types';

const review = (date: string, known = true): Review => ({ cardId: 'c', deckId: 'd', date, known });

describe('walidacja', () => {
  const values = { front: 'delay', back: 'opóźnienie', phonetic: '', example: '' };
  it('przepuszcza poprawną fiszkę', () => expect(validateCard(values, [])).toEqual({}));
  it('wymaga obu stron', () => {
    expect(Object.keys(validateCard({ ...values, front: ' ', back: '' }, []))).toEqual(['front', 'back']);
  });
  it('wykrywa duplikat bez względu na wielkość liter', () => {
    expect(validateCard({ ...values, front: ' Delay ' }, [{ front: 'delay' } as Card]).front).toBeTruthy();
  });
  it('sprawdza nazwę talii', () => {
    expect(validateDeckName('A', [])).toBeTruthy();
    expect(validateDeckName('Praca', ['praca'])).toBeTruthy();
    expect(validateDeckName('Praca', ['Dom'])).toBeUndefined();
  });
});

describe('statystyki', () => {
  const today = '2026-12-15';
  it('liczy serię dni, nie karząc za dzień, który jeszcze trwa', () => {
    expect(streak([review('2026-12-14'), review('2026-12-13'), review('2026-12-11')], today)).toBe(2);
    expect(streak([], today)).toBe(0);
  });
  it('grupuje odpowiedzi według dni', () => {
    const days = reviewsPerDay([review(today), review(today, false)], today);
    expect(days).toHaveLength(7);
    expect(days[6]).toEqual({ date: today, known: 1, unknown: 1 });
  });
  it('liczy skuteczność i pudełka', () => {
    expect(accuracy([review(today), review(today), review(today, false)])).toBe(67);
    expect(accuracy([])).toBeNull();
    expect(cardsPerBox([{ box: 1 }, { box: 1 }, { box: 5 }] as Card[])).toEqual([2, 0, 0, 0, 1]);
  });
});

describe('odpowiedź słownika', () => {
  it('bierze pierwszą dostępną wymowę i przykład', () => {
    const data = [{ phonetics: [{}, { text: '/dɪˈleɪ/' }], meanings: [{ definitions: [{}, { example: 'A long delay.' }] }] }];
    expect(parseEntries(data)).toEqual({ phonetic: '/dɪˈleɪ/', example: 'A long delay.' });
  });
  it('nie wywraca się na nieoczekiwanych danych', () => {
    expect(parseEntries({ title: 'error' })).toEqual({ phonetic: '', example: '' });
  });
});
