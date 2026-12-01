// Reducer des joueurs : initialise avec les seeds et delegue au CRUD generique.
import { playersSeed } from '../seedData';
import { makeCrud } from './crudReducer';

// Gere les actions CRUD pour la collection des joueurs.
const playersReducer = (state = playersSeed, action) => makeCrud(playersSeed)(state, { ...action, entity: 'players' });

export default playersReducer;
