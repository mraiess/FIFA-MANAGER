import { clubsSeed } from '../seedData';
import { makeCrud } from './crudReducer';

const clubsReducer = (state = clubsSeed, action) => makeCrud(clubsSeed)(state, { ...action, entity: 'clubs' });

export default clubsReducer;
