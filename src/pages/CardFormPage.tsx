import { useState, type FormEvent } from 'react';
import { IonButton, IonIcon, IonInput, IonSpinner, IonTextarea, useIonAlert } from '@ionic/react';
import { searchOutline } from 'ionicons/icons';
import { useNavigate, useParams } from 'react-router-dom';
import Page from '../components/Page';
import PhotoField from '../components/PhotoField';
import { Empty, LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { useMessage } from '../hooks/useMessage';
import { addCard, deleteCard, getCard, getCards, getDeck, updateCard } from '../services/database';
import { DictionaryError, lookUp } from '../services/dictionary';
import { validateCard, type CardFormValues, type FormErrors } from '../services/validation';

const EMPTY: CardFormValues = { front: '', back: '', phonetic: '', example: '' };

/** Formularz fiszki. Adres /fiszka/nowa dodaje, /fiszka/:id edytuje. */
export default function CardFormPage() {
  const { deckId = '', cardId = '' } = useParams();
  const isNew = cardId === 'nowa';
  const navigate = useNavigate();
  const showMessage = useMessage();
  const [confirm] = useIonAlert();

  const [values, setValues] = useState<CardFormValues>(EMPTY);
  const [photo, setPhoto] = useState<string>();
  const [errors, setErrors] = useState<FormErrors<CardFormValues>>({});
  const [saving, setSaving] = useState(false);
  const [searching, setSearching] = useState(false);

  const { data, failed, loading, reload } = useLoad(async () => {
    const [deck, card] = await Promise.all([getDeck(deckId), isNew ? undefined : getCard(cardId)]);
    if (card) {
      setValues({ front: card.front, back: card.back, phonetic: card.phonetic, example: card.example });
      setPhoto(card.photo);
    }
    return { card, exists: Boolean(deck && (isNew || card)) };
  });

  const change = (field: keyof CardFormValues) => (event: CustomEvent<{ value?: string | null }>) => {
    const value = event.detail.value ?? '';
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const fillFromDictionary = async () => {
    if (!values.front.trim()) {
      setErrors((current) => ({ ...current, front: 'Najpierw wpisz słowo po angielsku.' }));
      return;
    }
    setSearching(true);
    try {
      const found = await lookUp(values.front);
      // Nie nadpisujemy tego, co użytkownik wpisał sam.
      setValues((current) => ({
        ...current,
        phonetic: current.phonetic || found.phonetic,
        example: current.example || found.example,
      }));
    } catch (error) {
      showMessage(error instanceof DictionaryError ? error.message : 'Nie udało się użyć słownika.');
    } finally {
      setSearching(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const others = (await getCards(deckId)).filter((card) => card.id !== cardId);
      const problems = validateCard(values, others);
      setErrors(problems);
      if (Object.keys(problems).length > 0) return;

      const content = {
        front: values.front.trim(),
        back: values.back.trim(),
        phonetic: values.phonetic.trim(),
        example: values.example.trim(),
        photo,
      };
      if (data?.card) {
        await updateCard({ ...data.card, ...content });
        navigate(-1);
      } else {
        await addCard({ deckId, ...content });
        // Zostajemy na formularzu: słówka zwykle dodaje się seriami.
        setValues(EMPTY);
        setPhoto(undefined);
        showMessage(`Dodano „${content.front}”. Możesz wpisać następną fiszkę.`);
      }
    } catch {
      showMessage('Nie udało się zapisać fiszki. Spróbuj ponownie.');
    } finally {
      setSaving(false);
    }
  };

  const remove = () =>
    confirm({
      header: 'Usunąć fiszkę?',
      message: `„${data?.card?.front}” zniknie z talii.`,
      buttons: [
        { text: 'Anuluj', role: 'cancel' },
        {
          text: 'Usuń fiszkę',
          role: 'destructive',
          handler: async () => {
            try {
              await deleteCard(cardId);
              navigate(-1);
            } catch {
              showMessage('Nie udało się usunąć fiszki.');
            }
          },
        },
      ],
    });

  const invalid = (field: keyof CardFormValues) => (errors[field] ? 'ion-invalid ion-touched' : '');

  return (
    <Page title={isNew ? 'Nowa fiszka' : 'Edytuj fiszkę'} backHref={`/talie/${deckId}`}>
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {data && !data.exists && <Empty title="Nie ma takiej fiszki" text="Mogła zostać usunięta. Wróć do talii." />}
      {data?.exists && (
        <form className="form" onSubmit={save} noValidate>
          <IonInput
            className={invalid('front')}
            label="Po angielsku"
            labelPlacement="stacked"
            fill="outline"
            autocapitalize="off"
            value={values.front}
            errorText={errors.front}
            onIonInput={change('front')}
          />
          <IonInput
            className={invalid('back')}
            label="Po polsku"
            labelPlacement="stacked"
            fill="outline"
            autocapitalize="off"
            value={values.back}
            errorText={errors.back}
            onIonInput={change('back')}
          />
          <IonButton type="button" fill="clear" disabled={searching} onClick={fillFromDictionary}>
            {searching ? <IonSpinner slot="start" name="dots" /> : <IonIcon slot="start" icon={searchOutline} />}
            {searching ? 'Szukam w słowniku…' : 'Pobierz wymowę i przykład'}
          </IonButton>
          <IonInput
            label="Wymowa (opcjonalnie)"
            labelPlacement="stacked"
            fill="outline"
            value={values.phonetic}
            onIonInput={change('phonetic')}
          />
          <IonTextarea
            className={invalid('example')}
            label="Przykładowe zdanie (opcjonalnie)"
            labelPlacement="stacked"
            fill="outline"
            autoGrow
            value={values.example}
            errorText={errors.example}
            onIonInput={change('example')}
          />
          <PhotoField photo={photo} onChange={setPhoto} />
          <IonButton type="submit" expand="block" disabled={saving}>
            {saving ? 'Zapisuję…' : isNew ? 'Dodaj fiszkę' : 'Zapisz zmiany'}
          </IonButton>
          {!isNew && (
            <IonButton type="button" expand="block" fill="clear" color="danger" onClick={remove}>
              Usuń fiszkę
            </IonButton>
          )}
        </form>
      )}
    </Page>
  );
}
