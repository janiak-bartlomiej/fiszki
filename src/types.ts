/** Talia – zbiór fiszek na jeden temat. */
export interface Deck {
  id: string;
  name: string;
  description: string;
  createdAt: number;
}

/** Fiszka. `box` i `dueDate` służą do planowania powtórek (services/leitner.ts). */
export interface Card {
  id: string;
  deckId: string;
  front: string; // po angielsku
  back: string; // po polsku
  phonetic: string;
  example: string;
  photo?: string; // zdjęcie jako data URL
  box: number; // pudełko 1–5
  dueDate: string; // dzień następnej powtórki, RRRR-MM-DD
  createdAt: number;
}

/** Pojedyncza odpowiedź udzielona podczas nauki – źródło danych do statystyk. */
export interface Review {
  id?: number;
  cardId: string;
  deckId: string;
  date: string;
  known: boolean;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemeMode;
  reminderEnabled: boolean;
  reminderTime: string; // GG:MM
}
