import { useState } from 'react';
import { IonButton, IonIcon } from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import DeckFormModal from '../components/DeckFormModal';
import Page from '../components/Page';
import { Empty, LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { useMessage } from '../hooks/useMessage';
import { getAllCards, getDecks } from '../services/database';
import { plural, today } from '../services/dates';
import { isDue } from '../services/leitner';
import { addSampleDeck } from '../services/sampleDeck';

/** Łączy talie z liczbą wszystkich fiszek i fiszek na dziś. */
async function loadDecks() {
  const [decks, cards] = await Promise.all([getDecks(), getAllCards()]);
  return decks.map((deck) => {
    const own = cards.filter((card) => card.deckId === deck.id);
    return { deck, total: own.length, due: own.filter((card) => isDue(card, today())).length };
  });
}

export default function DecksPage() {
  const navigate = useNavigate();
  const showMessage = useMessage();
  const { data, failed, loading, reload } = useLoad(loadDecks);
  const [formOpen, setFormOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const loadSample = async () => {
    setAdding(true);
    try {
      await addSampleDeck();
      await reload();
    } catch {
      showMessage('Nie udało się dodać przykładowej talii.');
    } finally {
      setAdding(false);
    }
  };

  const dueTotal = data?.reduce((sum, item) => sum + item.due, 0) ?? 0;

  return (
    <Page
      title="Moje talie"
      actions={
        <IonButton onClick={() => setFormOpen(true)} aria-label="Dodaj talię">
          <IonIcon slot="icon-only" icon={addOutline} />
        </IonButton>
      }
    >
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {data?.length === 0 && (
        <Empty title="Nie masz jeszcze żadnej talii" text="Utwórz własną albo zacznij od dziesięciu zwrotów o podróżach.">
          <IonButton onClick={() => setFormOpen(true)}>Utwórz talię</IonButton>
          <IonButton fill="clear" disabled={adding} onClick={loadSample}>
            {adding ? 'Dodaję…' : 'Dodaj przykładową talię'}
          </IonButton>
        </Empty>
      )}
      {data && data.length > 0 && (
        <>
          <p className="lead">
            {dueTotal > 0
              ? `Na dziś: ${plural(dueTotal, 'fiszka', 'fiszki', 'fiszek')} do powtórki.`
              : 'Na dziś wszystko powtórzone.'}
          </p>
          <ul className="deck-list">
            {data.map(({ deck, total, due }) => (
              <li key={deck.id}>
                <button type="button" className="deck-card" onClick={() => navigate(`/talie/${deck.id}`)}>
                  <span className="deck-name">{deck.name}</span>
                  {deck.description && <span className="muted">{deck.description}</span>}
                  <span className="deck-meta">
                    {plural(total, 'fiszka', 'fiszki', 'fiszek')}
                    {due > 0 && <strong>{due} na dziś</strong>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <DeckFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} onSaved={reload} />
    </Page>
  );
}
