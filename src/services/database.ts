import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Card, Deck, Review } from '../types';
import { today } from './dates';
import { applyAnswer } from './leitner';

// Jedyne miejsce w aplikacji, które rozmawia z bazą IndexedDB.
// Widoki wołają te funkcje i nie wiedzą, gdzie dane leżą.

interface FlashcardsDB extends DBSchema {
  decks: { key: string; value: Deck };
  cards: { key: string; value: Card; indexes: { byDeck: string } };
  reviews: { key: number; value: Review; indexes: { byDeck: string } };
}

let connection: Promise<IDBPDatabase<FlashcardsDB>> | undefined;

function db() {
  connection ??= openDB<FlashcardsDB>('fiszki', 1, {
    upgrade(database) {
      database.createObjectStore('decks', { keyPath: 'id' });
      database.createObjectStore('cards', { keyPath: 'id' }).createIndex('byDeck', 'deckId');
      database
        .createObjectStore('reviews', { keyPath: 'id', autoIncrement: true })
        .createIndex('byDeck', 'deckId');
    },
  }).catch((error) => {
    connection = undefined; // pozwala spróbować ponownie
    throw error;
  });
  return connection;
}

// ---------- Talie ----------

export async function getDecks(): Promise<Deck[]> {
  const decks = await (await db()).getAll('decks');
  return decks.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  return (await db()).get('decks', id);
}

export async function addDeck(name: string, description: string): Promise<Deck> {
  const deck: Deck = {
    id: crypto.randomUUID(),
    name: name.trim(),
    description: description.trim(),
    createdAt: Date.now(),
  };
  await (await db()).add('decks', deck);
  return deck;
}

export async function updateDeck(deck: Deck): Promise<void> {
  await (await db()).put('decks', deck);
}

/** Usuwa talię razem z fiszkami i historią. Transakcja: albo znika wszystko, albo nic. */
export async function deleteDeck(id: string): Promise<void> {
  const tx = (await db()).transaction(['decks', 'cards', 'reviews'], 'readwrite');
  const cardKeys = await tx.objectStore('cards').index('byDeck').getAllKeys(id);
  const reviewKeys = await tx.objectStore('reviews').index('byDeck').getAllKeys(id);
  await Promise.all([
    tx.objectStore('decks').delete(id),
    ...cardKeys.map((key) => tx.objectStore('cards').delete(key)),
    ...reviewKeys.map((key) => tx.objectStore('reviews').delete(key)),
    tx.done,
  ]);
}

// ---------- Fiszki ----------

export async function getAllCards(): Promise<Card[]> {
  return (await db()).getAll('cards');
}

export async function getCards(deckId: string): Promise<Card[]> {
  const cards = await (await db()).getAllFromIndex('cards', 'byDeck', deckId);
  return cards.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getCard(id: string): Promise<Card | undefined> {
  return (await db()).get('cards', id);
}

export type NewCard = Pick<Card, 'deckId' | 'front' | 'back' | 'phonetic' | 'example' | 'photo'>;

let lastCreatedAt = 0;

/** Nowa fiszka trafia do pierwszego pudełka i od razu czeka na naukę. */
export async function addCard(data: NewCard): Promise<Card> {
  // Fiszki dodane w tej samej milisekundzie muszą mieć różny czas, inaczej tracą kolejność.
  lastCreatedAt = Math.max(Date.now(), lastCreatedAt + 1);
  const card: Card = {
    ...data,
    id: crypto.randomUUID(),
    box: 1,
    dueDate: today(),
    createdAt: lastCreatedAt,
  };
  await (await db()).add('cards', card);
  return card;
}

export async function updateCard(card: Card): Promise<void> {
  await (await db()).put('cards', card);
}

export async function deleteCard(id: string): Promise<void> {
  await (await db()).delete('cards', id);
}

// ---------- Nauka ----------

/** Zapisuje odpowiedź: nowy termin fiszki i wpis w historii w jednej transakcji. */
export async function saveAnswer(card: Card, known: boolean): Promise<void> {
  const date = today();
  const tx = (await db()).transaction(['cards', 'reviews'], 'readwrite');
  await Promise.all([
    tx.objectStore('cards').put(applyAnswer(card, known, date)),
    tx.objectStore('reviews').add({ cardId: card.id, deckId: card.deckId, date, known }),
    tx.done,
  ]);
}

export async function getReviews(): Promise<Review[]> {
  return (await db()).getAll('reviews');
}
