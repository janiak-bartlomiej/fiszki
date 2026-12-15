import { useState } from 'react';
import { IonButton, IonIcon, IonSearchbar, useIonAlert } from '@ionic/react';
import { addOutline, createOutline, shareSocialOutline, trashOutline } from 'ionicons/icons';
import { useNavigate, useParams } from 'react-router-dom';
import DeckFormModal from '../components/DeckFormModal';
import Page from '../components/Page';
import { Empty, LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { useMessage } from '../hooks/useMessage';
import { deleteDeck, getCards, getDeck } from '../services/database';
import { formatDate, plural, today } from '../services/dates';
import { isDue, nextDueDate } from '../services/leitner';
import { shareDeck } from '../services/shareDeck';

export default function DeckPage() {
  const { deckId = '' } = useParams();
  const navigate = useNavigate();
  const showMessage = useMessage();
  const [confirm] = useIonAlert();
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { data, failed, loading, reload } = useLoad(async () => {
    const [deck, cards] = await Promise.all([getDeck(deckId), getCards(deckId)]);
    return { deck, cards };
  });

  const deck = data?.deck;
  const cards = data?.cards ?? [];
  const due = cards.filter((card) => isDue(card, today())).length;
  const next = nextDueDate(cards);
  const phrase = query.trim().toLowerCase();
  const visible = cards.filter((card) => `${card.front} ${card.back}`.toLowerCase().includes(phrase));

  const share = async () => {
    if (!deck) return;
    try {
      if ((await shareDeck(deck, cards)) === 'copied') showMessage('Skopiowano talię do schowka.');
    } catch {
      showMessage('Nie udało się udostępnić talii.');
    }
  };

  const remove = () =>
    confirm({
      header: 'Usunąć talię?',
      message: `„${deck?.name}” zniknie razem z fiszkami i historią nauki. Tego nie da się cofnąć.`,
      buttons: [
        { text: 'Anuluj', role: 'cancel' },
        {
          text: 'Usuń talię',
          role: 'destructive',
          handler: async () => {
            try {
              await deleteDeck(deckId);
              navigate('/talie', { replace: true });
            } catch {
              showMessage('Nie udało się usunąć talii.');
            }
          },
        },
      ],
    });

  return (
    <Page
      title={deck?.name ?? 'Talia'}
      backHref="/talie"
      actions={
        deck && (
          <>
            <IonButton onClick={share} disabled={cards.length === 0} aria-label="Udostępnij talię">
              <IonIcon slot="icon-only" icon={shareSocialOutline} />
            </IonButton>
            <IonButton onClick={() => setFormOpen(true)} aria-label="Edytuj talię">
              <IonIcon slot="icon-only" icon={createOutline} />
            </IonButton>
            <IonButton onClick={remove} aria-label="Usuń talię">
              <IonIcon slot="icon-only" icon={trashOutline} />
            </IonButton>
          </>
        )
      }
    >
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {data && !deck && <Empty title="Nie ma takiej talii" text="Mogła zostać usunięta. Wróć do listy talii." />}
      {deck && cards.length === 0 && (
        <Empty title="Ta talia jest pusta" text="Dodaj pierwszą fiszkę, żeby zacząć naukę.">
          <IonButton onClick={() => navigate(`/talie/${deckId}/fiszka/nowa`)}>Dodaj fiszkę</IonButton>
        </Empty>
      )}
      {deck && cards.length > 0 && (
        <>
          <div className="button-row fill">
            <IonButton disabled={due === 0} onClick={() => navigate(`/talie/${deckId}/nauka`)}>
              {due > 0 ? `Ucz się (${due})` : 'Na dziś gotowe'}
            </IonButton>
            <IonButton fill="outline" onClick={() => navigate(`/talie/${deckId}/fiszka/nowa`)}>
              <IonIcon slot="start" icon={addOutline} />
              Dodaj fiszkę
            </IonButton>
          </div>
          {due === 0 && next && <p className="muted">Następna powtórka: {formatDate(next)}.</p>}
          <IonSearchbar
            placeholder="Szukaj w talii"
            value={query}
            onIonInput={(e) => setQuery(e.detail.value ?? '')}
          />
          {visible.length === 0 ? (
            <p className="muted">Żadna fiszka nie pasuje do „{query}”.</p>
          ) : (
            <>
              <p className="muted">{plural(visible.length, 'fiszka', 'fiszki', 'fiszek')}</p>
              <ul className="card-list">
                {visible.map((card) => (
                  <li key={card.id}>
                    <button type="button" onClick={() => navigate(`/talie/${deckId}/fiszka/${card.id}`)}>
                      {card.photo && <img src={card.photo} alt="" />}
                      <span className="card-text">
                        <span className="card-front" lang="en">{card.front}</span>
                        <span className="muted">{card.back}</span>
                      </span>
                      <span className="box-tag" aria-label={`Pudełko ${card.box} z 5`}>{card.box}/5</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
      <DeckFormModal isOpen={formOpen} deck={deck} onClose={() => setFormOpen(false)} onSaved={reload} />
    </Page>
  );
}
