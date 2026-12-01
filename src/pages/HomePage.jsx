// Pages d'accueil : tableau de bord principal et page A propos.
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaCalendarAlt, FaExclamationTriangle, FaPlus, FaTrophy, FaUser, FaUsers } from 'react-icons/fa';
import { DataStatus, Empty, InsightPanel, Page, Skeleton, Stats } from '../components/common';
import { MatchCard } from '../components/cards';
import { matchTeam, when } from '../utils/helpers';

// Tableau de bord : statistiques globales, prochain match et matchs a venir.
export function Home() {
  const { leagues, clubs, players, matchs, meta } = useSelector((s) => s);
  const upcoming = matchs.filter((m) => m.status === 'A venir').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const next = upcoming[0];
  const loading = meta.loading && !leagues.length && !clubs.length && !players.length && !matchs.length;
  return <Page title="Tableau de bord" subtitle="Toute la gestion de vos competitions en un seul endroit">
    <div className="data-status"><DataStatus /><span className="muted">Derniere mise a jour : {when(meta.loadedAt)}</span></div>
    {meta.error && <p className="error-banner"><FaExclamationTriangle /> {meta.error}</p>}
    <section className="hero-panel">
      <div className="hero-copy">
        <span className="hero-kicker">Saison 2026 · Centre de commande</span>
        <h2>Chaque match commence ici.</h2>
        <p>Championnats, clubs, joueurs et affiches a venir : tout le terrain de jeu reuni dans un seul tableau de bord.</p>
        <div className="hero-actions">
          <Link className="btn" to="/matchs"><FaCalendarAlt /> Voir les matchs</Link>
          <Link className="btn ghost" to="/addMatch"><FaPlus /> Programmer un match</Link>
        </div>
      </div>
      <div className="hero-board" aria-hidden="true">
        <span className="hero-board-label">Prochaine affiche</span>
        <div className="hero-board-teams">
          <span>{next ? matchTeam(next, 'home', clubs).abbreviation : '—'}</span>
          <strong>VS</strong>
          <span>{next ? matchTeam(next, 'away', clubs).abbreviation : '—'}</span>
        </div>
        <span className="hero-board-date">{next ? next.date.slice(0, 10) : 'Aucun match prevu'}</span>
      </div>
    </section>
    {loading ? <Skeleton count={4} label="Chargement du tableau de bord…" /> : <>
      <Stats items={[
        { label: 'Championnats', value: leagues.length, icon: <FaTrophy /> },
        { label: 'Clubs', value: clubs.length, icon: <FaUsers /> },
        { label: 'Joueurs', value: players.length, icon: <FaUser /> },
        { label: 'Matchs a venir', value: matchs.filter((m) => m.status !== 'Termine').length, icon: <FaCalendarAlt /> },
      ]} />
      <InsightPanel leagues={leagues} clubs={clubs} players={players} matchs={matchs} />
      <h2 className="section-title">Les 5 prochains matchs</h2>
      <div className="grid">{upcoming.length ? upcoming.map((m) => <MatchCard key={m.id} match={m} />) : <Empty />}</div>
    </>}
  </Page>;
}

// Page A propos : presente le projet et ses objectifs.
export function About() {
  return <Page title="A propos" subtitle="FIFA Manager — application de demonstration React + Redux">
    <div className="card prose"><p>Cette application permet aux administrateurs d'une federation de consulter et de gerer les championnats, les clubs, les joueurs et les matchs de la saison. Les donnees proviennent de l'API football publique <a href="https://worldcup26.ir/football-api" target="_blank" rel="noreferrer">worldcup26.ir</a> et sont normalisees dans le store Redux.</p>
    <p>Technologies utilisees : React, Redux (combineReducers, thunk et middleware logger maison), React Router et une interface sombre enrichie de graphiques, d'une recherche globale et des classements.</p></div>
  </Page>;
}
