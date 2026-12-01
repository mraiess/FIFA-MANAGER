// Reducer des clubs : initialise avec les seeds et delegue au CRUD generique.
import { clubsSeed } from '../seedData';
import { makeCrud } from './crudReducer';

// Gere les actions CRUD pour la collection des clubs.
const clubsReducer = (state = clubsSeed, action) => makeCrud(clubsSeed)(state, { ...action, entity: 'clubs' });

export default clubsReducer;
