import { createRoot } from 'react-dom/client';
import { AntProvider } from '../app/theme/AntProvider';
import TestApp from './TestApp';
import '../styles/index.css';

// Every entry mounts the theme, not just the app's: without it Ant falls back
// to its own defaults and a ported control renders in Ant blue, so the deck
// would show a product nobody is building.
createRoot(document.getElementById('root')!).render(
  <AntProvider>
    <TestApp />
  </AntProvider>,
);
