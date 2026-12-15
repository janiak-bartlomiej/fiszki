import type { Card, Review } from '../types';
import { addDays } from './dates';
import { MAX_BOX } from './leitner';

export interface DayStat {
  date: string;
  known: number;
  unknown: number;
}

/** Liczba odpowiedzi w każdym z ostatnich `days` dni (od najstarszego). */
export function reviewsPerDay(reviews: Review[], todayKey: string, days = 7): DayStat[] {
  const result: DayStat[] = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const date = addDays(todayKey, -offset);
    const ofDay = reviews.filter((review) => review.date === date);
    const known = ofDay.filter((review) => review.known).length;
    result.push({ date, known, unknown: ofDay.length - known });
  }
  return result;
}

/** Ile dni z rzędu użytkownik się uczył. Dzisiejszy dzień bez nauki nie przerywa serii. */
export function streak(reviews: Review[], todayKey: string): number {
  const studied = new Set(reviews.map((review) => review.date));
  let day = studied.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let count = 0;
  while (studied.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** Procent dobrych odpowiedzi albo null, gdy nie ma jeszcze żadnej. */
export function accuracy(reviews: Review[]): number | null {
  if (reviews.length === 0) return null;
  return Math.round((reviews.filter((review) => review.known).length / reviews.length) * 100);
}

/** Liczba fiszek w kolejnych pudełkach 1–5. */
export function cardsPerBox(cards: Card[]): number[] {
  return Array.from({ length: MAX_BOX }, (_, i) => cards.filter((card) => card.box === i + 1).length);
}
