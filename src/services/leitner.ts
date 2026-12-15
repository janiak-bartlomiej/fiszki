import type { Card } from '../types';
import { addDays } from './dates';

// System Leitnera: fiszka leży w jednym z pięciu pudełek. Dobra odpowiedź
// przenosi ją do następnego pudełka (dłuższa przerwa), zła – do pierwszego.

export const MAX_BOX = 5;

/** Po ilu dniach wraca fiszka z danego pudełka. */
const INTERVALS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };

export function applyAnswer(card: Card, known: boolean, todayKey: string): Card {
  const box = known ? Math.min(card.box + 1, MAX_BOX) : 1;
  return { ...card, box, dueDate: addDays(todayKey, INTERVALS[box]) };
}

export function isDue(card: Card, todayKey: string): boolean {
  return card.dueDate <= todayKey;
}

/** Najbliższy dzień powtórki w talii albo null, gdy talia jest pusta. */
export function nextDueDate(cards: Card[]): string | null {
  if (cards.length === 0) return null;
  return cards.map((card) => card.dueDate).sort()[0];
}
