// Pages matchs : liste, creation, detail et edition.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaArrowLeft, FaCalendarAlt, FaFutbol, FaPlus } from 'react-icons/fa';
import { add, edit } from '../store';
import { Empty, Field, FormButtons, Info, Loading, Page, Skeleton, Stats } from '../components/common';
import { MatchCard } from '../components/cards';
import { useForm } from '../hooks/useFormState';
import { byId, isImage, isSyncing, matchTeam, sortBy } from '../utils/helpers';

// Statuts possibles d'un match.
const STATUSES = ['A venir', 'En cours', 'Termine'];

// Liste des matchs avec filtres par championnat, statut et tri.
export function MatchsList() {
  const { matchs, leagues, meta } = useSelector((s) => s);
  const [leagueId, setLeagueId] = useState('');
  const [status, setStatus] = useState('');
  const [order, setOrder] = useState('date');
  const loading = meta.loadingMatchs && matchs.length === 0;
  let list = matchs.filter((m) => (!leagueId || m.leagueId === Number(leagueId)) && (!status || m.status === status));
  list = order === 'status' ? sortBy(list, 'status') : [...list].sort((a, b) => a.date.localeCompare(b.date));
  return <Page title="Matchs" subtitle={`${matchs.length} match(s) au total`}
    actions={<Link className="btn" to="/addMatch"><FaPlus /> Ajouter un match</Link>}>
    <div className="filters">
      <Field label="Filtrer par championnat"><select value={leagueId} onChange={(e) => setLeagueId(e.target.value)}><option value="">Tous</option>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
      <Field label="Filtrer par statut"><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tous</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="date">Date</option><option value="status">Statut</option></select></Field>
    </div>
    {loading ? <Skeleton count={6} label="Chargement des matchs…" />
      : <div className="grid">{list.length ? list.map((m) => <MatchCard key={m.id} match={m} />) : <Empty />}</div>}
  </Page>;
}

// Formulaire d'ajout ou d'edition d'un match.
export function MatchForm({ match }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { leagues, clubs, players } = useSelector((s) => s);
  const [form, change, setForm] = useForm(match || { leagueId: leagues[0]?.id || '', homeClubId: '', awayClubId: '', date: '', status: 'A venir', homeScore: '', awayScore: '', duration: 0, scorers: [] });
  const leagueClubs = clubs.filter((c) => c.leagueId === Number(form.leagueId));
  const changeLeague = (e) => setForm((current) => ({ ...current, leagueId: e.target.value, homeClubId: '', awayClubId: '' }));
  const submit = (e) => {
    e.preventDefault();
    const data = {
      ...form,
      leagueId: Number(form.leagueId), homeClubId: Number(form.homeClubId), awayClubId: Number(form.awayClubId),
      homeScore: form.homeScore === '' ? null : Number(form.homeScore),
      awayScore: form.awayScore === '' ? null : Number(form.awayScore),
      duration: Number(form.duration || 0),
      scorers: form.scorers.map(Number),
    };
    dispatch(match ? edit('matchs', data) : add('matchs', data));
    navigate('/matchs');
  };
  return <Page title={match ? 'Modifier le match' : 'Ajouter un match'}>
    <form className="card form" onSubmit={submit}>
      <Field label="Championnat"><select name="leagueId" value={form.leagueId} onChange={changeLeague}>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
      <div className="row">
        <Field label="Club a domicile (المستضيف)"><select name="homeClubId" value={form.homeClubId} onChange={change} required><option value="">Choisir</option>{leagueClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Club a l'exterieur"><select name="awayClubId" value={form.awayClubId} onChange={change} required><option value="">Choisir</option>{leagueClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      </div>
      <Field label="Date et heure"><input type="datetime-local" name="date" value={(form.date || '').slice(0, 16)} onChange={change} required /></Field>
      {match && <>
        <div className="row">
          <Field label="Score domicile"><input type="number" min="0" name="homeScore" value={form.homeScore ?? ''} onChange={change} /></Field>
          <Field label="Score exterieur"><input type="number" min="0" name="awayScore" value={form.awayScore ?? ''} onChange={change} /></Field>
        </div>
        <div className="row">
          <Field label="Duree (minutes)"><input type="number" min="0" name="duration" value={form.duration} onChange={change} /></Field>
          <Field label="Statut"><select name="status" value={form.status} onChange={change}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        </div>
        <Field label="Joueurs ayant marque (Ctrl + clic)">
          <select multiple size="5" value={(form.scorers || []).map(String)} onChange={(e) => setForm((current) => ({ ...current, scorers: Array.from(e.target.selectedOptions).map((o) => Number(o.value)) }))}>
            {players.map((p) => <option key={p.id} value={p.id}>{p.name} ({byId(clubs, p.clubId)?.name})</option>)}
          </select>
        </Field>
      </>}
      <FormButtons back="/matchs" />
    </form>
  </Page>;
}

// Detail d'un match : equipes, score, infos et contexte championnat.
export function MatchDetails() {
  const { id } = useParams();
  const { matchs, clubs, leagues, players, meta } = useSelector((s) => s);
  const match = byId(matchs, id);
  if (!match && isSyncing(meta)) return <Loading label="Chargement du match…" />;
  if (!match) return <Page title="Match introuvable"><Link className="btn" to="/matchs">Retour</Link></Page>;
  const home = matchTeam(match, 'home', clubs);
  const away = matchTeam(match, 'away', clubs);
  const done = match.status === 'Termine';
  const winner = !done ? '—' : match.homeScore > match.awayScore ? home.name : match.awayScore > match.homeScore ? away.name : 'Match nul';
  const scorers = (clubId) => (match.scorers || []).filter((pid) => byId(players, pid)?.clubId === clubId).map((pid) => byId(players, pid)?.name).join(', ') || '—';
  const badge = (team) => <span className="logo">{isImage(team.logo) ? <img src={team.logo} alt="" /> : team.abbreviation?.slice(0, 2) || '⚽'}</span>;
  return <Page title={`${home.name} - ${away.name}`} subtitle={byId(leagues, match.leagueId)?.name} actions={<Link className="btn" to="/matchs"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[{ label: 'Statut', value: match.status, icon: <FaCalendarAlt /> }, { label: 'Duree', value: `${match.duration || 0} min`, icon: <FaFutbol /> }]} />
    <div className="card details">
      <Info label="Club gagnant">{winner}</Info><Info label="Championnat">{byId(leagues, match.leagueId)?.name}</Info>
      <Info label="Pays">{byId(leagues, match.leagueId)?.country}</Info><Info label="Date">{match.date}</Info>
      <Info label="Duree">{match.duration || 0} min</Info><Info label="Statut">{match.status}</Info>
    </div>
    <div className="grid two">
      {[home, away].map((team, i) => <div className="card details" key={i}>
        <h3 className="match-teams">{badge(team)} {team.name} {i === 0 && <span className="muted">(domicile)</span>}</h3>
        <Info label="Score">{done ? (i === 0 ? match.homeScore : match.awayScore) : 0}</Info>
        <Info label="Buts marques par">{done ? scorers(team.id) : '—'}</Info>
      </div>)}
    </div>
  </Page>;
}

// Formulaire d'edition d'un match existant.
export function EditMatch() {
  const { id } = useParams();
  return <MatchForm match={byId(useSelector((s) => s.matchs), id)} />;
}
