// Reducer des championnats : initialise avec les seeds et delegue au CRUD generique.
import { leaguesSeed } from '../seedData';
import { makeCrud } from './crudReducer';

// Gere les actions CRUD pour la collection des championnats.
const leaguesReducer = (state = leaguesSeed, action) => makeCrud(leaguesSeed)(state, { ...action, entity: 'leagues' });

export default leaguesReducer;
