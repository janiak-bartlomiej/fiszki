import { useState } from 'react';
import { IonButton, IonIcon, IonSpinner } from '@ionic/react';
import { cameraOutline, imageOutline, trashOutline } from 'ionicons/icons';
import { getPhoto, PermissionDeniedError } from '../services/camera';

interface Props {
  photo?: string;
  onChange: (photo: string | undefined) => void;
}

/** Dodawanie zdjęcia do fiszki z aparatu lub galerii. Zdjęcie jest opcjonalne. */
export default function PhotoField({ photo, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const pick = async (from: 'camera' | 'gallery') => {
    setError(undefined);
    setBusy(true);
    try {
      const result = await getPhoto(from);
      if (result) onChange(result);
    } catch (problem) {
      setError(
        problem instanceof PermissionDeniedError
          ? 'Brak zgody na aparat. Możesz wybrać zdjęcie z galerii albo włączyć dostęp w ustawieniach telefonu.'
          : 'Nie udało się dodać zdjęcia. Spróbuj ponownie.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="photo-field">
      <h2>Zdjęcie (opcjonalnie)</h2>
      {photo && <img src={photo} alt="Zdjęcie przypisane do fiszki" />}
      <div className="button-row">
        <IonButton fill="outline" disabled={busy} onClick={() => pick('camera')}>
          {busy ? <IonSpinner slot="start" name="dots" /> : <IonIcon slot="start" icon={cameraOutline} />}
          Aparat
        </IonButton>
        <IonButton fill="outline" disabled={busy} onClick={() => pick('gallery')}>
          <IonIcon slot="start" icon={imageOutline} />
          Galeria
        </IonButton>
        {photo && (
          <IonButton fill="clear" color="danger" onClick={() => onChange(undefined)}>
            <IonIcon slot="start" icon={trashOutline} />
            Usuń
          </IonButton>
        )}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </section>
  );
}
