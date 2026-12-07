import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource-variable/dm-sans/wght.css';
import './style.css';
import { App } from './App';

const container = document.getElementById('app');
if (!container) throw new Error('Missing app container');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
