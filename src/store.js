import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';

// ---- Données de départ (structurées comme dans le sujet) ----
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
  { id: 4, name: 'FC Barcelona', abbreviation: 'BAR', city: 'Barcelone', country: 'Espagne', logo: '', leagueId: 2 },
  { id: 5, name: 'Wydad AC', abbreviation: 'WAC', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 6, name: 'Raja CA', abbreviation: 'RCA', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 7, name: 'AC Milan', abbreviation: 'MIL', city: 'Milan', country: 'Italie', logo: '', leagueId: 4 },
];

const playersSeed = [
  { id: 1, name: 'Erling Haaland', position: 'Attaquant', clubId: 1, age: 25, number: 9, country: 'Norvège', photo: '' },
  { id: 2, name: 'Phil Foden', position: 'Milieu', clubId: 1, age: 25, number: 47, country: 'Angleterre', photo: '' },
  { id: 3, name: 'Bukayo Saka', position: 'Attaquant', clubId: 2, age: 24, number: 7, country: 'Angleterre', photo: '' },
  { id: 4, name: 'Jude Bellingham', position: 'Milieu', clubId: 3, age: 22, number: 5, country: 'Angleterre', photo: '' },
  { id: 5, name: 'Lamine Yamal', position: 'Attaquant', clubId: 4, age: 18, number: 10, country: 'Espagne', photo: '' },
  { id: 6, name: 'Yahia Attiyat Allah', position: 'Défenseur', clubId: 5, age: 31, number: 20, country: 'Maroc', photo: '' },
  { id: 7, name: 'Rafael Leão', position: 'Attaquant', clubId: 7, age: 26, number: 10, country: 'Portugal', photo: '' },
];

const matchsSeed = [
  { id: 1, leagueId: 1, homeClubId: 1, awayClubId: 2, date: '2026-01-10', homeScore: 2, awayScore: 1, status: 'Terminé', duration: 90, scorers: [1, 2] },
  { id: 2, leagueId: 2, homeClubId: 3, awayClubId: 4, date: '2026-01-15', homeScore: 2, awayScore: 2, status: 'Terminé', duration: 90, scorers: [4, 5] },
  { id: 3, leagueId: 3, homeClubId: 5, awayClubId: 6, date: '2026-11-22', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 4, leagueId: 4, homeClubId: 7, awayClubId: 3, date: '2026-11-25', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
  { id: 5, leagueId: 1, homeClubId: 2, awayClubId: 1, date: '2026-11-28', homeScore: null, awayScore: null, status: 'À venir', duration: 0, scorers: [] },
];

// ---- Réducteurs simples : add / edit / set ----
function listReducer(name, initial) {
  return (state = initial, action) => {
    switch (action.type) {
      case `${name}/add`: return [...state, { ...action.payload, id: Date.now() }];
      case `${name}/edit`: return state.map((item) => item.id === Number(action.payload.id) ? { ...item, ...action.payload, id: Number(action.payload.id) } : item);
      case `${name}/set`: return action.payload;
      default: return state;
    }
  };
}

const authReducer = (state = {
  isAuthenticated: false,
  user: null,
  users: [{ id: 1, nom: 'Admin', prenom: 'Demo', username: 'admin', email: 'admin@fifa.ma', password: 'admin' }],
  error: '',
}, action) => {
  switch (action.type) {
    case 'auth/login': {
      const { username, password } = action.payload;
      const user = state.users.find((u) => u.username === username && u.password === password);
      return user
        ? { ...state, isAuthenticated: true, user, error: '' }
        : { ...state, error: "login ou mot de passe n'est pas valide" };
    }
    case 'auth/register': return { ...state, users: [...state.users, { ...action.payload, id: Date.now() }], error: '' };
    case 'auth/logout': return { ...state, isAuthenticated: false, user: null, error: '' };
    case 'auth/clearError': return { ...state, error: '' };
    default: return state;
  }
};

const rootReducer = combineReducers({
  leagues: listReducer('leagues', leaguesSeed),
  clubs: listReducer('clubs', clubsSeed),
  players: listReducer('players', playersSeed),
  matchs: listReducer('matchs', matchsSeed),
  auth: authReducer,
});

// ---- LoggerMiddleware : log + contrôle d'accès ----
const protectedActions = ['leagues/add', 'leagues/edit', 'clubs/add', 'clubs/edit', 'players/add', 'players/edit', 'matchs/add', 'matchs/edit'];

export const loggerMiddleware = ({ getState }) => (next) => (action) => {
  if (typeof action !== 'function') {
    console.log('%c➡️ ' + action.type, 'color:#0a7', action.payload ?? '');
    if (protectedActions.includes(action.type) && !getState().auth.isAuthenticated) {
      window.location.assign('/login');
      return;
    }
  }
  const result = next(action);
  if (typeof action !== 'function') console.log('%c📦 state', 'color:#38a', getState());
  return result;
};

export const store = createStore(rootReducer, applyMiddleware(loggerMiddleware, thunk));

// ---- Actions ----
export const add = (key, data) => ({ type: `${key}/add`, payload: data });
export const edit = (key, data) => ({ type: `${key}/edit`, payload: data });
export const login = (username, password) => ({ type: 'auth/login', payload: { username, password } });
export const register = (user) => ({ type: 'auth/register', payload: user });
export const logout = () => ({ type: 'auth/logout' });
export const clearError = () => ({ type: 'auth/clearError' });

// Thunk : récupération des championnats depuis l'API
export const fetchLeagues = () => async (dispatch) => {
  try {
    const res = await fetch('https://worldcup26.ir/get/soccer/leagues');
    const data = await res.json();
    const leagues = data.leagues.map((l, i) => ({
      id: i + 1,
      name: l.name,
      country: l.country,
      season: l.season?.display_name || '',
      year: l.season?.year || 2026,
      statistics: { matchs: 0, clubs: 0 },
      status: 'active',
    }));
    dispatch({ type: 'leagues/set', payload: leagues });
  } catch (e) {
    console.warn('API indisponible, données locales utilisées', e);
  }
};
