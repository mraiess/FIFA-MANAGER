// Composants UI partages : mise en page, formulaires, etats de chargement, recherche et tableaux.
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaChartBar,
  FaCheckCircle,
  FaExclamationTriangle,
  FaListOl,
  FaSearch,
  FaTrophy,
  FaUser,
  FaUsers,
} from 'react-icons/fa';
import { isImage, matchTeam, show, when } from '../utils/helpers';
import animatedBall from '../assets/real-soccer-ball.svg';
import staticBall from '../assets/real-soccer-ball-static.svg';

// Enveloppe de page avec titre, sous-titre et zone d'actions.
export function Page({ title, subtitle, actions, children }) {
  return (
    <main className="page">
      <div className="page-head">
        <div><h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>
        <div className="actions">{actions}</div>
      </div>
      {children}
    </main>
  );
}

// Grille de statistiques affichant des cartes icône/valeur/libelle.
export function Stats({ items }) {
  return <div className="stats">{items.map((s) => (
    <div className="stat card" key={s.label}>
      <span className="stat-icon">{s.icon}</span>
      <span className="stat-value">{s.value}</span>
      <span className="muted">{s.label}</span>
    </div>
  ))}</div>;
}

// Ligne d'information label/valeur pour les vues detail.
export function Info({ label, children }) {
  return <div className="info"><span className="muted">{label}</span><strong>{show(children)}</strong></div>;
}

// Champ de formulaire avec libelle et contrôle enfant.
export function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

// Boutons de formulaire : retour et soumission.
export function FormButtons({ back }) {
  return <div className="form-actions"><Link className="btn ghost" to={back}><FaArrowLeft /> Retour</Link><button className="btn" type="submit">Enregistrer</button></div>;
}

// Message affiche lorsqu'une liste ou section est vide.
export function Empty({ text = 'Aucun element pour le moment.' }) {
  return <p className="empty">{text}</p>;
}

// Indicateur de chargement anime en forme de ballon.
export function BallLoader({ large = false }) {
  return <span className={`ball-loader${large ? ' ball-loader--large' : ''}`} data-loader="soccer-ball" aria-hidden="true">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={staticBall} />
      <img src={animatedBall} alt="" />
    </picture>
  </span>;
}

// Ecran de chargement plein page avec message.
export function Loading({ label = 'Chargement…' }) {
  return <Page title={label}><p className="empty"><BallLoader large /> Synchronisation des donnees…</p></Page>;
}

// Squelette de chargement pour les listes en grille ou en liste.
export function Skeleton({ variant = 'grid', count = 6, label = 'Chargement des donnees…' }) {
  const items = Array.from({ length: Math.max(1, count) }, (_, index) => index);
  return (
    <div className={`skeleton-block skeleton-${variant}`} role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      <BallLoader />
      <span className="skeleton-label">{label}</span>
      <div className={`skeleton-items ${variant === 'list' ? 'skeleton-list' : 'skeleton-grid'}`} aria-hidden="true">
        {items.map((index) => (
          <div className="skeleton-item card" key={index}>
            <span className="skeleton-badge shimmer" />
            <span className="skeleton-line shimmer" />
            <span className="skeleton-line skeleton-line-short shimmer" />
            <span className="skeleton-footer shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Extras : synchronisation, recherche, graphiques ----
// Indicateur compact ou detaille de l'etat de synchronisation des donnees.
export function DataStatus({ compact = false }) {
  const meta = useSelector((s) => s.meta);
  const busy = meta.loading || meta.loadingClubs || meta.loadingPlayers || meta.loadingMatchs;
  const label = busy ? 'Synchronisation…' : meta.error ? 'Donnees partielles' : 'Donnees a jour';
  return <span className={`sync-state ${busy ? 'is-busy' : meta.error ? 'is-warning' : 'is-ok'}`} title={meta.error || `Derniere mise a jour : ${when(meta.loadedAt)}`}>
    {busy ? <BallLoader /> : meta.error ? <FaExclamationTriangle /> : <FaCheckCircle />}
    {!compact && <span>{label}</span>}
  </span>;
}

// Barre de recherche globale sur championnats, clubs, joueurs et matchs.
export function GlobalSearch() {
  const navigate = useNavigate();
  const { leagues, clubs, players, matchs } = useSelector((s) => s);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const teams = (m) => `${matchTeam(m, 'home', clubs).name} ${matchTeam(m, 'away', clubs).name}`;
    const pool = [
      ...leagues.map((x) => ({ label: x.name, detail: x.country, to: `/leagues/${x.id}`, icon: <FaTrophy />, text: `${x.name} ${x.country} ${x.season}` })),
      ...clubs.map((x) => ({ label: x.name, detail: x.abbreviation, to: `/clubs/${x.id}`, icon: <FaUsers />, text: `${x.name} ${x.abbreviation} ${x.city} ${x.country}` })),
      ...players.map((x) => ({ label: x.name, detail: x.position, to: `/players/${x.id}`, icon: <FaUser />, text: `${x.name} ${x.position} ${x.country} ${x.number}` })),
      ...matchs.map((x) => ({ label: teams(x), detail: x.date.slice(0, 10), to: `/matchs/${x.id}`, icon: <FaCalendarAlt />, text: `${teams(x)} ${x.date} ${x.status}` })),
    ];
    return pool.filter((x) => x.text.toLowerCase().includes(q)).slice(0, 8);
  }, [query, leagues, clubs, players, matchs]);

  const go = (to) => { navigate(to); setQuery(''); };
  return <form className="global-search" onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].to); }}>
    <FaSearch />
    <input aria-label="Recherche globale" placeholder="Rechercher une equipe, un joueur, un match…" value={query} onChange={(e) => setQuery(e.target.value)} />
    {query && <button className="search-clear" type="button" onClick={() => setQuery('')} aria-label="Effacer">×</button>}
    {query && <div className="search-results">
      {results.length ? results.map((r) => <button type="button" key={`${r.to}-${r.label}`} onClick={() => go(r.to)}>
        <span className="search-icon">{r.icon}</span><span><strong>{r.label}</strong><small>{r.detail}</small></span>
      </button>) : <p className="muted">Aucun resultat pour « {query} »</p>}
    </div>}
  </form>;
}

// Tableau de classement d'un championnat.
export function StandingTable({ rows }) {
  if (!rows?.length) return <Empty text="Classement indisponible pour ce championnat." />;
  return <div className="table-wrap"><table className="standings">
    <thead><tr><th>#</th><th>Club</th><th>J</th><th>G</th><th>N</th><th>P</th><th>Pts</th></tr></thead>
    <tbody>{rows.map((row, i) => <tr key={row.teamId || `${row.team}-${i}`}>
      <td><span className={`rank rank-${i < 4 ? 'top' : i >= rows.length - 3 ? 'bottom' : 'mid'}`}>{i + 1}</span></td>
      <td><div className="cell"><span className="logo small-logo">{isImage(row.logo) ? <img src={row.logo} alt="" /> : row.abbreviation?.slice(0, 2) || '⚽'}</span><strong>{row.team}</strong></div></td>
      <td>{row.played}</td><td>{row.wins}</td><td>{row.draws}</td><td>{row.losses}</td><td><strong>{row.points}</strong></td>
    </tr>)}</tbody>
  </table></div>;
}

// Barre horizontale simple pour les graphiques de synthese.
export const Bar = ({ label, value, max, color = 'green' }) => <div className="bar-row">
  <span>{label}</span>
  <div className="bar-track"><div className={`bar-fill ${color}`} style={{ width: `${Math.min(100, Math.round((value / (max || 1)) * 100))}%` }} /></div>
  <strong>{value}</strong>
</div>;

// Panneau d'insights : statistiques agregees sur ligues, clubs, joueurs et matchs.
export function InsightPanel({ leagues, clubs, players, matchs }) {
  const scheduled = matchs.filter((m) => m.status === 'A venir').length;
  const live = matchs.filter((m) => m.status === 'En cours').length;
  const done = matchs.filter((m) => m.status === 'Termine').length;
  const byCountry = Object.entries(leagues.reduce((acc, l) => ({ ...acc, [l.country || 'Autre']: (acc[l.country || 'Autre'] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const biggest = [...leagues].sort((a, b) => (b.statistics?.clubs || 0) - (a.statistics?.clubs || 0)).slice(0, 5);
  const maxClubs = Math.max(1, ...biggest.map((l) => l.statistics?.clubs || 0));
  const maxCountry = Math.max(1, ...byCountry.map(([, n]) => n));
  return <section className="insights-grid">
    <div className="card insight-card">
      <h3><FaChartBar /> Championnats par clubs couverts</h3>
      {biggest.map((l) => <Bar key={l.id} label={l.name} value={l.statistics?.clubs || 0} max={maxClubs} />)}
    </div>
    <div className="card insight-card">
      <h3><FaListOl /> Repartition des matchs</h3>
      <Bar label="A venir" value={scheduled} max={matchs.length || 1} color="green" />
      <Bar label="En cours" value={live} max={matchs.length || 1} color="cyan" />
      <Bar label="Termines" value={done} max={matchs.length || 1} color="gold" />
      <p className="muted insight-note">{clubs.length} clubs et {players.length} joueurs suivis en direct depuis l'API.</p>
    </div>
    <div className="card insight-card">
      <h3><FaTrophy /> Pays les plus representes</h3>
      {byCountry.map(([country, n]) => <Bar key={country} label={country} value={n} max={maxCountry} color="gold" />)}
      <p className="muted insight-note">Donnees actualisees automatiquement au chargement.</p>
    </div>
  </section>;
}

// Petits composants de tableau utilises par les vues detaillees.
// Enveloppe de tableau avec titre et en-tetes de colonnes.
export function TableShell({ title, columns, children }) {
  return <section className="card table-shell">
    <h3>{title}</h3>
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  </section>;
}
