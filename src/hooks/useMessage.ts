import { useIonToast } from '@ionic/react';

/** Krótki komunikat nad paskiem zakładek. */
export function useMessage() {
  const [present] = useIonToast();
  return (message: string) =>
    void present({ message, duration: 3500, position: 'bottom', positionAnchor: document.querySelector('ion-tab-bar') ?? undefined });
}
