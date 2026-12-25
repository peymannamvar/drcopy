import { createRoot } from 'react-dom/client';
import 'aos/dist/aos.css';
import 'leaflet/dist/leaflet.css';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
