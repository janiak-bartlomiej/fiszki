import type { DayStat } from '../services/stats';
import { plural } from '../services/dates';

const weekday = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pl-PL', { weekday: 'short' });
};

/** Słupki z liczbą odpowiedzi w ostatnich dniach. Zwykły HTML i CSS, bez biblioteki. */
export function WeekChart({ days }: { days: DayStat[] }) {
  const highest = Math.max(1, ...days.map((day) => day.known + day.unknown));
  return (
    <>
      <ol className="week-chart">
        {days.map((day) => {
          const sum = day.known + day.unknown;
          return (
            <li key={day.date}>
              <span className="week-value">{sum || ''}</span>
              <span className="week-bar">
                <span className="bar-unknown" style={{ height: `${(day.unknown / highest) * 100}%` }} />
                <span className="bar-known" style={{ height: `${(day.known / highest) * 100}%` }} />
              </span>
              <span className="week-day">{weekday(day.date)}</span>
            </li>
          );
        })}
      </ol>
      <p className="legend">
        <span className="dot-known" /> Umiem <span className="dot-unknown" /> Nie umiem
      </p>
    </>
  );
}

/** Ile fiszek leży w każdym pudełku systemu Leitnera. */
export function BoxChart({ counts }: { counts: number[] }) {
  const highest = Math.max(1, ...counts);
  return (
    <ol className="box-chart">
      {counts.map((count, index) => (
        <li key={index}>
          <span>Pudełko {index + 1}</span>
          <span className="box-track">
            <span style={{ width: `${(count / highest) * 100}%` }} />
          </span>
          <span aria-label={plural(count, 'fiszka', 'fiszki', 'fiszek')}>{count}</span>
        </li>
      ))}
    </ol>
  );
}
