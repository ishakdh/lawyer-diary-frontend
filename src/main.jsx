import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import InstallAppBanner from './components/InstallAppBanner.jsx'

// Catch the install prompt as early as possible, on any screen (it fires only once)
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__ldInstallPrompt = e;
    window.dispatchEvent(new Event('ld-install-ready'));
});

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
        <InstallAppBanner />
    </StrictMode>,
)
