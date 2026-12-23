import { createRoot } from 'react-dom/client';
import { AntProvider } from '../app/theme/AntProvider';
import { ThemeCheck } from './ThemeCheck';
import '../styles/index.css';

createRoot(document.getElementById('root')!).render(
  <AntProvider>
    <ThemeCheck />
  </AntProvider>,
);
