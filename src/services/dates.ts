// Daty trzymamy jako tekst RRRR-MM-DD w czasie lokalnym. Takie napisy można
// porównywać operatorami < i >, a zmiana strefy czasowej nie przesuwa dnia.

export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function today(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  return toDateKey(new Date(year, month - 1, day + days));
}

export function formatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
}

/** Odmiana słowa przy liczbie: plural(5, 'fiszka', 'fiszki', 'fiszek') → "5 fiszek". */
export function plural(count: number, one: string, few: string, many: string): string {
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  if (count === 1) return `${count} ${one}`;
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}
