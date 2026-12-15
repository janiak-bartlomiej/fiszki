import { Share } from '@capacitor/share';
import type { Card, Deck } from '../types';

export function deckToText(deck: Deck, cards: Card[]): string {
  return [deck.name, '', ...cards.map((card) => `${card.front} – ${card.back}`)].join('\n');
}

/** Udostępnia talię przez systemowe menu; gdy go brak, kopiuje tekst do schowka. */
export async function shareDeck(deck: Deck, cards: Card[]): Promise<'shared' | 'copied' | 'cancelled'> {
  const text = deckToText(deck, cards);
  if (!(await Share.canShare()).value) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }
  try {
    await Share.share({ title: deck.name, text, dialogTitle: 'Udostępnij talię' });
    return 'shared';
  } catch (error) {
    if (/cancel|abort/i.test(String(error))) return 'cancelled';
    throw error;
  }
}
