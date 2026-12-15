import { useRef, useState } from 'react';
import { IonButton, IonProgressBar } from '@ionic/react';
import { useNavigate, useParams } from 'react-router-dom';
import Flashcard from '../components/Flashcard';
import Page from '../components/Page';
import { Empty, LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { useMessage } from '../hooks/useMessage';
import { getCards, saveAnswer } from '../services/database';
import { plural, today } from '../services/dates';
import { vibrateForAnswer } from '../services/haptics';
import { isDue } from '../services/leitner';
import type { Card } from '../types';

export default function StudyPage() {
  const { deckId = '' } = useParams();
  const navigate = useNavigate();
  const showMessage = useMessage();
  const [queue, setQueue] = useState<Card[]>([]); // pierwsza fiszka = ta na ekranie
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [missed, setMissed] = useState(0);
  const answered = useRef(new Set<string>());

  const { data: total, failed, loading, reload } = useLoad(async () => {
    const due = (await getCards(deckId)).filter((card) => isDue(card, today()));
    setQueue(due);
    setRevealed(false);
    setMissed(0);
    answered.current.clear();
    return due.length;
  });

  const current = queue[0];

  const answer = async (known: boolean) => {
    setSaving(true);
    try {
      // O terminie powtórki decyduje tylko pierwsza odpowiedź. Fiszka, której
      // ktoś nie umiał, wraca na koniec kolejki już wyłącznie do utrwalenia.
      if (!answered.current.has(current.id)) {
        await saveAnswer(current, known);
        answered.current.add(current.id);
        if (!known) setMissed((count) => count + 1);
      }
      void vibrateForAnswer(known);
      setQueue(([first, ...rest]) => (known ? rest : [...rest, first]));
      setRevealed(false);
    } catch {
      showMessage('Nie udało się zapisać odpowiedzi. Spróbuj ponownie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title="Nauka" backHref={`/talie/${deckId}`}>
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {total === 0 && <Empty title="Na dziś nic nie ma" text="Wróć, gdy fiszki będą gotowe do powtórki." />}
      {total !== undefined && total > 0 && !current && (
        <Empty
          title="Koniec na dziś"
          text={`Za pierwszym razem: ${total - missed} z ${total}.${missed > 0 ? ' Pozostałe wrócą jutro.' : ''}`}
        >
          <IonButton onClick={() => navigate(-1)}>Wróć do talii</IonButton>
        </Empty>
      )}
      {total !== undefined && current && (
        <div className="study">
          <IonProgressBar value={(total - queue.length) / total} aria-label="Postęp nauki" />
          <p className="muted">Zostało: {plural(queue.length, 'fiszka', 'fiszki', 'fiszek')}</p>
          <Flashcard key={`${current.id}-${queue.length}`} card={current} revealed={revealed} onReveal={() => setRevealed(true)} />
          <div className="button-row fill">
            {revealed ? (
              <>
                <IonButton color="danger" fill="outline" disabled={saving} onClick={() => answer(false)}>
                  Nie umiem
                </IonButton>
                <IonButton color="success" disabled={saving} onClick={() => answer(true)}>
                  Umiem
                </IonButton>
              </>
            ) : (
              <IonButton onClick={() => setRevealed(true)}>Pokaż tłumaczenie</IonButton>
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
