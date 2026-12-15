import { useCallback, useRef, useState } from 'react';
import { useIonViewWillEnter } from '@ionic/react';

/**
 * Wczytuje dane przy każdym wejściu na ekran i pilnuje stanów ładowania i błędu.
 * Ionic trzyma poprzednie ekrany w pamięci, więc zwykły useEffect nie
 * uruchomiłby się ponownie po powrocie i lista byłaby nieaktualna.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(async () => {
    setFailed(false);
    try {
      setData(await loadRef.current());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }, []);

  useIonViewWillEnter(() => {
    void reload();
  });

  return { data, failed, loading: data === undefined && !failed, reload };
}
