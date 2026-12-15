import type { Card } from '../types';

/** Kartka z fiszką. Dotknięcie odsłania tłumaczenie. */
export default function Flashcard({ card, revealed, onReveal }: { card: Card; revealed: boolean; onReveal: () => void }) {
  return (
    <button type="button" className="flashcard" onClick={onReveal} disabled={revealed}>
      <span className="flashcard-head">
        <span className="flashcard-front" lang="en">{card.front}</span>
        {card.phonetic && <span className="flashcard-phonetic">{card.phonetic}</span>}
      </span>
      <span className="flashcard-body">
        {revealed ? (
          <>
            <span className="flashcard-back">{card.back}</span>
            {card.photo && <img src={card.photo} alt="" />}
            {card.example && <span className="flashcard-example" lang="en">{card.example}</span>}
          </>
        ) : (
          <span className="flashcard-hint">Dotknij, żeby zobaczyć tłumaczenie</span>
        )}
      </span>
    </button>
  );
}
