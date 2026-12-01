// Pages joueurs : liste, creation, detail et edition.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaArrowLeft, FaCalendarAlt, FaFutbol, FaPlus, FaUser } from 'react-icons/fa';
import { add, edit } from '../store';
import { Empty, Field, FormButtons, Info, Loading, Page, Skeleton, Stats } from '../components/common';
import { PlayerCard } from '../components/cards';
import { useForm } from '../hooks/useFormState';
import { byId, isSyncing, show, sortBy } from '../utils/helpers';

// Liste des joueurs avec filtres par club, poste et tri.
export function PlayersList() {
  const { players, clubs, meta } = useSelector((s) => s);
  const [clubId, setClubId] = useState('');
  const [position, setPosition] = useState('');
  const [order, setOrder] = useState('name');
  const loading = meta.loadingPlayers && players.length === 0;
  const positions = [...new Set(players.map((p) => p.position))];
  let list = players.filter((p) => (!clubId || p.clubId === Number(clubId)) && (!position || p.position === position));
  list = order === 'number' ? [...list].sort((a, b) => Number(a.number) - Number(b.number)) : order === 'age' ? [...list].sort((a, b) => a.age - b.age) : sortBy(list, order);
  return <Page title="Joueurs" subtitle={`${players.length} joueur(s) au total`}
    actions={<Link className="btn" to="/addplayer"><FaPlus /> Ajouter un joueur</Link>}>
    <div className="filters">
      <Field label="Filtrer par club"><select value={clubId} onChange={(e) => setClubId(e.target.value)}><option value="">Tous</option>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Filtrer par poste"><select value={position} onChange={(e) => setPosition(e.target.value)}><option value="">Tous</option>{positions.map((p) => <option key={p}>{p}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="name">Nom</option><option value="number">Numero</option><option value="age">Age</option></select></Field>
    </div>
    {loading ? <Skeleton count={8} label="Chargement des joueurs…" />
      : <div className="grid">{list.length ? list.map((p) => <PlayerCard key={p.id} player={p} />) : <Empty />}</div>}
  </Page>;
}

// Formulaire d'ajout ou d'edition d'un joueur.
export function PlayerForm({ player }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const clubs = useSelector((s) => s.clubs);
  const [form, change] = useForm(player || { name: '', age: 20, position: 'Attaquant', number: '', clubId: clubs[0]?.id || '', country: '', photo: '' });
  const submit = (e) => {
    e.preventDefault();
    const data = { ...form, clubId: Number(form.clubId), age: Number(form.age), number: Number(form.number) };
    dispatch(player ? edit('players', data) : add('players', data));
    navigate('/players');
  };
  return <Page title={player ? 'Modifier le joueur' : 'Ajouter un joueur'}>
    <form className="card form" onSubmit={submit}>
      <div className="row"><Field label="Nom"><input name="name" value={form.name} onChange={change} required /></Field>
        <Field label="Pays d'origine"><input name="country" value={form.country} onChange={change} /></Field></div>
      <div className="row"><Field label="Age"><input type="number" name="age" value={form.age} onChange={change} /></Field>
        <Field label="Numero de maillot"><input type="number" name="number" value={form.number} onChange={change} /></Field></div>
      <div className="row"><Field label="Poste"><select name="position" value={form.position} onChange={change}>{['Gardien', 'Defenseur', 'Milieu', 'Attaquant'].map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Club"><select name="clubId" value={form.clubId} onChange={change}>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
      <Field label="Photo (URL)"><input name="photo" value={form.photo} onChange={change} placeholder="https://..." /></Field>
      <FormButtons back="/players" />
    </form>
  </Page>;
}

// Detail d'un joueur : identite, club et matchs lies.
export function PlayerDetails() {
  const { id } = useParams();
  const { players, clubs, matchs, meta } = useSelector((s) => s);
  const player = byId(players, id);
  if (!player && isSyncing(meta)) return <Loading label="Chargement du joueur…" />;
  if (!player) return <Page title="Joueur introuvable"><Link className="btn" to="/players">Retour</Link></Page>;
  const club = byId(clubs, player.clubId);
  const goals = matchs.reduce((n, m) => n + (m.scorers || []).filter((pid) => pid === player.id).length, 0);
  const played = matchs.filter((m) => m.status === 'Termine' && (m.homeClubId === player.clubId || m.awayClubId === player.clubId)).length;
  return <Page title={player.name} subtitle={`${player.position} • N° ${show(player.number)}`} actions={<Link className="btn" to="/players"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[{ label: 'Matchs joues', value: played, icon: <FaCalendarAlt /> }, { label: 'Buts', value: goals, icon: <FaFutbol /> }]} />
    <div className="card details">
      <div className="detail-logo">{player.photo ? <img src={player.photo} alt="" /> : <FaUser />}</div>
      <Info label="Nom">{player.name}</Info><Info label="Pays d'origine">{player.country}</Info>
      <Info label="Club">{club?.name}</Info><Info label="Poste">{player.position}</Info>
      <Info label="Numero">{player.number}</Info><Info label="Age">{player.age}</Info>
    </div>
  </Page>;
}

// Formulaire d'edition d'un joueur existant.
export function EditPlayer() {
  const { id } = useParams();
  const players = useSelector((s) => s.players);
  return <PlayerForm player={byId(players, id)} />;
}
