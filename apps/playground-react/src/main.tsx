import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// ?theme=dark switches the theme (used by the parity tests).
const theme = new URLSearchParams(location.search).get('theme') ?? 'light';
document.documentElement.dataset['theme'] = theme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
