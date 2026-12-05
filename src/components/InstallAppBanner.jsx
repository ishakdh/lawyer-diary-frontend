import { useEffect, useState } from 'react';

// Chrome fires `beforeinstallprompt` once, early, on whatever screen is open (usually the
// login page). main.jsx catches it into window.__ldInstallPrompt so it is never lost.
// iPhone/iPad Safari never fires it, so iOS users get "Share -> Add to Home Screen" steps.

const DISMISS_KEY = 'install_banner_dismissed_at';
const DISMISS_DAYS = 3;

const isStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () => {
    const ua = window.navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
};

const isMobile = () => /android|iphone|ipad|ipod|mobile/i.test(window.navigator.userAgent || '') || isIOS();

const recentlyDismissed = () => {
    try {
        const t = Number(localStorage.getItem(DISMISS_KEY) || 0);
        return t && Date.now() - t < DISMISS_DAYS * 864e5;
    } catch { return false; }
};

export default function InstallAppBanner() {
    const [prompt, setPrompt] = useState(() => window.__ldInstallPrompt || null);
    const [hidden, setHidden] = useState(() => isStandalone() || recentlyDismissed());
    const [showIosHelp, setShowIosHelp] = useState(false);
    const ios = isIOS();

    useEffect(() => {
        const onReady = () => setPrompt(window.__ldInstallPrompt || null);
        const onInstalled = () => { setPrompt(null); setHidden(true); };
        window.addEventListener('ld-install-ready', onReady);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('ld-install-ready', onReady);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    if (hidden) return null;
    // Android/desktop Chrome: show only when the browser says it can install.
    // iPhone: always show (no install event exists there). Other phones without the event: show steps.
    const canPrompt = !!prompt;
    if (!canPrompt && !ios && !isMobile()) return null;

    const dismiss = () => {
        try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
        setHidden(true);
    };

    const install = async () => {
        if (canPrompt) {
            prompt.prompt();
            const { outcome } = await prompt.userChoice;
            window.__ldInstallPrompt = null;
            setPrompt(null);
            if (outcome === 'accepted') setHidden(true);
        } else {
            setShowIosHelp(true);
        }
    };

    return (
        <>
            <div className="fixed bottom-3 left-3 right-3 md:left-auto md:right-4 md:w-96 z-[60] bg-white border border-blue-200 shadow-2xl rounded-2xl p-3 flex items-center gap-3">
                <img src="/pwa-192x192.png" alt="" className="w-11 h-11 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900 text-sm">Lawyer Diary অ্যাপ নিন</div>
                    <div className="text-xs text-slate-600">
                        {ios ? 'iPhone-এ হোম স্ক্রিনে যোগ করুন' : 'মোবাইলে অ্যাপ হিসেবে ইনস্টল করুন'}
                    </div>
                </div>
                <button onClick={install} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-3 py-2 rounded-lg shrink-0">
                    {canPrompt ? 'Install' : 'কীভাবে?'}
                </button>
                <button onClick={dismiss} aria-label="Close" className="text-slate-400 hover:text-slate-700 text-lg px-1 shrink-0">✕</button>
            </div>

            {showIosHelp && (
                <div className="fixed inset-0 z-[70] bg-black/50 flex items-end md:items-center justify-center p-3" onClick={() => setShowIosHelp(false)}>
                    <div className="bg-white rounded-2xl p-5 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <div className="font-bold text-lg mb-3">অ্যাপ ইনস্টল করার নিয়ম</div>
                        {ios ? (
                            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
                                <li><b>Safari</b> ব্রাউজারে app.lawyer.linduxbd.com খুলুন</li>
                                <li>নিচের <b>Share</b> বাটনে (⬆️ চিহ্ন) চাপুন</li>
                                <li><b>Add to Home Screen</b> বেছে নিন</li>
                                <li>ডান দিকের উপরে <b>Add</b> চাপুন</li>
                            </ol>
                        ) : (
                            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
                                <li><b>Chrome</b> ব্রাউজারে app.lawyer.linduxbd.com খুলুন</li>
                                <li>উপরে ডান দিকের <b>⋮</b> মেনুতে চাপুন</li>
                                <li><b>Install app</b> বা <b>Add to Home screen</b> চাপুন</li>
                            </ol>
                        )}
                        <button onClick={() => setShowIosHelp(false)} className="mt-4 w-full bg-blue-600 text-white font-bold py-2 rounded-lg">ঠিক আছে</button>
                    </div>
                </div>
            )}
        </>
    );
}
