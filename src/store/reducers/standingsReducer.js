const standingsReducer = (state = {}, action) => action.type === 'standings/set' ? action.payload : state;

export default standingsReducer;
