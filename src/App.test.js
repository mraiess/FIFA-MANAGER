// Test genere par CRA : verifie le rendu de base de l'application.
import { render, screen } from '@testing-library/react';
import App from './App';

// Cas de test : s'assure qu'un lien "learn react" est present (modele CRA par defaut).
test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
