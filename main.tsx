import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { applyArkThemeTokens } from './theme.ts';
import { injectAnalyticsScripts, registerAnalyticsSink } from './analytics.ts';
import { App } from './App.tsx';
import { initFirebaseAnalytics, trackFirebaseEvent } from './firebase-config.ts';

applyArkThemeTokens();
injectAnalyticsScripts();

registerAnalyticsSink({
  id: 'firebase-analytics',
  trackEvent: trackFirebaseEvent,
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if (typeof window !== 'undefined') {
  const scheduleAnalytics =
    typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback
      : (cb: () => void) => window.setTimeout(cb, 1);
  scheduleAnalytics(() => {
    void initFirebaseAnalytics();
  });
}
