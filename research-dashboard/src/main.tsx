import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/tokens.css';
import { injectAnalyticsScripts } from '../../analytics';
import { App } from './App';

injectAnalyticsScripts();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
