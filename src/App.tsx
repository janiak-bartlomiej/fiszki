import { useEffect } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { IonApp, IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { barChartOutline, layersOutline, settingsOutline } from 'ionicons/icons';

import CardFormPage from './pages/CardFormPage';
import DeckPage from './pages/DeckPage';
import DecksPage from './pages/DecksPage';
import SettingsPage from './pages/SettingsPage';
import StatsPage from './pages/StatsPage';
import StudyPage from './pages/StudyPage';

/** Przycisk „wstecz” w Androidzie: na ekranie głównym zamyka aplikację. */
function useExitOnBack() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handler = (event: Event) => {
      // Priorytet -1: najpierw reagują okna dialogowe i nawigacja Ionica.
      (event as CustomEvent).detail.register(-1, () => {
        if (['/talie', '/statystyki', '/ustawienia'].includes(window.location.pathname)) CapacitorApp.exitApp();
      });
    };
    document.addEventListener('ionBackButton', handler);
    return () => document.removeEventListener('ionBackButton', handler);
  }, []);
}

export default function App() {
  useExitOnBack();
  return (
    <IonApp>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route path="/talie" element={<DecksPage />} />
            <Route path="/talie/:deckId" element={<DeckPage />} />
            <Route path="/talie/:deckId/nauka" element={<StudyPage />} />
            <Route path="/talie/:deckId/fiszka/:cardId" element={<CardFormPage />} />
            <Route path="/statystyki" element={<StatsPage />} />
            <Route path="/ustawienia" element={<SettingsPage />} />
            <Route path="/" element={<Navigate to="/talie" replace />} />
          </IonRouterOutlet>
          <IonTabBar slot="bottom">
            <IonTabButton tab="talie" href="/talie">
              <IonIcon icon={layersOutline} aria-hidden="true" />
              <IonLabel>Talie</IonLabel>
            </IonTabButton>
            <IonTabButton tab="statystyki" href="/statystyki">
              <IonIcon icon={barChartOutline} aria-hidden="true" />
              <IonLabel>Postępy</IonLabel>
            </IonTabButton>
            <IonTabButton tab="ustawienia" href="/ustawienia">
              <IonIcon icon={settingsOutline} aria-hidden="true" />
              <IonLabel>Ustawienia</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </IonApp>
  );
}
