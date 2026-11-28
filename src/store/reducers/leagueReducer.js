import { leaguesSeed } from '../seedData';
import { makeCrud } from './crudReducer';

const leaguesReducer = (state = leaguesSeed, action) => makeCrud(leaguesSeed)(state, { ...action, entity: 'leagues' });

export default leaguesReducer;
