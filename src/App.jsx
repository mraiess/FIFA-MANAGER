import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, Navigate, useNavigate, useParams } from 'react-router-dom';
import { FaFutbol, FaTrophy, FaUsers, FaUser, FaCalendarAlt, FaInfoCircle, FaSignOutAlt, FaEdit, FaEye, FaPlus, FaArrowLeft } from 'react-icons/fa';
import { store, add, edit, login, register, logout, clearError, fetchLeagues } from './store';
import './App.css';

// ---- Petits utilitaires ----
const byId = (list, id) => list.find((x) => x.id === Number(id));
const sortBy = (list, key) => [...list].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'fr'));
const show = (v) => (v === null || v === undefined || v === '' ? '—' : v);

function useForm(initial) {
  const [form, setForm] = useState(initial);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  return [form, change, setForm];
}

function Page({ title, subtitle, actions, children }) {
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

function Stats({ items }) {
  return <div className="stats">{items.map((s) => (
    <div className="stat card" key={s.label}>
      <span className="stat-icon">{s.icon}</span>
      <span className="stat-value">{s.value}</span>
      <span className="muted">{s.label}</span>
    </div>
  ))}</div>;
}

function Info({ label, children }) {
  return <div className="info"><span className="muted">{label}</span><strong>{show(children)}</strong></div>;
}

function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function FormButtons({ back }) {
  return <div className="form-actions"><Link className="btn ghost" to={back}><FaArrowLeft /> Retour</Link><button className="btn" type="submit">Enregistrer</button></div>;
}

function Empty({ text = 'Aucun élément pour le moment.' }) {
  return <p className="empty">{text}</p>;
}

// ---- Cartes réutilisables ----
function LeagueCard({ league }) {
  return <div className="card item">
    <div className="card-top"><span className="badge">{league.status}</span><FaTrophy className="big-icon" /></div>
    <h3>{league.name}</h3>
    <p className="muted">{league.country} • {league.season}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/leagues/${league.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/leagues/${league.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

function ClubCard({ club }) {
  const players = useSelector((s) => s.players);
  return <div className="card item">
    <div className="card-top"><span className="badge">{players.filter((p) => p.clubId === club.id).length} joueurs</span>
      <span className="avatar">{club.logo ? <img src={club.logo} alt="" /> : <FaFutbol />}</span></div>
    <h3>{club.name}</h3>
    <p className="muted">{club.abbreviation} • {club.city}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/clubs/${club.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/clubs/${club.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

function PlayerCard({ player }) {
  const clubs = useSelector((s) => s.clubs);
  return <div className="card item">
    <div className="card-top"><span className="badge">N° {show(player.number)}</span>
      <span className="avatar">{player.photo ? <img src={player.photo} alt="" /> : <FaUser />}</span></div>
    <h3>{player.name}</h3>
    <p className="muted">{player.position} • {byId(clubs, player.clubId)?.name}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/players/${player.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/players/${player.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

function MatchCard({ match }) {
  const { clubs, leagues } = useSelector((s) => s);
  const done = match.status === 'Terminé';
  return <div className="card item">
    <div className="card-top"><span className="badge">{match.status}</span><FaCalendarAlt className="big-icon" /></div>
    <h3>{byId(clubs, match.homeClubId)?.name} <span className="score">{done ? `${match.homeScore} - ${match.awayScore}` : 'vs'}</span> {byId(clubs, match.awayClubId)?.name}</h3>
    <p className="muted">{byId(leagues, match.leagueId)?.name} • {match.date}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/matchs/${match.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/matchs/${match.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

// ---- Navigation ----
function Protected({ children }) {
  return useSelector((s) => s.auth.isAuthenticated) ? children : <Navigate to="/login" replace />;
}

function Layout() {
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
      <Link to="/logout" className="logout"><FaSignOutAlt /> Déconnexion</Link>
    </nav>
    <Protected><Outlet /></Protected>
  </>;
}

function Logout() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(logout()); }, [dispatch]);
  return <Navigate to="/login" replace />;
}

// ---- Accueil / À propos ----
function Home() {
  const { leagues, clubs, players, matchs } = useSelector((s) => s);
  const upcoming = matchs.filter((m) => m.status !== 'Terminé').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const next = upcoming[0];
  return <Page title="Tableau de bord" subtitle="Toute la gestion de vos compétitions en un seul endroit">
    <section className="hero-panel">
      <div className="hero-copy">
        <span className="hero-kicker">Saison 2026 · Centre de commande</span>
        <h2>Chaque match commence ici.</h2>
        <p>Championnats, clubs, joueurs et affiches à venir : tout le terrain de jeu réuni dans un seul tableau de bord.</p>
        <div className="hero-actions">
          <Link className="btn" to="/matchs"><FaCalendarAlt /> Voir les matchs</Link>
          <Link className="btn ghost" to="/addMatch"><FaPlus /> Programmer un match</Link>
        </div>
      </div>
      <div className="hero-board" aria-hidden="true">
        <span className="hero-board-label">Prochaine affiche</span>
        <div className="hero-board-teams">
          <span>{next ? (byId(clubs, next.homeClubId)?.abbreviation || 'DOM') : '—'}</span>
          <strong>VS</strong>
          <span>{next ? (byId(clubs, next.awayClubId)?.abbreviation || 'EXT') : '—'}</span>
        </div>
        <span className="hero-board-date">{next ? next.date.slice(0, 10) : 'Aucun match prévu'}</span>
      </div>
    </section>
    <Stats items={[
      { label: 'Championnats', value: leagues.length, icon: <FaTrophy /> },
      { label: 'Clubs', value: clubs.length, icon: <FaUsers /> },
      { label: 'Joueurs', value: players.length, icon: <FaUser /> },
      { label: 'Matchs à venir', value: matchs.filter((m) => m.status !== 'Terminé').length, icon: <FaCalendarAlt /> },
    ]} />
    <h2 className="section-title">Les 5 prochains matchs</h2>
    <div className="grid">{upcoming.length ? upcoming.map((m) => <MatchCard key={m.id} match={m} />) : <Empty />}</div>
  </Page>;
}

function About() {
  return <Page title="À propos" subtitle="FIFA Manager — application de démonstration React + Redux">
    <div className="card prose"><p>Cette application permet aux administrateurs d'une fédération de gérer les championnats, les clubs, les joueurs et les matchs de la saison. Toutes les données sont stockées dans le store Redux et gérées côté client.</p>
    <p>Technologies utilisées : React, Redux (combineReducers, thunk et middleware logger maison) et React Router.</p></div>
  </Page>;
}

// ---- Championnats ----
function LeaguesList() {
  const leagues = useSelector((s) => s.leagues);
  const [country, setCountry] = useState('');
  const [order, setOrder] = useState('name');
  const countries = [...new Set(leagues.map((l) => l.country))];
  let list = country ? leagues.filter((l) => l.country === country) : leagues;
  list = sortBy(list, order);
  return <Page title="Championnats" subtitle={`${leagues.length} championnat(s) au total`}
    actions={<Link className="btn" to="/addLeague"><FaPlus /> Ajouter un championnat</Link>}>
    <div className="filters">
      <Field label="Filtrer par pays"><select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Tous</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="name">Nom</option><option value="country">Pays</option><option value="year">Année</option></select></Field>
    </div>
    <div className="grid">{list.length ? list.map((l) => <LeagueCard key={l.id} league={l} />) : <Empty />}</div>
  </Page>;
}

function LeagueForm({ league }) {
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
      <div className="row"><Field label="Année"><input type="number" name="year" value={form.year} onChange={change} /></Field>
        <Field label="Statut"><select name="status" value={form.status} onChange={change}><option value="active">actif</option><option value="suspendu">suspendu</option></select></Field></div>
      <FormButtons back="/leagues" />
    </form>
  </Page>;
}

function LeagueDetails() {
  const { id } = useParams();
  const { leagues, clubs, matchs } = useSelector((s) => s);
  const league = byId(leagues, id);
  if (!league) return <Page title="Championnat introuvable"><Link className="btn" to="/leagues">Retour</Link></Page>;
  return <Page title={league.name} subtitle={league.season} actions={<Link className="btn" to="/leagues"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[
      { label: 'Matchs', value: matchs.filter((m) => m.leagueId === league.id).length, icon: <FaCalendarAlt /> },
      { label: 'Clubs', value: clubs.filter((c) => c.leagueId === league.id).length, icon: <FaUsers /> },
    ]} />
    <div className="card details">
      <Info label="Nom">{league.name}</Info><Info label="Pays">{league.country}</Info>
      <Info label="Saison">{league.season}</Info><Info label="Année">{league.year}</Info>
      <Info label="Statut">{league.status}</Info>
    </div>
  </Page>;
}

// ---- Clubs ----
function ClubsList() {
  const { clubs, leagues, players } = useSelector((s) => s);
  const [leagueId, setLeagueId] = useState('');
  const [minPlayers, setMinPlayers] = useState(0);
  const [order, setOrder] = useState('name');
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
    <div className="grid">{list.length ? list.map((c) => <ClubCard key={c.id} club={c} />) : <Empty />}</div>
  </Page>;
}

function ClubForm({ club }) {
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
        <Field label="Abréviation"><input name="abbreviation" value={form.abbreviation} onChange={change} /></Field></div>
      <div className="row"><Field label="Ville"><input name="city" value={form.city} onChange={change} /></Field>
        <Field label="Pays"><input name="country" value={form.country} onChange={change} /></Field></div>
      <div className="row"><Field label="Championnat"><select name="leagueId" value={form.leagueId} onChange={change}>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
        <Field label="Logo (URL)"><input name="logo" value={form.logo} onChange={change} placeholder="https://..." /></Field></div>
      <FormButtons back="/clubs" />
    </form>
  </Page>;
}

function ClubDetails() {
  const { id } = useParams();
  const { clubs, leagues, players, matchs } = useSelector((s) => s);
  const club = byId(clubs, id);
  if (!club) return <Page title="Club introuvable"><Link className="btn" to="/clubs">Retour</Link></Page>;
  const played = matchs.filter((m) => m.status === 'Terminé' && (m.homeClubId === club.id || m.awayClubId === club.id));
  const wins = played.filter((m) => (m.homeClubId === club.id && m.homeScore > m.awayScore) || (m.awayClubId === club.id && m.awayScore > m.homeScore)).length;
  const squad = players.filter((p) => p.clubId === club.id);
  return <Page title={club.name} subtitle={club.abbreviation} actions={<Link className="btn" to="/clubs"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[
      { label: 'Joueurs', value: squad.length, icon: <FaUser /> },
      { label: 'Matchs joués', value: played.length, icon: <FaCalendarAlt /> },
      { label: 'Matchs gagnés', value: wins, icon: <FaTrophy /> },
    ]} />
    <div className="card details">
      <div className="detail-logo">{club.logo ? <img src={club.logo} alt="logo" /> : <FaFutbol />}</div>
      <Info label="Nom">{club.name}</Info><Info label="Abréviation">{club.abbreviation}</Info>
      <Info label="Pays">{club.country}</Info><Info label="Ville">{club.city}</Info>
      <Info label="Championnat">{byId(leagues, club.leagueId)?.name}</Info>
    </div>
    <h2 className="section-title">Effectif ({squad.length})</h2>
    <div className="grid">{squad.length ? squad.map((p) => <PlayerCard key={p.id} player={p} />) : <Empty text="Aucun joueur dans ce club." />}</div>
  </Page>;
}

// ---- Joueurs ----
function PlayersList() {
  const { players, clubs } = useSelector((s) => s);
  const [clubId, setClubId] = useState('');
  const [position, setPosition] = useState('');
  const [order, setOrder] = useState('name');
  const positions = [...new Set(players.map((p) => p.position))];
  let list = players.filter((p) => (!clubId || p.clubId === Number(clubId)) && (!position || p.position === position));
  list = order === 'number' ? [...list].sort((a, b) => Number(a.number) - Number(b.number)) : order === 'age' ? [...list].sort((a, b) => a.age - b.age) : sortBy(list, order);
  return <Page title="Joueurs" subtitle={`${players.length} joueur(s) au total`}
    actions={<Link className="btn" to="/addplayer"><FaPlus /> Ajouter un joueur</Link>}>
    <div className="filters">
      <Field label="Filtrer par club"><select value={clubId} onChange={(e) => setClubId(e.target.value)}><option value="">Tous</option>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Filtrer par poste"><select value={position} onChange={(e) => setPosition(e.target.value)}><option value="">Tous</option>{positions.map((p) => <option key={p}>{p}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="name">Nom</option><option value="number">Numéro</option><option value="age">Âge</option></select></Field>
    </div>
    <div className="grid">{list.length ? list.map((p) => <PlayerCard key={p.id} player={p} />) : <Empty />}</div>
  </Page>;
}

function PlayerForm({ player }) {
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
      <div className="row"><Field label="Âge"><input type="number" name="age" value={form.age} onChange={change} /></Field>
        <Field label="Numéro de maillot"><input type="number" name="number" value={form.number} onChange={change} /></Field></div>
      <div className="row"><Field label="Poste"><select name="position" value={form.position} onChange={change}>{['Gardien', 'Défenseur', 'Milieu', 'Attaquant'].map((p) => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Club"><select name="clubId" value={form.clubId} onChange={change}>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
      <Field label="Photo (URL)"><input name="photo" value={form.photo} onChange={change} placeholder="https://..." /></Field>
      <FormButtons back="/players" />
    </form>
  </Page>;
}

function PlayerDetails() {
  const { id } = useParams();
  const { players, clubs, matchs } = useSelector((s) => s);
  const player = byId(players, id);
  if (!player) return <Page title="Joueur introuvable"><Link className="btn" to="/players">Retour</Link></Page>;
  const club = byId(clubs, player.clubId);
  const goals = matchs.reduce((n, m) => n + (m.scorers || []).filter((pid) => pid === player.id).length, 0);
  const played = matchs.filter((m) => m.status === 'Terminé' && m.leagueId === club?.leagueId).length;
  return <Page title={player.name} subtitle={`${player.position} • N° ${show(player.number)}`} actions={<Link className="btn" to="/players"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[{ label: 'Matchs joués', value: played, icon: <FaCalendarAlt /> }, { label: 'Buts', value: goals, icon: <FaFutbol /> }]} />
    <div className="card details">
      <div className="detail-logo">{player.photo ? <img src={player.photo} alt="" /> : <FaUser />}</div>
      <Info label="Nom">{player.name}</Info><Info label="Pays d'origine">{player.country}</Info>
      <Info label="Club">{club?.name}</Info><Info label="Poste">{player.position}</Info>
      <Info label="Numéro">{player.number}</Info><Info label="Âge">{player.age}</Info>
    </div>
  </Page>;
}

// ---- Matchs ----
function MatchsList() {
  const { matchs, leagues } = useSelector((s) => s);
  const [leagueId, setLeagueId] = useState('');
  const [status, setStatus] = useState('');
  const [order, setOrder] = useState('date');
  let list = matchs.filter((m) => (!leagueId || m.leagueId === Number(leagueId)) && (!status || m.status === status));
  list = order === 'status' ? sortBy(list, 'status') : [...list].sort((a, b) => a.date.localeCompare(b.date));
  return <Page title="Matchs" subtitle={`${matchs.length} match(s) au total`}
    actions={<Link className="btn" to="/addMatch"><FaPlus /> Ajouter un match</Link>}>
    <div className="filters">
      <Field label="Filtrer par championnat"><select value={leagueId} onChange={(e) => setLeagueId(e.target.value)}><option value="">Tous</option>{leagues.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
      <Field label="Filtrer par statut"><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tous</option>{['À venir', 'En cours', 'Terminé'].map((s) => <option key={s}>{s}</option>)}</select></Field>
      <Field label="Trier par"><select value={order} onChange={(e) => setOrder(e.target.value)}><option value="date">Date</option><option value="status">Statut</option></select></Field>
    </div>
    <div className="grid">{list.length ? list.map((m) => <MatchCard key={m.id} match={m} />) : <Empty />}</div>
  </Page>;
}

function MatchForm({ match }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { leagues, clubs, players } = useSelector((s) => s);
  const [form, setForm] = useState(match || { leagueId: leagues[0]?.id || '', homeClubId: '', awayClubId: '', date: '', status: 'À venir', homeScore: '', awayScore: '', duration: 0, scorers: [] });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const leagueClubs = clubs.filter((c) => c.leagueId === Number(form.leagueId));
  const changeLeague = (e) => setForm({ ...form, leagueId: e.target.value, homeClubId: '', awayClubId: '' });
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
        <Field label="Club à domicile (المستضيف)"><select name="homeClubId" value={form.homeClubId} onChange={change} required><option value="">Choisir</option>{leagueClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Club à l'extérieur"><select name="awayClubId" value={form.awayClubId} onChange={change} required><option value="">Choisir</option>{leagueClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      </div>
      <Field label="Date et heure"><input type="datetime-local" name="date" value={(form.date || '').slice(0, 16)} onChange={change} required /></Field>
      {match && <>
        <div className="row">
          <Field label="Score domicile"><input type="number" min="0" name="homeScore" value={form.homeScore ?? ''} onChange={change} /></Field>
          <Field label="Score extérieur"><input type="number" min="0" name="awayScore" value={form.awayScore ?? ''} onChange={change} /></Field>
        </div>
        <div className="row">
          <Field label="Durée (minutes)"><input type="number" min="0" name="duration" value={form.duration} onChange={change} /></Field>
          <Field label="Statut"><select name="status" value={form.status} onChange={change}>{['À venir', 'En cours', 'Terminé'].map((s) => <option key={s}>{s}</option>)}</select></Field>
        </div>
        <Field label="Joueurs ayant marqué (Ctrl + clic)">
          <select multiple size="5" value={(form.scorers || []).map(String)} onChange={(e) => setForm({ ...form, scorers: Array.from(e.target.selectedOptions).map((o) => Number(o.value)) })}>
            {players.map((p) => <option key={p.id} value={p.id}>{p.name} ({byId(clubs, p.clubId)?.name})</option>)}
          </select>
        </Field>
      </>}
      <FormButtons back="/matchs" />
    </form>
  </Page>;
}

function MatchDetails() {
  const { id } = useParams();
  const { matchs, clubs, leagues, players } = useSelector((s) => s);
  const match = byId(matchs, id);
  if (!match) return <Page title="Match introuvable"><Link className="btn" to="/matchs">Retour</Link></Page>;
  const home = byId(clubs, match.homeClubId);
  const away = byId(clubs, match.awayClubId);
  const done = match.status === 'Terminé';
  const winner = !done ? '—' : match.homeScore > match.awayScore ? home?.name : match.awayScore > match.homeScore ? away?.name : 'Match nul';
  const scorers = (clubId) => (match.scorers || []).filter((pid) => byId(players, pid)?.clubId === clubId).map((pid) => byId(players, pid)?.name).join(', ') || '—';
  return <Page title={`${home?.name} - ${away?.name}`} subtitle={byId(leagues, match.leagueId)?.name} actions={<Link className="btn" to="/matchs"><FaArrowLeft /> Retour</Link>}>
    <Stats items={[{ label: 'Statut', value: match.status, icon: <FaCalendarAlt /> }, { label: 'Durée', value: `${match.duration || 0} min`, icon: <FaFutbol /> }]} />
    <div className="card details">
      <Info label="Club gagnant">{winner}</Info><Info label="Championnat">{byId(leagues, match.leagueId)?.name}</Info>
      <Info label="Pays">{byId(leagues, match.leagueId)?.country}</Info><Info label="Date">{match.date}</Info>
      <Info label="Durée">{match.duration || 0} min</Info><Info label="Statut">{match.status}</Info>
    </div>
    <div className="grid two">
      {[home, away].map((club, i) => <div className="card details" key={i}>
        <h3>{club?.name} {i === 0 && <span className="muted">(domicile)</span>}</h3>
        <Info label="Score">{done ? (i === 0 ? match.homeScore : match.awayScore) : 0}</Info>
        <Info label="Buts marqués par">{done ? scorers(club?.id) : '—'}</Info>
      </div>)}
    </div>
  </Page>;
}

// ---- Authentification ----
function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((s) => s.auth);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => { if (auth.isAuthenticated) navigate('/', { replace: true }); }, [auth.isAuthenticated, navigate]);
  const submit = (e) => {
    e.preventDefault();
    const ok = auth.users.some((u) => u.username === username && u.password === password);
    dispatch(login(username, password));
    if (ok) navigate('/');
  };
  return <div className="auth-page"><form className="card auth-card" onSubmit={submit}>
    <div className="auth-logo"><FaFutbol /></div><h1>Connexion</h1>
    <p className="muted">Compte de démonstration : admin / admin</p>
    <Field label="Nom utilisateur"><input value={username} onChange={(e) => { setUsername(e.target.value); dispatch(clearError()); }} required /></Field>
    <Field label="Mot de passe"><input type="password" value={password} onChange={(e) => { setPassword(e.target.value); dispatch(clearError()); }} required /></Field>
    {auth.error && <p className="error">{auth.error}</p>}
    <button className="btn block" type="submit">Se connecter</button>
    <Link className="auth-link" to="/register">Si vous n'êtes pas inscrit, inscrivez-vous maintenant !!!</Link>
  </form></div>;
}

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', prenom: '', username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Les mots de passe ne correspondent pas'); return; }
    const { confirm, ...user } = form;
    dispatch(register(user));
    navigate('/login');
  };
  return <div className="auth-page"><form className="card auth-card" onSubmit={submit}>
    <div className="auth-logo"><FaFutbol /></div><h1>Inscription</h1>
    {[['nom', 'Nom'], ['prenom', 'Prénom'], ['username', 'Nom utilisateur'], ['email', 'Email'], ['password', 'Mot de passe'], ['confirm', 'Confirmation mot de passe']].map(([name, label]) =>
      <Field key={name} label={label}><input type={name.includes('password') || name === 'confirm' ? 'password' : name === 'email' ? 'email' : 'text'} name={name} value={form[name]} onChange={change} required /></Field>)}
    {error && <p className="error">{error}</p>}
    <button className="btn block" type="submit">S'inscrire</button>
    <Link className="auth-link" to="/login">Déjà inscrit ? Se connecter</Link>
  </form></div>;
}

// ---- Application ----
function Root() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(fetchLeagues()); }, [dispatch]);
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

function EditLeague() { const { id } = useParams(); return <LeagueForm league={byId(useSelector((s) => s.leagues), id)} />; }
function EditClub() { const { id } = useParams(); return <ClubForm club={byId(useSelector((s) => s.clubs), id)} />; }
function EditPlayer() { const { id } = useParams(); return <PlayerForm player={byId(useSelector((s) => s.players), id)} />; }
function EditMatch() { const { id } = useParams(); return <MatchForm match={byId(useSelector((s) => s.matchs), id)} />; }

export default function App() {
  return <Provider store={store}><BrowserRouter><Root /></BrowserRouter></Provider>;
}
