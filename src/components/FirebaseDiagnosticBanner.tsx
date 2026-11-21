import React, { useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import firebaseConfig from '../../firebase-applet-config.json';
import { ShieldAlert, CheckCircle, ExternalLink, Terminal } from 'lucide-react';

export function FirebaseDiagnosticBanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [diagnostics, setDiagnostics] = useState<{
    projectId: string;
    authDomain: string;
    currentHostname: string;
    isAuthorizedDomainMatch: boolean;
    authInitialized: boolean;
    dbInitialized: boolean;
  } | null>(null);

  useEffect(() => {
    const currentHostname = window.location.hostname;
    const authDomain = firebaseConfig.authDomain || '';
    const projectId = firebaseConfig.projectId || '';
    const isAuthorizedDomainMatch =
      currentHostname === 'localhost' ||
      currentHostname === '127.0.0.1' ||
      currentHostname.endsWith('.run.app') ||
      currentHostname === authDomain.split('/')[0] ||
      currentHostname.includes('vercel.app');

    const diag = {
      projectId,
      authDomain,
      currentHostname,
      isAuthorizedDomainMatch,
      authInitialized: Boolean(auth),
      dbInitialized: Boolean(db),
    };

    setDiagnostics(diag);

    console.group('%c[ZoneSaveALL Firebase Diagnostics]', 'color: #3b82f6; font-weight: bold; font-size: 12px;');
    console.log('Project ID:', projectId);
    console.log('Configured Auth Domain:', authDomain);
    console.log('Current Browser Hostname:', currentHostname);
    console.log('Auth Initialized:', diag.authInitialized);
    console.log('Firestore Initialized:', diag.dbInitialized);

    if (!isAuthorizedDomainMatch || currentHostname.includes('vercel.app')) {
      console.warn(
        '%c[WARNING: Potential auth/unauthorized-domain Issue]',
        'color: #f59e0b; font-weight: bold;'
      );
      console.warn(
        `Your app is running on hostname "${currentHostname}", but Firebase authDomain is set to "${authDomain}".`
      );
      console.warn(
        'Action required: Ensure that "' +
          currentHostname +
          '" is explicitly added to Authorized Domains in your Firebase Console (Authentication -> Settings -> Authorized domains) AND Google Cloud Console (Google Auth Platform -> Branding).'
      );
      console.warn('Documentation: https://firebase.google.com/docs/auth/web/hosting');
    } else {
      console.log('%c[Firebase Configuration Status: OK]', 'color: #10b981; font-weight: bold;');
    }
    console.groupEnd();
  }, []);

  if (!diagnostics) return null;

  // Only show floating diagnostic badge if there is a domain mismatch or if user clicks toggle, or in dev
  const showWarning = !diagnostics.isAuthorizedDomainMatch;

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Firebase Diagnostic Status"
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold shadow-lg transition-all cursor-pointer ${
            showWarning
              ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-100 dark:bg-slate-800 dark:text-slate-200 border border-slate-700'
          }`}
        >
          {showWarning ? (
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          )}
          <span>Firebase Status</span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="firebase-diag-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h3 id="firebase-diag-title" className="font-display text-base font-bold">
                  Diagnostik Koneksi &amp; Domain Firebase
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <span className="text-slate-500 dark:text-slate-400">Project ID:</span>
                <span className="font-mono font-semibold">{diagnostics.projectId}</span>
                <span className="text-slate-500 dark:text-slate-400">Auth Domain:</span>
                <span className="font-mono font-semibold">{diagnostics.authDomain}</span>
                <span className="text-slate-500 dark:text-slate-400">Hostname Saat Ini:</span>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {diagnostics.currentHostname}
                </span>
                <span className="text-slate-500 dark:text-slate-400">Status Auth:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Aktif</span>
              </div>

              <div
                className={`rounded-xl p-3.5 border ${
                  showWarning
                    ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'
                    : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                }`}
              >
                <p className="font-semibold mb-1">
                  {showWarning
                    ? '⚠️ Perhatian Domain Kustom (Vercel)'
                    : '✅ Domain Terdeteksi Kompatibel'}
                </p>
                <p className="leading-relaxed text-[11px] opacity-90">
                  {showWarning
                    ? `Domain "${diagnostics.currentHostname}" wajib didaftarkan di Firebase Console (Authentication -> Settings -> Authorized domains) agar Google Sign-In tidak memicu error auth/unauthorized-domain.`
                    : 'Hostname saat ini sudah sesuai dengan konfigurasi domain Firebase.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Buka Firebase Console</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-100 px-4 py-2 font-bold hover:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
