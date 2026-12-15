import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import * as db from '../src/services/database';

const data = { front: 'delay', back: 'opóźnienie', phonetic: '', example: '' };

it('wykonuje pełny CRUD na fiszkach', async () => {
  const deck = await db.addDeck(' Podróże ', '');
  expect(deck.name).toBe('Podróże');
  const card = await db.addCard({ ...data, deckId: deck.id });
  await db.updateCard({ ...card, back: 'zwłoka' });
  expect((await db.getCard(card.id))?.back).toBe('zwłoka');
  await db.deleteCard(card.id);
  expect(await db.getCards(deck.id)).toEqual([]);
});

it('usunięcie talii usuwa jej fiszki i historię, a innych nie rusza', async () => {
  const first = await db.addDeck('Pierwsza', '');
  const second = await db.addDeck('Druga', '');
  const card = await db.addCard({ ...data, deckId: first.id });
  await db.addCard({ ...data, deckId: second.id });
  await db.saveAnswer(card, true);
  expect((await db.getCard(card.id))?.box).toBe(2);
  expect(await db.getReviews()).toHaveLength(1);

  await db.deleteDeck(first.id);
  expect(await db.getCards(first.id)).toEqual([]);
  expect(await db.getReviews()).toEqual([]);
  expect(await db.getCards(second.id)).toHaveLength(1);
});

it('zachowuje kolejność fiszek dodanych jedna po drugiej', async () => {
  const deck = await db.addDeck('Kolejność', '');
  const words = Array.from({ length: 20 }, (_, i) => `słowo ${i}`);
  for (const front of words) await db.addCard({ ...data, front, deckId: deck.id });
  expect((await db.getCards(deck.id)).map((card) => card.front)).toEqual(words);
});
