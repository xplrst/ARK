import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/tokens.css';
import { injectDashboardAnalytics } from '../lib/analytics';
import { App } from './App';

injectDashboardAnalytics();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
