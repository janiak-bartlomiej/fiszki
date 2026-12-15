import { createRoot } from 'react-dom/client';
import { setupIonicReact } from '@ionic/react';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/palettes/dark.class.css';
import './theme.css';

import App from './App';
import { applyTheme, loadSettings } from './services/settings';

setupIonicReact({ mode: 'md' }); // jeden, spójny wygląd na każdej platformie

// Motyw ustawiamy przed pierwszym rysowaniem, żeby ekran nie mignął na biało.
loadSettings()
  .then((settings) => applyTheme(settings.theme))
  .catch(() => applyTheme('system'))
  .finally(() => createRoot(document.getElementById('root')!).render(<App />));
