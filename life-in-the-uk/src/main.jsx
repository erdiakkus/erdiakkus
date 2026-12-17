import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

// Service worker: the app keeps working offline once it has been opened.
// (Blocked inside Claude artifacts, which is fine.)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch { /* sandboxed */ }
}
