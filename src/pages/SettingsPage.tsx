import { useState } from 'react';
import { IonInput, IonSegment, IonSegmentButton, IonToggle } from '@ionic/react';
import Page from '../components/Page';
import { LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { useMessage } from '../hooks/useMessage';
import { cancelReminder, scheduleReminder } from '../services/reminders';
import { applyTheme, DEFAULT_SETTINGS, loadSettings, saveSettings } from '../services/settings';
import type { Settings, ThemeMode } from '../types';

export default function SettingsPage() {
  const showMessage = useMessage();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [notice, setNotice] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { failed, loading, reload } = useLoad(async () => {
    setSettings(await loadSettings());
    return true;
  });

  const save = async (next: Settings) => {
    setSettings(next);
    try {
      await saveSettings(next);
    } catch {
      showMessage('Nie udało się zapisać ustawień.');
    }
  };

  const changeTheme = (theme: ThemeMode) => {
    applyTheme(theme);
    void save({ ...settings, theme });
  };

  const changeReminder = async (reminderEnabled: boolean, reminderTime: string) => {
    if (busy) return;
    setNotice(undefined);
    setBusy(true);
    const wanted = { ...settings, reminderEnabled, reminderTime };
    setSettings(wanted);
    try {
      const result = reminderEnabled ? await scheduleReminder(reminderTime) : await cancelReminder();
      // Bez zgody przełącznik wraca na „wyłączone”, żeby nie obiecywał powiadomień.
      const active = reminderEnabled && result === 'scheduled';
      await save({ ...wanted, reminderEnabled: active });
      if (result === 'denied')
        setNotice('Brak zgody na powiadomienia. Włącz je dla aplikacji Fiszki w ustawieniach telefonu i spróbuj ponownie.');
      if (result === 'unsupported') setNotice('Przypomnienia działają tylko w aplikacji zainstalowanej na telefonie.');
    } catch {
      await save({ ...wanted, reminderEnabled: false });
      setNotice('Nie udało się ustawić przypomnienia. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Ustawienia">
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {!loading && !failed && (
        <>
          <section className="panel">
            <h2>Przypomnienie o nauce</h2>
            <IonToggle
              justify="space-between"
              checked={settings.reminderEnabled}
              disabled={busy}
              onIonChange={(e) => changeReminder(e.detail.checked, settings.reminderTime)}
            >
              Przypominaj codziennie
            </IonToggle>
            <IonInput
              type="time"
              label="Godzina"
              labelPlacement="stacked"
              fill="outline"
              value={settings.reminderTime}
              onIonChange={(e) => e.detail.value && changeReminder(settings.reminderEnabled, e.detail.value)}
            />
            {notice && <p className="field-error" role="alert">{notice}</p>}
          </section>
          <section className="panel">
            <h2>Wygląd</h2>
            <IonSegment value={settings.theme} onIonChange={(e) => changeTheme(e.detail.value as ThemeMode)}>
              <IonSegmentButton value="system">Systemowy</IonSegmentButton>
              <IonSegmentButton value="light">Jasny</IonSegmentButton>
              <IonSegmentButton value="dark">Ciemny</IonSegmentButton>
            </IonSegment>
          </section>
        </>
      )}
    </Page>
  );
}
