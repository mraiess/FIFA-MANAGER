const metaReducer = (state = { loading: false, loadingClubs: false, loadingPlayers: false, loadingMatchs: false, error: '', loadedAt: null }, action) => {
  switch (action.type) {
    case 'data/loading': return { ...state, loading: true, error: '' };
    case 'data/ready': return { ...state, loading: false, loadedAt: new Date().toISOString() }; // garde les erreurs partielles
    case 'data/error': return { ...state, loading: false, error: action.payload };
    case 'data/loadingClubs': return { ...state, loadingClubs: true };
    case 'data/readyClubs': return { ...state, loadingClubs: false };
    case 'data/loadingPlayers': return { ...state, loadingPlayers: true };
    case 'data/readyPlayers': return { ...state, loadingPlayers: false };
    case 'data/loadingMatchs': return { ...state, loadingMatchs: true };
    case 'data/readyMatchs': return { ...state, loadingMatchs: false };
    default: return state;
  }
};

export default metaReducer;
