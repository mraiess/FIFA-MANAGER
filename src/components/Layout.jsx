import React, { useEffect } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaCalendarAlt, FaFutbol, FaInfoCircle, FaSignOutAlt, FaSyncAlt, FaTrophy, FaUser, FaUsers } from 'react-icons/fa';
import { logout, refreshAll } from '../store';
import { DataStatus, GlobalSearch } from './common';

export function Protected({ children }) {
  return useSelector((s) => s.auth.isAuthenticated) ? children : <Navigate to="/login" replace />;
}

export function Layout() {
  const dispatch = useDispatch();
  const meta = useSelector((s) => s.meta);
  const busy = meta.loading || meta.loadingClubs || meta.loadingPlayers || meta.loadingMatchs;
  return <>
    <nav className="navbar">
      <Link to="/" className="brand"><FaFutbol /> FIFA Manager</Link>
      <div className="nav-links">
        <NavLink to="/about"><FaInfoCircle /> À propos</NavLink>
        <NavLink to="/leagues"><FaTrophy /> Championnats</NavLink>
        <NavLink to="/clubs"><FaUsers /> Clubs</NavLink>
        <NavLink to="/matchs"><FaCalendarAlt /> Matchs</NavLink>
        <NavLink to="/players"><FaUser /> Joueurs</NavLink>
      </div>
      <div className="nav-tools">
        <GlobalSearch />
        <button
          className="btn refresh-btn"
          type="button"
          onClick={() => dispatch(refreshAll())}
          disabled={busy}
          aria-label={busy ? 'Actualisation en cours' : 'Actualiser les données'}
          aria-busy={busy}
          title={busy ? 'Actualisation en cours…' : "Rafraîchir depuis l'API"}
        >
          <FaSyncAlt className={busy ? 'spin' : ''} /> <span>{busy ? 'Actualisation…' : 'Actualiser'}</span>
        </button>
        <DataStatus compact />
        <Link to="/logout" className="logout"><FaSignOutAlt /> Déconnexion</Link>
      </div>
    </nav>
    <Protected><Outlet /></Protected>
  </>;
}

export function Logout() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(logout()); }, [dispatch]);
  return <Navigate to="/login" replace />;
}
