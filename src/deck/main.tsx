import { createRoot } from 'react-dom/client';
import DeckExport from './DeckExport';
import '../styles/index.css';
import './deck.css';

createRoot(document.getElementById('root')!).render(<DeckExport />);
