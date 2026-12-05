import { createRoot } from 'react-dom/client';
import { Router } from './lib/router.jsx';
import { LanguageProvider } from './lib/i18n.jsx';
import App from './App.jsx';
import './styles/site.css';
import './styles/extra.css';
import './styles/portal.css';
import './styles/dialog.css';

createRoot(document.getElementById('root')).render(<LanguageProvider><Router><App /></Router></LanguageProvider>);
