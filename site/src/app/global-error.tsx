'use client';

import './globals.css';
import {useEffect, useState} from 'react';
import {LoadErrorPage} from '../features/loading/load-error-page';

/** In place of the whole document when even its frame could not be drawn, so it brings the styles and light or dark itself. */
export default function GlobalError({error}: {error: unknown}) {
  const [isDark, setDark] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try {saved = localStorage.getItem('revido-kit-theme');} catch {/* The system decides then. */}
    setDark(saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
  }, []);
  return <html lang="en" className={isDark ? 'dark' : undefined} data-theme={isDark ? 'dark' : 'light'}><body>
    <title>This page could not be shown | Revido Kit</title>
    <div className="site"><LoadErrorPage error={error} /></div>
  </body></html>;
}
