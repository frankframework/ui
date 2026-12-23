import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MessagesProvider, ToastProvider } from '@frankframework/ui-react';
import { dutch } from '../../playground-shared/dutch';
import { App } from './App';
import { Composition } from './Composition';
import './styles.css';

// ?theme=dark and ?density=comfortable switch the theme (also used by the parity tests).
const params = new URLSearchParams(location.search);
document.documentElement.dataset['theme'] = params.get('theme') ?? 'light';
document.documentElement.dataset['density'] = params.get('density') ?? 'compact';

// ?page=composition shows components inside each other; ?messages=nl translates some of their texts.
const english = {};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MessagesProvider messages={params.get('messages') === 'nl' ? dutch : english}>
      <ToastProvider>{params.get('page') === 'composition' ? <Composition /> : <App />}</ToastProvider>
    </MessagesProvider>
  </StrictMode>,
);
