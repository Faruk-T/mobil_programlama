import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { addCollection } from '@iconify/react';
import { lucideSubset, fluentSubset } from 'virtual:offline-icons';
import './index.css';
import App from './App';

addCollection(lucideSubset);
addCollection(fluentSubset);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
