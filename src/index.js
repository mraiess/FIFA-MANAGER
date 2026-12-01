// Point d'entree DOM : monte l'application React dans l'element #root.
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Creation de la racine React et rendu de l'application en mode strict.
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Mesure optionnelle des performances : passer une fonction a reportWebVitals pour logger les metriques.
reportWebVitals();
