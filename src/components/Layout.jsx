import React, { useCallback, useEffect, useRef } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaCalendarAlt, FaFutbol, FaInfoCircle, FaSignOutAlt, FaSyncAlt, FaTrophy, FaUser, FaUsers } from 'react-icons/fa';
import { logout, refreshAll } from '../store';
import { DataStatus, GlobalSearch } from './common';

const LOGO_KICK_INTERVAL = 8000;

export function Protected({ children }) {
  return useSelector((s) => s.auth.isAuthenticated) ? children : <Navigate to="/login" replace />;
}

export function Layout() {
  const dispatch = useDispatch();
  const meta = useSelector((s) => s.meta);
  const busy = meta.loading || meta.loadingClubs || meta.loadingPlayers || meta.loadingMatchs;
  const logoRef = useRef(null);

  const kickLogo = useCallback(() => {
    const ball = logoRef.current;
    if (!ball || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ball.classList.remove('is-kicking');
    void ball.getBoundingClientRect();
    ball.classList.add('is-kicking');
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const intro = window.setTimeout(kickLogo, 450);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') kickLogo();
    }, LOGO_KICK_INTERVAL);
    return () => {
      window.clearTimeout(intro);
      window.clearInterval(id);
    };
  }, [kickLogo]);

  return <>
    <nav className="navbar">
      <Link to="/" className="brand">
        <span
          className="brand-ball"
          ref={logoRef}
          aria-hidden="true"
          title="Coup de pied !"
          onClick={kickLogo}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              event.currentTarget.classList.remove('is-kicking');
            }
          }}
        >
          <FaFutbol />
        </span>{' '}
        FIFA Manager
      </Link>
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
