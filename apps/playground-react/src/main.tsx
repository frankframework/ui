import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from '@frankframework/ui-react';
import { App } from './App';
import './styles.css';

// ?theme=dark and ?density=comfortable switch the theme (also used by the parity tests).
const params = new URLSearchParams(location.search);
document.documentElement.dataset['theme'] = params.get('theme') ?? 'light';
document.documentElement.dataset['density'] = params.get('density') ?? 'compact';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
