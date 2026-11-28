const initialAuth = { isAuthenticated: false, users: [{ username: 'admin', password: 'admin' }], error: '' };
const authReducer = (state = initialAuth, action) => {
  switch (action.type) {
    case 'auth/register': return { ...state, error: '', users: [...state.users, action.payload] };
    case 'auth/login': {
      const user = state.users.find((u) => u.username === action.payload.username && u.password === action.payload.password);
      return user ? { ...state, isAuthenticated: true, currentUser: user.username, error: '' } : { ...state, error: 'Identifiants incorrects' };
    }
    case 'auth/logout': return { ...state, isAuthenticated: false, currentUser: null, error: '' };
    case 'auth/clearError': return { ...state, error: '' };
    default: return state;
  }
};

export default authReducer;
