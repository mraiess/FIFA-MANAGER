// Pages clubs : liste, creation, detail et edition.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaArrowLeft, FaCalendarAlt, FaFutbol, FaPlus, FaTrophy, FaUser } from 'react-icons/fa';
import { add, edit } from '../store';
import { Empty, Field, FormButtons, Info, Loading, Page, Skeleton, Stats } from '../components/common';
import { ClubCard, PlayerCard } from '../components/cards';
import { useForm } from '../hooks/useFormState';
import { byId, isSyncing, sortBy } from '../utils/helpers';

// Liste des clubs avec filtres par championnat et nombre minimum de joueurs.
export function ClubsList() {
  const { clubs, leagues, players, meta } = useSelector((s) => s);
  const [leagueId, setLeagueId] = useState('');
  const [minPlayers, setMinPlayers] = useState(0);
  const [order, setOrder] = useState('name');
  const loading = meta.loadingClubs && clubs.length === 0;
  let list = clubs.filter((c) => (!leagueId || c.leagueId === Number(leagueId)) && players.filter((p) => p.clubId === c.id).length >= minPlayers);
  list = order === 'players'
    ? [...list].sort((a, b) => players.filter((p) => p.clubId === b.id).length - players.filter((p) => p.clubId === a.id).length)
    : sortBy(list, order);
  return <Page title="Clubs" subtitle={`${clubs.length} club(s) au total`}
    actions={<Link className="btn" to="/addclub"><FaPlus /> Ajouter un club</Link>}>
    <div className="filters">
      <Field label="Filtrer par championnat"><select value={leagueId} onChange={(e) => setLeagueId(e.target.value)}><option value="">Tous</option>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
      <Field label="Nombre minimum de joueurs"><input type="number" min="0" value={minPlayers} onChange={(e) => setMinPlayers(Number(e.target.value))} /></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="name">Nom</option><option value="players">Nombre de joueurs</option><option value="city">Ville</option></select></Field>
    </div>
    {loading ? <Skeleton count={6} label="Chargement des clubs…" />
      : <div className="grid">{list.length ? list.map((c) => <ClubCard key={c.id} club={c} />) : <Empty />}</div>}
  </Page>;
}

// Formulaire d'ajout ou d'edition d'un club.
export function ClubForm({ club }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const leagues = useSelector((s) => s.leagues);
  const [form, change] = useForm(club || { name: '', abbreviation: '', city: '', country: '', logo: '', leagueId: leagues[0]?.id || '' });
  const submit = (e) => {
    e.preventDefault();
    dispatch(club ? edit('clubs', { ...form, leagueId: Number(form.leagueId) }) : add('clubs', { ...form, leagueId: Number(form.leagueId) }));
    navigate('/clubs');
  };
  return <Page title={club ? 'Modifier le club' : 'Ajouter un club'}>
    <form className="card form" onSubmit={submit}>
      <div className="row"><Field label="Nom"><input name="name" value={form.name} onChange={change} required /></Field>
        <Field label="Abreviation"><input name="abbreviation" value={form.abbreviation} onChange={change} /></Field></div>
      <div className="row"><Field label="Ville"><input name="city" value={form.city} onChange={change} /></Field>
        <Field label="Pays"><input name="country" value={form.country} onChange={change} /></Field></div>
      <div className="row"><Field label="Championnat"><select name="leagueId" value={form.leagueId} onChange={change}>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
        <Field label="Logo (URL)"><input name="logo" value={form.logo} onChange={change} placeholder="https://..." /></Field></div>
      <FormButtons back="/clubs" />
    </form>
  </Page>;
}

// Detail d'un club : infos, joueurs, matchs et statistiques.
export function ClubDetails() {
  const { id } = useParams();
  const { clubs, leagues, players, matchs, meta } = useSelector((s) => s);
  const club = byId(clubs, id);
  if (!club && isSyncing(meta)) return <Loading label="Chargement du club…" />;
  if (!club) return <Page title="Club introuvable"><Link className="btn" to="/clubs">Retour</Link></Page>;
  const played = matchs.filter((m) => m.status === 'Termine' && (m.homeClubId === club.id || m.awayClubId === club.id));
  const wins = played.filter((m) => (m.homeClubId === club.id && m.homeScore > m.awayScore) || (m.awayClubId === club.id && m.awayScore > m.homeScore)).length;
  const squad = players.filter((p) => p.clubId === club.id);
  return <Page title={club.name} subtitle={club.abbreviation} actions={<Link className="btn" to="/clubs"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[
      { label: 'Joueurs', value: squad.length, icon: <FaUser /> },
      { label: 'Matchs joues', value: played.length, icon: <FaCalendarAlt /> },
      { label: 'Matchs gagnes', value: wins, icon: <FaTrophy /> },
    ]} />
    <div className="card details">
      <div className="detail-logo">{club.logo ? <img src={club.logo} alt="logo" /> : <FaFutbol />}</div>
      <Info label="Nom">{club.name}</Info><Info label="Abreviation">{club.abbreviation}</Info>
      <Info label="Pays">{club.country}</Info><Info label="Ville">{club.city}</Info>
      <Info label="Championnat">{byId(leagues, club.leagueId)?.name}</Info>
    </div>
    <h2 className="section-title">Effectif ({squad.length})</h2>
    <div className="grid">{squad.length ? squad.map((p) => <PlayerCard key={p.id} player={p} />) : <Empty text="Aucun joueur dans ce club." />}</div>
  </Page>;
}

// Formulaire d'edition d'un club existant.
export function EditClub() {
  const { id } = useParams();
  const clubs = useSelector((s) => s.clubs);
  return <ClubForm club={byId(clubs, id)} />;
}
