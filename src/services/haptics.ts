import { Haptics, NotificationType } from '@capacitor/haptics';

/** Krótka wibracja po odpowiedzi. To tylko dodatek, więc błąd pomijamy. */
export async function vibrateForAnswer(known: boolean): Promise<void> {
  try {
    await Haptics.notification({ type: known ? NotificationType.Success : NotificationType.Error });
  } catch {
    // urządzenie bez silnika wibracji
  }
}
