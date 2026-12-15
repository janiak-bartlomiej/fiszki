const API_URL = import.meta.env.VITE_DICTIONARY_API_URL || 'https://api.dictionaryapi.dev/api/v2/entries/en';
const TIMEOUT_MS = 8000;

export interface DictionaryResult {
  phonetic: string;
  example: string;
}

/** Błąd z komunikatem, który można wprost pokazać użytkownikowi. */
export class DictionaryError extends Error {}

/** Pobiera wymowę i przykładowe zdanie z publicznego API (bez klucza). */
export async function lookUp(word: string): Promise<DictionaryResult> {
  if (!navigator.onLine) throw new DictionaryError('Brak internetu. Wymowę i przykład możesz wpisać ręcznie.');

  let response: Response;
  try {
    response = await fetch(`${API_URL}/${encodeURIComponent(word.trim().toLowerCase())}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new DictionaryError('Nie udało się połączyć ze słownikiem. Spróbuj ponownie za chwilę.');
  }
  if (response.status === 404) throw new DictionaryError(`Słownik nie zna hasła „${word.trim()}”.`);
  if (!response.ok) throw new DictionaryError('Słownik chwilowo nie działa. Spróbuj ponownie później.');

  const result = parseEntries(await response.json().catch(() => null));
  if (!result.phonetic && !result.example)
    throw new DictionaryError('Słownik nie ma wymowy ani przykładu dla tego hasła.');
  return result;
}

interface ApiEntry {
  phonetic?: string;
  phonetics?: { text?: string }[];
  meanings?: { definitions?: { example?: string }[] }[];
}

/** Wyciąga pierwszą dostępną wymowę i pierwszy dostępny przykład. */
export function parseEntries(data: unknown): DictionaryResult {
  const entries = Array.isArray(data) ? (data as ApiEntry[]) : [];
  const phonetic = entries.flatMap((e) => [e.phonetic, ...(e.phonetics ?? []).map((p) => p.text)]).find(Boolean);
  const example = entries
    .flatMap((e) => e.meanings ?? [])
    .flatMap((m) => m.definitions ?? [])
    .map((d) => d.example)
    .find(Boolean);
  return { phonetic: phonetic ?? '', example: example ?? '' };
}
