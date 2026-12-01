// Combine tous les reducers de domaine dans le reducer racine du store Redux.
import { combineReducers } from 'redux';
import leagueReducer from './reducers/leagueReducer';
import clubReducer from './reducers/clubReducer';
import playerReducer from './reducers/playerReducer';
import matchReducer from './reducers/matchReducer';
import standingsReducer from './reducers/standingsReducer';
import metaReducer from './reducers/metaReducer';
import authReducer from './reducers/authReducer';

// Reducer racine : expose chaque slice d'etat sous sa cle.
const rootReducer = combineReducers({
  leagues: leagueReducer,
  clubs: clubReducer,
  players: playerReducer,
  matchs: matchReducer,
  standings: standingsReducer,
  meta: metaReducer,
  auth: authReducer,
});

export default rootReducer;
