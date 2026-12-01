// Reducer de metadonnees : suit les etats de chargement, erreurs et horodatage de synchro.
const metaReducer = (state = { loading: false, loadingClubs: false, loadingPlayers: false, loadingMatchs: false, error: '', loadedAt: null }, action) => {
  switch (action.type) {
    // Demarre le chargement global des championnats.
    case 'data/loading': return { ...state, loading: true, error: '' };
    // Marque la synchronisation globale comme terminee.
    case 'data/ready': return { ...state, loading: false, loadedAt: new Date().toISOString() }; // garde les erreurs partielles
    // Enregistre un message d'erreur partiel.
    case 'data/error': return { ...state, error: action.payload };
    // Demarre/termine le chargement des clubs.
    case 'data/loadingClubs': return { ...state, loadingClubs: true };
    case 'data/readyClubs': return { ...state, loadingClubs: false };
    // Demarre/termine le chargement des joueurs.
    case 'data/loadingPlayers': return { ...state, loadingPlayers: true };
    case 'data/readyPlayers': return { ...state, loadingPlayers: false };
    // Demarre/termine le chargement des matchs.
    case 'data/loadingMatchs': return { ...state, loadingMatchs: true };
    case 'data/readyMatchs': return { ...state, loadingMatchs: false };
    default: return state;
  }
};

export default metaReducer;
