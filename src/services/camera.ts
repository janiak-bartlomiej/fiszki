import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

/** Brak zgody na aparat – widok pokazuje wtedy podpowiedź zamiast błędu. */
export class PermissionDeniedError extends Error {}

/** Zwraca zdjęcie jako data URL albo null, gdy użytkownik zrezygnował. */
export async function getPhoto(from: 'camera' | 'gallery'): Promise<string | null> {
  // O zgodę pytamy tylko przy aparacie: systemowy wybór z galerii jej nie wymaga.
  if (from === 'camera' && Capacitor.isNativePlatform()) {
    const status = await Camera.requestPermissions({ permissions: ['camera'] });
    // Po pierwszej odmowie Android zwraca „prompt-with-rationale”, a nie „denied”.
    if (status.camera !== 'granted') throw new PermissionDeniedError();
  }
  try {
    const photo = await Camera.getPhoto({
      source: from === 'camera' ? CameraSource.Camera : CameraSource.Photos,
      resultType: CameraResultType.DataUrl,
      // Zmniejszamy zdjęcie, żeby baza nie puchła od plików po kilka MB.
      width: 800,
      quality: 70,
      webUseInput: true,
    });
    return photo.dataUrl ?? null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/cancel/i.test(message)) return null;
    if (/denied|permission/i.test(message)) throw new PermissionDeniedError();
    throw error;
  }
}
