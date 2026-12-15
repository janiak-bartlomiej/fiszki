import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const REMINDER_ID = 1;

export type ReminderResult = 'scheduled' | 'denied' | 'unsupported';

/** Ustawia codzienne powiadomienie o podanej godzinie (GG:MM). */
export async function scheduleReminder(time: string): Promise<ReminderResult> {
  // Przeglądarka nie potrafi zaplanować powiadomienia na później.
  if (!Capacitor.isNativePlatform()) return 'unsupported';

  const { display } = await LocalNotifications.requestPermissions();
  if (display !== 'granted') return 'denied';

  const [hour, minute] = time.split(':').map(Number);
  await cancelReminder(); // żeby po zmianie godziny nie zostały dwa przypomnienia
  await LocalNotifications.schedule({
    notifications: [
      {
        id: REMINDER_ID,
        title: 'Czas na fiszki',
        body: 'Kilka minut powtórek wystarczy, żeby nie zapomnieć słówek.',
        schedule: { on: { hour, minute }, allowWhileIdle: true },
        // Kilka minut różnicy nie szkodzi, a dokładny alarm wymagałby
        // od użytkownika dodatkowej zgody w ustawieniach systemu.
        isExactNotification: false,
      },
    ],
  });
  return 'scheduled';
}

export async function cancelReminder(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
}
