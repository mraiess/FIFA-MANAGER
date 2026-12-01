// Etat initial d'authentification avec un compte de demonstration.
const initialAuth = {
  isAuthenticated: false,
  user: null,
  users: [{ nom: 'Admin', prenom: 'FIFA', username: 'admin', email: 'admin@fifa.ma', password: 'admin' }],
  error: '',
};
// Reducer d'authentification : gere inscription, connexion, deconnexion et erreurs.
const authReducer = (state = initialAuth, action) => {
  switch (action.type) {
    // Ajoute un utilisateur inscrit a la liste locale.
    case 'auth/register': return { ...state, error: '', users: [...state.users, action.payload] };
    // Verifie les identifiants et ouvre la session si valides.
    case 'auth/login': {
      const user = state.users.find((u) => u.username === action.payload.username && u.password === action.payload.password);
      return user
        ? { ...state, isAuthenticated: true, user, currentUser: user.username, error: '' }
        : { ...state, error: "login ou mot de passe n'est pas valide" };
    }
    // Ferme la session courante.
    case 'auth/logout': return { ...state, isAuthenticated: false, user: null, currentUser: null, error: '' };
    // Efface le message d'erreur d'authentification.
    case 'auth/clearError': return { ...state, error: '' };
    default: return state;
  }
};

export default authReducer;
