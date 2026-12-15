import { useState, type FormEvent } from 'react';
import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonModal, IonTitle, IonToolbar } from '@ionic/react';
import { addDeck, getDecks, updateDeck } from '../services/database';
import { validateDeckName } from '../services/validation';
import { useMessage } from '../hooks/useMessage';
import type { Deck } from '../types';

interface Props {
  isOpen: boolean;
  deck?: Deck; // podana = edycja, brak = nowa talia
  onClose: () => void;
  onSaved: () => void;
}

export default function DeckFormModal({ isOpen, deck, onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const showMessage = useMessage();

  const reset = () => {
    setName(deck?.name ?? '');
    setDescription(deck?.description ?? '');
    setError(undefined);
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const others = (await getDecks()).filter((other) => other.id !== deck?.id);
      const problem = validateDeckName(name, others.map((other) => other.name));
      setError(problem);
      if (problem) return;
      if (deck) await updateDeck({ ...deck, name: name.trim(), description: description.trim() });
      else await addDeck(name, description);
      onSaved();
      onClose();
    } catch {
      showMessage('Nie udało się zapisać talii. Spróbuj ponownie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonModal isOpen={isOpen} onWillPresent={reset} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{deck ? 'Edytuj talię' : 'Nowa talia'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Anuluj</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <form className="page form" onSubmit={save} noValidate>
          <IonInput
            className={error ? 'ion-invalid ion-touched' : ''}
            label="Nazwa talii"
            labelPlacement="stacked"
            fill="outline"
            placeholder="np. Praca"
            value={name}
            errorText={error}
            onIonInput={(e) => {
              setName(e.detail.value ?? '');
              setError(undefined);
            }}
          />
          <IonInput
            label="Opis (opcjonalnie)"
            labelPlacement="stacked"
            fill="outline"
            maxlength={80}
            value={description}
            onIonInput={(e) => setDescription(e.detail.value ?? '')}
          />
          <IonButton type="submit" expand="block" disabled={saving}>
            {saving ? 'Zapisuję…' : 'Zapisz talię'}
          </IonButton>
        </form>
      </IonContent>
    </IonModal>
  );
}
