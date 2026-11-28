import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';

const API = 'https://worldcup26.ir/get/soccer';

// ---- Données de départ (fallback hors ligne, structurées comme dans le sujet) ----
const leaguesSeed = [
  { id: 1, name: 'Premier League', country: 'Angleterre', season: '2026-27 English Premier League', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 2, name: 'La Liga', country: 'Espagne', season: '2026-27 Spanish LALIGA', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 3, name: 'Botola Pro', country: 'Maroc', season: '2026-27 Botola', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 4, name: 'Serie A', country: 'Italie', season: '2026-27 Italian Serie A', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'suspendu' },
];

const clubsSeed = [
  { id: 1, name: 'Manchester City', abbreviation: 'MCI', city: 'Manchester', country: 'Angleterre', logo: '', leagueId: 1 },
  { id: 2, name: 'Arsenal', abbreviation: 'ARS', city: 'Londres', country: 'Angleterre', logo: '', leagueId: 1 },
  { id: 3, name: 'Real Madrid', abbreviation: 'RMA', city: 'Madrid', country: 'Espagne', logo: '', leagueId: 2 },
  { id: 4, name: 'Barcelona', abbreviation: 'BAR', city: 'Barcelone', country: 'Espagne', logo: '', leagueId: 2 },
  { id: 5, name: 'Raja Casablanca', abbreviation: 'RCA', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 6, name: 'Wydad AC', abbreviation: 'WAC', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 7, name: 'Juventus', abbreviation: 'JUV', city: 'Turin', country: 'Italie', logo: '', leagueId: 4 },
  { id: 8, name: 'AC Milan', abbreviation: 'MIL', city: 'Milan', country: 'Italie', logo: '', leagueId: 4 },
];

const playersSeed = [
  { id: 1, name: 'Erling Haaland', position: 'Attaquant', clubId: 1, age: 26, number: 9, country: 'Norvège', photo: '' },
  { id: 2, name: 'Kevin De Bruyne', position: 'Milieu', clubId: 1, age: 35, number: 17, country: 'Belgique', photo: '' },
  { id: 3, name: 'Bukayo Saka', position: 'Attaquant', clubId: 2, age: 25, number: 7, country: 'Angleterre', photo: '' },
  { id: 4, name: 'Martin Ødegaard', position: 'Milieu', clubId: 2, age: 27, number: 8, country: 'Norvège', photo: '' },
  { id: 5, name: 'Kylian Mbappé', position: 'Attaquant', clubId: 3, age: 27, number: 9, country: 'France', photo: '' },
  { id: 6, name: 'Jude Bellingham', position: 'Milieu', clubId: 3, age: 23, number: 5, country: 'Angleterre', photo: '' },
  { id: 7, name: 'Lamine Yamal', position: 'Attaquant', clubId: 4, age: 19, number: 19, country: 'Espagne', photo: '' },
  { id: 8, name: 'Pedri', position: 'Milieu', clubId: 4, age: 23, number: 8, country: 'Espagne', photo: '' },
];

const matchsSeed = [
  { id: 1, leagueId: 1, homeClubId: 1, awayClubId: 2, date: '2026-12-06T17:30', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 2, leagueId: 1, homeClubId: 2, awayClubId: 1, date: '2026-12-13T16:00', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 3, leagueId: 2, homeClubId: 3, awayClubId: 4, date: '2026-12-07T21:00', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 4, leagueId: 3, homeClubId: 5, awayClubId: 6, date: '2026-12-05T19:00', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 5, leagueId: 4, homeClubId: 7, awayClubId: 8, date: '2026-12-08T20:45', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
];

// ---- Reducers ----
const makeCrud = (seed) => (state = seed, action) => {
  switch (action.type) {
    case `${action.entity}/add`: return [...state, { ...action.payload, id: action.payload.id ?? Math.max(0, ...state.map((x) => Number(x.id) || 0)) + 1 }];
    case `${action.entity}/edit`: return state.map((x) => x.id === Number(action.payload.id) ? { ...x, ...action.payload } : x);
    case `${action.entity}/delete`: return state.filter((x) => x.id !== Number(action.payload));
    case `${action.entity}/set`: return action.payload;
    default: return state;
  }
};

const leagues = (state = leaguesSeed, action) => makeCrud(leaguesSeed)(state, { ...action, entity: 'leagues' });
const clubs = (state = clubsSeed, action) => makeCrud(clubsSeed)(state, { ...action, entity: 'clubs' });
const players = (state = playersSeed, action) => makeCrud(playersSeed)(state, { ...action, entity: 'players' });
const matchs = (state = matchsSeed, action) => makeCrud(matchsSeed)(state, { ...action, entity: 'matchs' });
const standings = (state = {}, action) => action.type === 'standings/set' ? action.payload : state;
const meta = (state = { loading: false, loadingClubs: false, loadingPlayers: false, loadingMatchs: false, error: '', loadedAt: null }, action) => {
  switch (action.type) {
    case 'data/loading': return { ...state, loading: true, error: '' };
    case 'data/ready': return { ...state, loading: false, loadedAt: new Date().toISOString() }; // garde les erreurs partielles
    case 'data/error': return { ...state, loading: false, error: action.payload };
    case 'data/loadingClubs': return { ...state, loadingClubs: true };
    case 'data/readyClubs': return { ...state, loadingClubs: false };
    case 'data/loadingPlayers': return { ...state, loadingPlayers: true };
    case 'data/readyPlayers': return { ...state, loadingPlayers: false };
    case 'data/loadingMatchs': return { ...state, loadingMatchs: true };
    case 'data/readyMatchs': return { ...state, loadingMatchs: false };
    default: return state;
  }
};

const initialAuth = { isAuthenticated: false, users: [{ username: 'admin', password: 'admin' }], error: '' };
const auth = (state = initialAuth, action) => {
  switch (action.type) {
    case 'auth/register': return { ...state, error: '', users: [...state.users, action.payload] };
    case 'auth/login': {
      const user = state.users.find((u) => u.username === action.payload.username && u.password === action.payload.password);
      return user ? { ...state, isAuthenticated: true, currentUser: user.username, error: '' } : { ...state, error: 'Identifiants incorrects' };
    }
    case 'auth/logout': return { ...state, isAuthenticated: false, currentUser: null, error: '' };
    case 'auth/clearError': return { ...state, error: '' };
    default: return state;
  }
};

const rootReducer = combineReducers({ leagues, clubs, players, matchs, standings, meta, auth });

// Middleware logger maison : protège les actions */add et */edit.
const loggerMiddleware = ({ getState }) => (next) => (action) => {
  console.log('[logger]', action.type, action.payload ?? '');
  const isProtected = /\/(add|edit)$/.test(action.type);
  if (isProtected && !getState().auth.isAuthenticated) {
    console.warn('[logger] action refusée : utilisateur non connecté');
    if (typeof window !== 'undefined') window.location.assign('/login');
    return action;
  }
  return next(action);
};

export const store = createStore(rootReducer, applyMiddleware(thunk, loggerMiddleware));

// ---- Action creators ----
export const add = (entity, payload) => ({ type: `${entity}/add`, payload });
export const edit = (entity, payload) => ({ type: `${entity}/edit`, payload });
export const login = (username, password) => ({ type: 'auth/login', payload: { username, password } });
export const register = (user) => ({ type: 'auth/register', payload: user });
export const logout = () => ({ type: 'auth/logout' });
export const clearError = () => ({ type: 'auth/clearError' });

// ---- API helpers & mappers (API -> format du sujet) ----
const toNumber = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
const toFrenchStatus = (name = '', detail = '', state = '') => {
  const s = `${name} ${detail} ${state}`.toLowerCase();
  if (/post|final|finished|complete/.test(s)) return 'Terminé';
  if (/live|in progress|halftime|half/.test(s)) return 'En cours';
  return 'À venir';
};
const toFrenchPosition = (position = '') => {
  const s = String(position).toLowerCase();
  if (/goalkeeper|keeper|gk/.test(s)) return 'Gardien';
  if (/defender|back|df/.test(s)) return 'Défenseur';
  if (/midfielder|mid|mf/.test(s)) return 'Milieu';
  return 'Attaquant';
};
const logoFrom = (obj) => obj?.logo || obj?.logos?.[0]?.href || '';
const localDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value).slice(0, 16) : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const apiLeagueId = (state, numericId) => state.leagues.find((l) => Number(l.id) === Number(numericId))?.slug || String(numericId);
const getJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
};

const mapLeague = (l) => ({
  id: toNumber(l.id),
  slug: l.slug,
  name: l.abbreviation || l.name,
  country: l.country,
  season: l.season?.display_name || `${l.season?.year || ''} saison`,
  year: l.season?.year,
  statistics: { matchs: 0, clubs: Number(l.coverage?.clubs) || 0 },
  status: l.season?.current ? 'active' : 'suspendu',
});

const mapClub = (c, leagueId, leagueSlug) => ({
  id: toNumber(c.id),
  name: c.displayName || c.name,
  abbreviation: c.abbreviation || c.shortDisplayName || c.name?.slice(0, 3).toUpperCase(),
  city: c.city || c.location || '',
  country: c.country || '',
  logo: logoFrom(c),
  leagueId,
  leagueSlug,
});

const mapPlayer = (p, clubId, leagueSlug) => ({
  id: toNumber(p.id),
  name: p.fullName || p.displayName || [p.firstName, p.lastName].filter(Boolean).join(' '),
  position: toFrenchPosition(p.position?.name || p.position?.abbreviation || p.position),
  clubId,
  age: Number(p.age) || 0,
  number: Number(p.jersey) || 0,
  country: p.citizenshipCountry?.abbreviation || p.citizenship || '',
  photo: '', // la API ne fournit pas de portraits dans leseffectifs
});

const mapMatch = (event, leagueId, teams = {}) => {
  const comp = event.competitions?.[0] || {};
  const home = comp.competitors?.find((c) => c.homeAway === 'home');
  const away = comp.competitors?.find((c) => c.homeAway === 'away');
  const status = toFrenchStatus(comp.status?.type?.name, comp.status?.type?.detail, comp.status?.type?.state);
  const homeId = toNumber(home?.team?.id) || toNumber(home?.id);
  const awayId = toNumber(away?.team?.id) || toNumber(away?.id);
  const homeTeam = teams[homeId] || {};
  const awayTeam = teams[awayId] || {};
  return {
    id: toNumber(event.id),
    leagueId,
    homeClubId: homeId,
    awayClubId: awayId,
    homeTeam: home?.team?.displayName || home?.team?.name || homeTeam.name || home?.team?.abbreviation || `Équipe ${homeId || '?'}`,
    awayTeam: away?.team?.displayName || away?.team?.name || awayTeam.name || away?.team?.abbreviation || `Équipe ${awayId || '?'}`,
    homeLogo: logoFrom(home?.team || {}) || homeTeam.logo || '',
    awayLogo: logoFrom(away?.team || {}) || awayTeam.logo || '',
    date: localDate(comp.date || event.date),
    homeScore: status === 'À venir' ? null : Number(home?.score ?? 0),
    awayScore: status === 'À venir' ? null : Number(away?.score ?? 0),
    status,
    duration: Number(comp.status?.clock) > 0 ? Math.round(Number(comp.status.clock) / 60) : 90,
    scorers: [],
  };
};

const mapStandings = (data) => {
  const rows = [];
  (data.children || []).forEach((child) => {
    (child.standings?.entries || []).forEach((entry) => {
      const stat = (name) => entry.stats?.find((s) => s.name === name)?.displayValue ?? 0;
      rows.push({
        teamId: toNumber(entry.team?.id),
        team: entry.team?.displayName || entry.team?.name || '',
        abbreviation: entry.team?.abbreviation || '',
        logo: logoFrom(entry.team || {}),
        played: Number(stat('gamesPlayed')) || 0,
        wins: Number(stat('wins')) || 0,
        draws: Number(stat('ties')) || 0,
        losses: Number(stat('losses')) || 0,
        points: Number(stat('points')) || 0,
      });
    });
  });
  return [...rows].sort((a, b) => b.points - a.points || b.wins - a.wins);
};

// ---- Thunks ----
const uniqueBy = (list) => [...new Map(list.filter((x) => x.id).map((x) => [x.id, x])).values()];

// Petit pool de requêtes : rapide, mais sans submerger l'API.
const MAX_REQUESTS = 6;
const mapLimited = async (items, limit, worker) => {
  const results = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        results[index] = { ok: true, value: await worker(items[index], index) };
      } catch (error) {
        results[index] = { ok: false, error };
      }
    }
  }));
  return results;
};
const reportErrors = (dispatch, results, label) => {
  const errors = results.filter((r) => !r.ok).map((r) => `${label} : ${r.error}`);
  if (errors.length) dispatch({ type: 'data/error', payload: errors.slice(0, 3).join(' | ') });
  return errors;
};
const settle = (promise) => promise.then((value) => ({ ok: true, value })).catch((error) => ({ ok: false, error }));

export const fetchLeagues = () => async (dispatch, getState) => {
  dispatch({ type: 'data/loading' });
  try {
    const data = await getJson(`${API}/leagues`);
    const list = data.leagues.map(mapLeague);
    dispatch({ type: 'leagues/set', payload: list });
    return list;
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
    return getState().leagues;
  } finally {
    dispatch({ type: 'data/ready' });
  }
};

export const fetchClubs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().clubs;
  dispatch({ type: 'data/loadingClubs' });
  try {
    const results = await mapLimited(leagues, MAX_REQUESTS, async (league) => {
      const data = await getJson(`${API}/${league.slug}/clubs`);
      return (data.clubs || []).map((c) => mapClub(c, league.id, league.slug));
    });
    const all = results.flatMap((r) => (r.ok ? r.value : []));
    if (all.length) dispatch({ type: 'clubs/set', payload: uniqueBy(all) });
    reportErrors(dispatch, results, 'Clubs');
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyClubs' });
  }
  return getState().clubs;
};

export const fetchPlayers = () => async (dispatch, getState) => {
  const clubs = getState().clubs;
  if (!clubs.length) return getState().players;
  dispatch({ type: 'data/loadingPlayers' });
  try {
    const results = await mapLimited(clubs.slice(0, 60), MAX_REQUESTS, async (club) => {
      const data = await getJson(`${API}/${club.leagueSlug}/clubs/${club.id}`);
      return (data.roster || []).map((p) => mapPlayer(p, club.id, club.leagueSlug));
    });
    const all = results.flatMap((r) => (r.ok ? r.value : []));
    if (all.length) dispatch({ type: 'players/set', payload: uniqueBy(all) });
    reportErrors(dispatch, results, 'Joueurs');
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyPlayers' });
  }
  return getState().players;
};

export const fetchMatchs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().matchs;
  dispatch({ type: 'data/loadingMatchs' });
  const errors = [];
  try {
    const results = await mapLimited(leagues, MAX_REQUESTS, async (league) => {
      const [fixtures, table] = await Promise.all([
        settle(getJson(`${API}/${league.slug}/fixtures?status=scheduled&limit=200`)),
        settle(getJson(`${API}/${league.slug}/standings`)),
      ]);
      const teams = {};
      getState().clubs.filter((c) => c.leagueId === league.id).forEach((c) => {
        teams[c.id] = { name: c.name, logo: c.logo };
      });
      (table.value?.children || []).forEach((child) => (child.standings?.entries || []).forEach((entry) => {
        const id = toNumber(entry.team?.id);
        if (id && !teams[id]) teams[id] = { name: entry.team?.displayName || entry.team?.name || '', logo: logoFrom(entry.team || {}) };
      }));
      const matchs = (fixtures.value?.events || []).map((event) => mapMatch(event, league.id, teams));
      return { matchs, table: table.value || {}, errors: [fixtures, table].filter((r) => !r.ok).map((r) => r.error) };
    });
    const all = [];
    const standings = {};
    results.forEach((result) => {
      if (!result.ok) { errors.push(result.error); return; }
      errors.push(...result.value.errors);
      all.push(...result.value.matchs);
      standings[Number(result.value.table.id) || Object.keys(standings).length + 1] = mapStandings(result.value.table);
    });
    if (all.length) dispatch({ type: 'matchs/set', payload: uniqueBy(all).sort((a, b) => a.date.localeCompare(b.date)) });
    if (Object.keys(standings).length) dispatch({ type: 'standings/set', payload: standings });
    if (errors.length) dispatch({ type: 'data/error', payload: errors.slice(0, 3).map(String).join(' | ') });
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyMatchs' });
  }
  return getState().matchs;
};

export const fetchLeagueStandings = (leagueId) => async (dispatch, getState) => {
  const slug = apiLeagueId(getState(), leagueId);
  try {
    const data = await getJson(`${API}/${slug}/standings`);
    dispatch({ type: 'standings/set', payload: { ...getState().standings, [Number(leagueId)]: mapStandings(data) } });
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  }
};

export const refreshAll = () => async (dispatch) => {
  await dispatch(fetchLeagues());
  await Promise.all([dispatch(fetchClubs()), dispatch(fetchMatchs())]);
  await dispatch(fetchPlayers());
  dispatch({ type: 'data/ready' });
};
