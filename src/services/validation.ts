import type { Card } from '../types';

export interface CardFormValues {
  front: string;
  back: string;
  phonetic: string;
  example: string;
}

/** Komunikaty o błędach przypisane do pól; pusty obiekt = formularz poprawny. */
export type FormErrors<T> = Partial<Record<keyof T, string>>;

const normalize = (text: string) => text.trim().toLowerCase();

export function validateCard(values: CardFormValues, otherCards: Card[]): FormErrors<CardFormValues> {
  const errors: FormErrors<CardFormValues> = {};
  if (!values.front.trim()) errors.front = 'Wpisz słowo lub zwrot po angielsku.';
  else if (values.front.trim().length > 100) errors.front = 'Maksymalnie 100 znaków.';
  else if (otherCards.some((card) => normalize(card.front) === normalize(values.front)))
    errors.front = 'Taka fiszka już jest w tej talii.';

  if (!values.back.trim()) errors.back = 'Wpisz tłumaczenie.';
  else if (values.back.trim().length > 100) errors.back = 'Maksymalnie 100 znaków.';

  if (values.example.trim().length > 300) errors.example = 'Maksymalnie 300 znaków.';
  return errors;
}

export function validateDeckName(name: string, otherNames: string[]): string | undefined {
  if (name.trim().length < 2) return 'Nazwa musi mieć co najmniej 2 znaki.';
  if (name.trim().length > 40) return 'Maksymalnie 40 znaków.';
  if (otherNames.some((other) => normalize(other) === normalize(name))) return 'Masz już talię o tej nazwie.';
  return undefined;
}
