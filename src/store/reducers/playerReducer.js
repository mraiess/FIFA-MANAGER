import { playersSeed } from '../seedData';
import { makeCrud } from './crudReducer';

const playersReducer = (state = playersSeed, action) => makeCrud(playersSeed)(state, { ...action, entity: 'players' });

export default playersReducer;
