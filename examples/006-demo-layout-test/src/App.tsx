import { lazy, Suspense } from 'react';

// `/` is the demo page; rewritten before the first render, so the address bar says where you are.
if (window.location.pathname === '/') {
  window.history.replaceState(null, '', '/demo');
}

// Each page is its own chunk, so phones on `/participate` or `/emcee` don't download the demo shell and vice versa.
const Demo = lazy(() => import('./pages/Demo.tsx').then((m) => ({ default: m.Demo })));
const Demo2 = lazy(() => import('./pages/Demo2.tsx').then((m) => ({ default: m.Demo2 })));
const Emcee = lazy(() => import('./pages/Emcee.tsx').then((m) => ({ default: m.Emcee })));
const Participate = lazy(() => import('./pages/Participate.tsx').then((m) => ({ default: m.Participate })));

/** The same spinner `index.html` shows before React starts (styled there), so loading looks continuous. */
function PageLoading() {
  return <div aria-label="Loading" className="page-loading" role="status" />;
}

/** The page for this path: a phone's, a demo page, or else the first demo page. */
function Page() {
  switch (window.location.pathname.replace(/\/$/, '')) {
    case '/participate':
      return <Participate />;
    case '/emcee':
      return <Emcee />;
    case '/emcee2':
      return <Emcee withPreview />;
    case '/demo2':
      return <Demo2 />;
    default:
      return <Demo />;
  }
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Page />
    </Suspense>
  );
}
