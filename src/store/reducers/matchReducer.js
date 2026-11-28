import { matchsSeed } from '../seedData';
import { makeCrud } from './crudReducer';

const matchsReducer = (state = matchsSeed, action) => makeCrud(matchsSeed)(state, { ...action, entity: 'matchs' });

export default matchsReducer;
