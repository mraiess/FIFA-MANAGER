// Reducer des classements : stocke les classements par id de championnat.
// Remplace l'etat des classements quand l'action standings/set est reçue.
const standingsReducer = (state = {}, action) => action.type === 'standings/set' ? action.payload : state;

export default standingsReducer;
