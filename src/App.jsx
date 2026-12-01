// Point d'entree React : definit les routes de l'application et initialise le chargement des donnees.
import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { refreshAll, store } from './store';
import { Layout, Logout } from './components/Layout';
import { About, Home } from './pages/HomePage';
import { LeaguesList, LeagueDetails, LeagueForm, EditLeague } from './pages/LeaguesPage';
import { ClubsList, ClubDetails, ClubForm, EditClub } from './pages/ClubsPage';
import { PlayersList, PlayerDetails, PlayerForm, EditPlayer } from './pages/PlayersPage';
import { MatchsList, MatchDetails, MatchForm, EditMatch } from './pages/MatchsPage';
import { Login, Register } from './pages/AuthPage';
import './App.css';

// Composant racine : declenche la synchronisation initiale et declare toutes les routes.
function Root() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(refreshAll()); }, [dispatch]);
  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/logout" element={<Logout />} />
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/leagues" element={<LeaguesList />} />
      <Route path="/leagues/:id" element={<LeagueDetails />} />
      <Route path="/addLeague" element={<LeagueForm />} />
      <Route path="/leagues/:id/edit" element={<EditLeague />} />
      <Route path="/clubs" element={<ClubsList />} />
      <Route path="/clubs/:id" element={<ClubDetails />} />
      <Route path="/addclub" element={<ClubForm />} />
      <Route path="/clubs/:id/edit" element={<EditClub />} />
      <Route path="/players" element={<PlayersList />} />
      <Route path="/players/:id" element={<PlayerDetails />} />
      <Route path="/addplayer" element={<PlayerForm />} />
      <Route path="/players/:id/edit" element={<EditPlayer />} />
      <Route path="/matchs" element={<MatchsList />} />
      <Route path="/matchs/:id" element={<MatchDetails />} />
      <Route path="/addMatch" element={<MatchForm />} />
      <Route path="/matchs/:id/edit" element={<EditMatch />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>;
}

// Composant App : monte le store Redux et le routeur autour de l'application.
export default function App() {
  return <Provider store={store}><BrowserRouter><Root /></BrowserRouter></Provider>;
}
