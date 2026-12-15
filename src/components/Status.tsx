import type { ReactNode } from 'react';
import { IonButton, IonSpinner } from '@ionic/react';

export function Loading() {
  return (
    <div className="status" role="status">
      <IonSpinner />
      <p>Wczytuję…</p>
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="status" role="alert">
      <h2>Nie udało się wczytać danych</h2>
      <p>Twoje fiszki są nadal zapisane w telefonie.</p>
      <IonButton onClick={onRetry}>Spróbuj ponownie</IonButton>
    </div>
  );
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="status">
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
