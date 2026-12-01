// Pages championnats : liste, creation, detail/classement et edition.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaArrowLeft, FaCalendarAlt, FaPlus, FaUsers } from 'react-icons/fa';
import { add, edit, fetchLeagueStandings } from '../store';
import { Empty, Field, FormButtons, Info, Loading, Page, Skeleton, StandingTable, Stats } from '../components/common';
import { LeagueCard } from '../components/cards';
import { useForm } from '../hooks/useFormState';
import { byId, isSyncing, sortBy } from '../utils/helpers';

// Liste des championnats avec filtre par pays et tri.
export function LeaguesList() {
  const { leagues, meta } = useSelector((s) => s);
  const [country, setCountry] = useState('');
  const [order, setOrder] = useState('name');
  const loading = meta.loading && leagues.length === 0;
  const countries = [...new Set(leagues.map((l) => l.country))];
  let list = country ? leagues.filter((l) => l.country === country) : leagues;
  list = sortBy(list, order);
  return <Page title="Championnats" subtitle={`${leagues.length} championnat(s) au total`}
    actions={<Link className="btn" to="/addLeague"><FaPlus /> Ajouter un championnat</Link>}>
    <div className="filters">
      <Field label="Filtrer par pays"><select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Tous</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="name">Nom</option><option value="country">Pays</option><option value="year">Annee</option></select></Field>
    </div>
    {loading ? <Skeleton count={6} label="Chargement des championnats…" />
      : <div className="grid">{list.length ? list.map((l) => <LeagueCard key={l.id} league={l} />) : <Empty />}</div>}
  </Page>;
}

// Formulaire d'ajout ou d'edition d'un championnat.
export function LeagueForm({ league }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, change] = useForm(league || { name: '', country: '', season: '', year: 2026, status: 'active' });
  const submit = (e) => {
    e.preventDefault();
    const data = { ...form, year: Number(form.year), statistics: league?.statistics || { matchs: 0, clubs: 0 } };
    dispatch(league ? edit('leagues', data) : add('leagues', data));
    navigate('/leagues');
  };
  return <Page title={league ? 'Modifier le championnat' : 'Ajouter un championnat'}>
    <form className="card form" onSubmit={submit}>
      <Field label="Nom"><input name="name" value={form.name} onChange={change} required /></Field>
      <Field label="Pays"><input name="country" value={form.country} onChange={change} required /></Field>
      <Field label="Saison"><input name="season" value={form.season} onChange={change} required /></Field>
      <div className="row"><Field label="Annee"><input type="number" name="year" value={form.year} onChange={change} /></Field>
        <Field label="Statut"><select name="status" value={form.status} onChange={change}><option value="active">actif</option><option value="suspendu">suspendu</option></select></Field></div>
      <FormButtons back="/leagues" />
    </form>
  </Page>;
}

// Detail d'un championnat : infos, stats, clubs lies et classement.
export function LeagueDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { leagues, clubs, matchs, standings, meta } = useSelector((s) => s);
  const league = byId(leagues, id);
  const rows = standings[Number(id)] || [];
  const [standingsLoading, setStandingsLoading] = useState(false);
  useEffect(() => {
    if (!league?.slug || rows.length) {
      setStandingsLoading(false);
      return undefined;
    }
    let active = true;
    setStandingsLoading(true);
    dispatch(fetchLeagueStandings(league.id)).finally(() => { if (active) setStandingsLoading(false); });
    return () => { active = false; };
  }, [dispatch, league?.id, league?.slug, rows.length]);
  if (!league && isSyncing(meta)) return <Loading label="Chargement du championnat…" />;
  if (!league) return <Page title="Championnat introuvable"><Link className="btn" to="/leagues">Retour</Link></Page>;
  return <Page title={league.name} subtitle={league.season} actions={<Link className="btn" to="/leagues"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[
      { label: 'Matchs', value: matchs.filter((m) => m.leagueId === league.id).length, icon: <FaCalendarAlt /> },
      { label: 'Clubs', value: clubs.filter((c) => c.leagueId === league.id).length, icon: <FaUsers /> },
    ]} />
    <div className="card details">
      <Info label="Nom">{league.name}</Info><Info label="Pays">{league.country}</Info>
      <Info label="Saison">{league.season}</Info><Info label="Annee">{league.year}</Info>
      <Info label="Statut">{league.status}</Info>
    </div>
    <h2 className="section-title">Classement</h2>
    {standingsLoading && !rows.length
      ? <Skeleton variant="list" count={5} label="Chargement du classement…" />
      : <StandingTable rows={rows} />}
  </Page>;
}

// Formulaire d'edition d'un championnat existant.
export function EditLeague() {
  const { id } = useParams();
  const leagues = useSelector((s) => s.leagues);
  return <LeagueForm league={byId(leagues, id)} />;
}
