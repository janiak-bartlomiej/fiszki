import type { ReactNode } from 'react';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

interface Props {
  title: string;
  backHref?: string; // gdy podane, pokazuje strzałkę wstecz
  actions?: ReactNode; // przyciski po prawej stronie paska
  children: ReactNode;
}

/** Wspólny szkielet ekranu: pasek tytułu i przewijana treść. */
export default function Page({ title, backHref, actions, children }: Props) {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          {backHref && (
            <IonButtons slot="start">
              <IonBackButton defaultHref={backHref} aria-label="Wstecz" />
            </IonButtons>
          )}
          <IonTitle>{title}</IonTitle>
          {actions && <IonButtons slot="end">{actions}</IonButtons>}
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <main className="page">{children}</main>
      </IonContent>
    </IonPage>
  );
}
