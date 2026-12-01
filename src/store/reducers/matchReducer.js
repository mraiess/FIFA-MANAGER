// Reducer des matchs : initialise avec les seeds et delegue au CRUD generique.
import { matchsSeed } from '../seedData';
import { makeCrud } from './crudReducer';

// Gere les actions CRUD pour la collection des matchs.
const matchsReducer = (state = matchsSeed, action) => makeCrud(matchsSeed)(state, { ...action, entity: 'matchs' });

export default matchsReducer;
