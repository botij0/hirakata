import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource-variable/dm-sans/wght.css';
import './theme.css';
import './style.css';
import './shop.css';
import { App } from './App';

const container = document.getElementById('app');
if (!container) throw new Error('Missing app container');

createRoot(container).render(
  <StrictMode>
    {/* Commit navigation before the next practice keystroke. */}
    <HashRouter useTransitions={false}>
      <App />
    </HashRouter>
  </StrictMode>
);
